import { BadRequestException, ForbiddenException, Injectable, Logger } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EnquiryPrismaService } from "../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";
import { KeycloakPolicyService } from "../../../../common/auth/keycloak/keycloak-policy.service";
import { KeycloakSessionService } from "../../../../common/auth/keycloak/keycloak-session.service";
import { KeycloakAdminService } from "../../../../common/auth/keycloak/keycloak-admin.service";
import { PasswordPolicyUpdateInput } from "./dto/password-policy.schema";
import { sessionPolicySchema, SessionPolicyInput } from "./dto/session-policy.schema";
import { LoginNotificationsInput } from "./dto/login-notifications.schema";
import { appConfig } from "../../../../config";
import { getAccountPasswordUrl } from "../../../../common/auth/keycloak/keycloak-account-links";

@Injectable()
export class SecurityService {
  private readonly logger = new Logger(SecurityService.name);

  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly policyService: KeycloakPolicyService,
    private readonly sessionService: KeycloakSessionService,
    private readonly keycloakAdmin: KeycloakAdminService
  ) {}

  private async getDbUser(user: KeycloakUser) {
    return this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });
  }

  private async logAudit(
    agencyId: string,
    actorUserId: string | null,
    type: string,
    metadata?: Record<string, unknown>,
    client: { auditEvent?: { create: (args: { data: any }) => Promise<unknown> } } = this.prisma
  ) {
    if (!client.auditEvent) {
      return;
    }
    try {
      await client.auditEvent.create({
        data: {
          agencyId,
          actorUserId,
          type,
          metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
        },
      });
    } catch {
      // ignore audit errors
    }
  }

  async getPasswordPolicy() {
    return this.policyService.getPasswordPolicyDetail();
  }

  async updatePasswordPolicy(input: PasswordPolicyUpdateInput) {
    if (!appConfig.keycloakAdmin.allowRealmPolicyWrite) {
      throw new ForbiddenException("Realm policy writes are disabled");
    }
    return this.policyService.updatePasswordPolicyDetail(input);
  }

  async getLoginSecurity() {
    return this.policyService.getLoginSecuritySettings();
  }

  async getSessionPolicy(user: KeycloakUser) {
    const dbUser = await this.getDbUser(user);
    if (!dbUser) {
      return { sso: null, agency: null };
    }
    const sso = await this.policyService.getSessionPolicy();
    const agencySettings = await this.prisma.agencySecuritySettings.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    return {
      sso,
      agency: {
        sessionTimeoutMinutes: agencySettings?.sessionTimeoutMinutes ?? 30,
      },
    };
  }

  async updateSessionPolicy(user: KeycloakUser, input: SessionPolicyInput, options?: { requestId?: string }) {
    const parsed = sessionPolicySchema.safeParse(input);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const dbUser = await this.getDbUser(user);
    if (!dbUser) {
      return { ok: true };
    }

    const { sessionTimeoutMinutes, syncToKeycloak } = parsed.data;
    const shouldSync = syncToKeycloak ?? true;
    const desiredIdleSeconds = sessionTimeoutMinutes * 60;
    const realm = appConfig.keycloakAdmin.realm;

    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.agencySecuritySettings.findUnique({
        where: { agencyId: dbUser.agencyId },
      });

      await tx.agencySecuritySettings.upsert({
        where: { agencyId: dbUser.agencyId },
        update: { sessionTimeoutMinutes },
        create: { agencyId: dbUser.agencyId, sessionTimeoutMinutes },
      });

      let keycloakPatch: Record<string, number> | null = null;
      let keycloakBefore: Record<string, number> | null = null;

      if (shouldSync) {
        const realmRepresentation = await this.keycloakAdmin.getRealm(realm);
        const patchResult = this.buildSessionPolicyPatch(realmRepresentation, desiredIdleSeconds);
        if (patchResult.patch) {
          keycloakBefore = patchResult.before;
          keycloakPatch = patchResult.patch;
          await this.keycloakAdmin.updateRealm(realm, patchResult.patch);
        }
      }

      await this.logAudit(
        dbUser.agencyId,
        dbUser.id,
        "session_timeout_changed",
        {
          realm,
          previousMinutes: existing?.sessionTimeoutMinutes ?? null,
          nextMinutes: sessionTimeoutMinutes,
          syncToKeycloak: shouldSync,
          keycloakBefore,
          keycloakAfter: keycloakPatch,
        },
        tx
      );

      this.logger.log(
        JSON.stringify({
          message: "Session policy updated",
          requestId: options?.requestId,
          agencyId: dbUser.agencyId,
          userId: dbUser.id,
          realm,
          sessionTimeoutMinutes,
          syncToKeycloak: shouldSync,
          keycloakUpdated: Boolean(keycloakPatch),
        })
      );

      return {
        ok: true,
        sessionTimeoutMinutes,
        keycloakSynced: Boolean(keycloakPatch),
        keycloakSeconds: keycloakPatch ?? undefined,
      };
    });
  }

  async updateLoginNotifications(user: KeycloakUser, input: LoginNotificationsInput) {
    const dbUser = await this.getDbUser(user);
    if (!dbUser) {
      return { ok: true };
    }
    await this.prisma.userSecuritySettings.upsert({
      where: { userId: dbUser.id },
      update: { loginNotificationsEnabled: input.enabled },
      create: { userId: dbUser.id, loginNotificationsEnabled: input.enabled },
    });
    await this.logAudit(dbUser.agencyId, dbUser.id, "login_notifications_toggled", {
      enabled: input.enabled,
    });
    return { ok: true };
  }

  async changePasswordLink(user: KeycloakUser) {
    const dbUser = await this.getDbUser(user);
    if (dbUser) {
      await this.logAudit(dbUser.agencyId, dbUser.id, "change_password_initiated");
    }
    return { url: getAccountPasswordUrl() };
  }

  async forceChangePassword(user: KeycloakUser) {
    const dbUser = await this.getDbUser(user);
    if (!dbUser) {
      return { ok: true };
    }
    await this.keycloakAdmin.executeActionsEmail(dbUser.keycloakSub, ["UPDATE_PASSWORD"]);
    await this.logAudit(dbUser.agencyId, dbUser.id, "force_password_change");
    return { ok: true };
  }

  async getTwoFactorStatus(user: KeycloakUser) {
    const dbUser = await this.getDbUser(user);
    if (!dbUser) {
      return { enabled: false };
    }
    return this.sessionService.getUserOtpStatus(dbUser.keycloakSub);
  }

  private buildSessionPolicyPatch(
    realm: Record<string, unknown>,
    desiredIdleSeconds: number
  ): { patch: Record<string, number> | null; before: Record<string, number> | null } {
    const patch: Record<string, number> = {};
    const before: Record<string, number> = {};

    const idleKeys = [
      "ssoSessionIdleTimeout",
      "ssoSessionIdleTimeoutRememberMe",
      "clientSessionIdleTimeout",
    ];

    for (const key of idleKeys) {
      const current = realm[key];
      if (typeof current === "number") {
        before[key] = current;
        if (current !== desiredIdleSeconds) {
          patch[key] = desiredIdleSeconds;
        }
      }
    }

    const maxKeys = ["ssoSessionMaxLifespan", "clientSessionMaxLifespan"];
    for (const key of maxKeys) {
      const current = realm[key];
      if (typeof current === "number") {
        before[key] = current;
        if (current < desiredIdleSeconds) {
          patch[key] = desiredIdleSeconds * 2;
        }
      }
    }

    if (Object.keys(patch).length === 0) {
      return { patch: null, before: Object.keys(before).length ? before : null };
    }
    return { patch, before: Object.keys(before).length ? before : null };
  }
}
