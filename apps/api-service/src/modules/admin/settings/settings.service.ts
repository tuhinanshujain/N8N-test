import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { AuthSettingsInput } from "./dto/auth-settings.schema";
import { AccessControlInput } from "./dto/access-control.schema";
import { SessionActionInput } from "./dto/session-actions.schema";
import { KeycloakPolicyService } from "../../../common/auth/keycloak/keycloak-policy.service";
import { KeycloakSessionService } from "../../../common/auth/keycloak/keycloak-session.service";
import { getAccountOtpUrl, getAccountPasswordUrl, getAccountSecurityUrl } from "../../../common/auth/keycloak/keycloak-account-links";
import { appConfig } from "../../../config";
import { RbacCacheService } from "./rbac/services/rbac-cache.service";

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly policyService: KeycloakPolicyService,
    private readonly sessionService: KeycloakSessionService,
    private readonly rbacCache: RbacCacheService
  ) {}

  private async getUser(user: KeycloakUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });
    if (!dbUser) {
      throw new NotFoundException("User not found");
    }
    return dbUser;
  }

  private async ensureSettings(agencyId: string) {
    const existing = await this.prisma.agencySecuritySettings.findUnique({
      where: { agencyId },
    });
    if (existing) {
      return existing;
    }
    return this.prisma.agencySecuritySettings.create({
      data: { agencyId },
    });
  }

  private async logAudit(agencyId: string, actorUserId: string | null, type: string, metadata?: Record<string, unknown>) {
    await this.prisma.auditEvent.create({
      data: {
        agencyId,
        actorUserId,
        type,
        metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  async getAuthSettings(user: KeycloakUser) {
    const dbUser = await this.getUser(user);
    const settings = await this.ensureSettings(dbUser.agencyId);
    let userSettings;
    try {
      userSettings = await this.prisma.userSecuritySettings.findUnique({
        where: { userId: dbUser.id },
      });
    } catch (error: any) {
      if (error?.code !== "P2021") {
        throw error;
      }
    }
    const policy = await this.policyService.getRealmPolicySummary();
    const otpStatus = await this.sessionService.getUserOtpStatus(dbUser.keycloakSub);

    return {
      settings: {
        ...settings,
        loginNotificationsEnabled: userSettings?.loginNotificationsEnabled ?? false,
      },
      policy,
      twoFactor: {
        enabled: otpStatus.enabled,
        accountUrl: getAccountOtpUrl(),
      },
      accountLinks: {
        security: getAccountSecurityUrl(),
        password: getAccountPasswordUrl(),
        otp: getAccountOtpUrl(),
      },
    };
  }

  async updateAuthSettings(user: KeycloakUser, input: AuthSettingsInput) {
    const dbUser = await this.getUser(user);
    const updatedSettings = await this.prisma.agencySecuritySettings.upsert({
      where: { agencyId: dbUser.agencyId },
      update: {
        passwordExpiryEnabled: input.passwordExpiryEnabled,
        passwordExpiryDays: input.passwordExpiryDays,
        passwordHistoryEnabled: input.passwordHistoryEnabled,
        passwordHistoryCount: input.passwordHistoryCount,
        sessionTimeoutMinutes: input.sessionTimeoutMinutes,
      },
      create: {
        agencyId: dbUser.agencyId,
        passwordExpiryEnabled: input.passwordExpiryEnabled,
        passwordExpiryDays: input.passwordExpiryDays,
        passwordHistoryEnabled: input.passwordHistoryEnabled,
        passwordHistoryCount: input.passwordHistoryCount,
        sessionTimeoutMinutes: input.sessionTimeoutMinutes,
      },
    });

    try {
      await this.prisma.userSecuritySettings.upsert({
        where: { userId: dbUser.id },
        update: { loginNotificationsEnabled: input.loginNotificationsEnabled },
        create: { userId: dbUser.id, loginNotificationsEnabled: input.loginNotificationsEnabled },
      });
    } catch (error: any) {
      if (error?.code !== "P2021") {
        throw error;
      }
    }

    const policy = appConfig.keycloakAdmin.allowRealmPolicyWrite
      ? await this.policyService.updateRealmPolicy(
          input.passwordExpiryEnabled,
          input.passwordExpiryDays,
          input.passwordHistoryEnabled,
          input.passwordHistoryCount
        )
      : await this.policyService.getRealmPolicySummary();

    await this.logAudit(dbUser.agencyId, dbUser.id, "password_policy_updated", {
      expiryEnabled: input.passwordExpiryEnabled,
      historyEnabled: input.passwordHistoryEnabled,
    });
    await this.logAudit(dbUser.agencyId, dbUser.id, "login_notifications_toggled", {
      enabled: input.loginNotificationsEnabled,
    });
    await this.logAudit(dbUser.agencyId, dbUser.id, "session_timeout_changed", {
      sessionTimeoutMinutes: input.sessionTimeoutMinutes,
    });

    return {
      settings: {
        ...updatedSettings,
        loginNotificationsEnabled: input.loginNotificationsEnabled,
      },
      policy,
    };
  }

  async requireTwoFactor(user: KeycloakUser) {
    const dbUser = await this.getUser(user);
    await this.sessionService.requireTotp(dbUser.keycloakSub);
    await this.logAudit(dbUser.agencyId, dbUser.id, "2fa_reconfigure_started");
    return {
      url: getAccountOtpUrl(),
    };
  }

  async disableTwoFactor(user: KeycloakUser) {
    const dbUser = await this.getUser(user);
    await this.sessionService.removeTotp(dbUser.keycloakSub);
    await this.logAudit(dbUser.agencyId, dbUser.id, "2fa_disabled");
    return { disabled: true };
  }

  async getSessions(user: KeycloakUser, userId?: string) {
    const dbUser = await this.getUser(user);
    let targetUserId = dbUser.keycloakSub;

    if (userId) {
      const targetUser = await this.prisma.user.findUnique({
        where: { id: userId },
      });
      if (!targetUser || targetUser.agencyId !== dbUser.agencyId) {
        throw new NotFoundException("User not found in agency");
      }
      targetUserId = targetUser.keycloakSub;
    }

    const sessions = await this.sessionService.listUserSessions(targetUserId);
    return { sessions };
  }

  async logoutSessions(user: KeycloakUser, input: SessionActionInput) {
    const dbUser = await this.getUser(user);
    let targetUserId = dbUser.keycloakSub;

    if (input.userId) {
      const targetUser = await this.prisma.user.findUnique({
        where: { id: input.userId },
      });
      if (!targetUser || targetUser.agencyId !== dbUser.agencyId) {
        throw new NotFoundException("User not found in agency");
      }
      targetUserId = targetUser.keycloakSub;
    }

    if (input.all) {
      await this.sessionService.logoutUserSessions(targetUserId);
      await this.logAudit(dbUser.agencyId, dbUser.id, "session_revoked_all", { userId: input.userId || dbUser.id });
      return { success: true };
    }

    if (input.sessionId) {
      await this.sessionService.logoutSession(input.sessionId);
      await this.logAudit(dbUser.agencyId, dbUser.id, "session_revoked", { sessionId: input.sessionId });
      return { success: true };
    }

    await this.sessionService.logoutUserSessions(targetUserId);
    await this.logAudit(dbUser.agencyId, dbUser.id, "session_revoked_all", { userId: input.userId || dbUser.id });
    return { success: true };
  }

  async getAccessControl(user: KeycloakUser) {
    const dbUser = await this.getUser(user);
    const roles = await this.prisma.role.findMany({
      where: { agencyId: dbUser.agencyId },
      include: { permissions: { include: { permission: true } } },
    });
    const permissions = await this.prisma.permission.findMany();
    const userRoles = await this.prisma.userRoleAssignment.findMany({
      where: { agencyId: dbUser.agencyId },
      include: { role: true, user: true },
    });

    return {
      roles,
      permissions,
      rolePermissions: roles.flatMap((role) =>
        role.permissions.map((link) => ({
          roleName: role.name,
          permissionKey: link.permission.key,
        }))
      ),
      userRoles: userRoles.map((assignment) => ({
        userId: assignment.userId,
        roleName: assignment.role.name,
      })),
    };
  }

  async updateAccessControl(user: KeycloakUser, input: AccessControlInput) {
    const dbUser = await this.getUser(user);

    return this.prisma.$transaction(async (tx) => {
      if (input.roles) {
        await tx.role.deleteMany({ where: { agencyId: dbUser.agencyId } });
        await tx.role.createMany({
          data: input.roles.map((role) => ({
            agencyId: dbUser.agencyId,
            name: role.name,
            description: role.description,
          })),
        });
      }

      if (input.permissions) {
        for (const permission of input.permissions) {
          await tx.permission.upsert({
            where: { key: permission.key },
            update: {
              name: permission.name,
              description: permission.description,
              module: permission.module,
            },
            create: {
              key: permission.key,
              name: permission.name,
              description: permission.description,
              module: permission.module,
            },
          });
        }
      }

      if (input.rolePermissions) {
        await tx.rolePermission.deleteMany({
          where: { role: { agencyId: dbUser.agencyId } },
        });
        for (const mapping of input.rolePermissions) {
          const role = await tx.role.findFirst({
            where: { agencyId: dbUser.agencyId, name: mapping.roleName },
          });
          const permission = await tx.permission.findFirst({
            where: { key: mapping.permissionKey },
          });
          if (role && permission) {
            await tx.rolePermission.create({
              data: {
                roleId: role.id,
                permissionId: permission.id,
              },
            });
          }
        }
      }

      if (input.userRoles) {
        await tx.userRoleAssignment.deleteMany({
          where: { agencyId: dbUser.agencyId },
        });
        for (const assignment of input.userRoles) {
          const role = await tx.role.findFirst({
            where: { agencyId: dbUser.agencyId, name: assignment.roleName },
          });
          if (role) {
            await tx.userRoleAssignment.create({
              data: {
                agencyId: dbUser.agencyId,
                userId: assignment.userId,
                roleId: role.id,
              },
            });
          }
        }
      }

      let affectedUserIds: string[] = [];
      if (input.roles || input.permissions || input.rolePermissions || input.userRoles) {
        const tenantUsers = await tx.user.findMany({
          where: { agencyId: dbUser.agencyId },
          select: { keycloakSub: true },
        });
        if (tenantUsers.length) {
          affectedUserIds = tenantUsers.map((tenantUser) => tenantUser.keycloakSub);
          await tx.user.updateMany({
            where: { keycloakSub: { in: affectedUserIds } },
            data: { authzVersion: { increment: 1 } },
          });
        }
      }

      await this.logAudit(dbUser.agencyId, dbUser.id, "permissions_changed");
      if (affectedUserIds.length) {
        await this.rbacCache.invalidateUsers(dbUser.agencyId, affectedUserIds);
      }
      return this.getAccessControl(user);
    });
  }

  async getAudit(user: KeycloakUser, filters: { type?: string; startDate?: string; endDate?: string }) {
    const dbUser = await this.getUser(user);
    const where: any = { agencyId: dbUser.agencyId };

    if (filters.type) {
      where.type = filters.type;
    }
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const events = await this.prisma.auditEvent.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return { events };
  }
}
