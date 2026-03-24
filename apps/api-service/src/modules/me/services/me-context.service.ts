import { ForbiddenException, Injectable } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { RbacCacheService } from "../../admin/settings/rbac/services/rbac-cache.service";
import { MeUserService } from "./me-user.service";
import { PreferencesService } from "./preferences.service";
import { SecurityService } from "./security.service";

@Injectable()
export class MeContextService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly cache: RbacCacheService,
    private readonly meUserService: MeUserService,
    private readonly preferencesService: PreferencesService,
    private readonly securityService: SecurityService
  ) {}

  private async getUserPermissions(dbUser: { agencyId: string; authzVersion: number; keycloakSub: string; role: string }) {
    if (dbUser.role === "AGENCY_OWNER" || dbUser.role === "SUPERADMIN") {
      const allPermissions = await this.prisma.permission.findMany({ select: { key: true } });
      return allPermissions.map((permission) => permission.key);
    }

    const cached = await this.cache.getPermissions(dbUser.agencyId, dbUser.keycloakSub);
    if (cached && cached.version === dbUser.authzVersion) {
      return cached.permissions;
    }

    const assignments = await this.prisma.userRoleAssignment.findMany({
      where: { agencyId: dbUser.agencyId, userId: dbUser.keycloakSub },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    const permissions = Array.from(
      new Set(
        assignments.flatMap((assignment) =>
          assignment.role.permissions.map((link) => link.permission.key)
        )
      )
    );

    await this.cache.setPermissions(dbUser.agencyId, dbUser.keycloakSub, dbUser.authzVersion, permissions);
    return permissions;
  }

  async getContext(user: KeycloakUser) {
    const dbUser = await this.meUserService.getUserOrThrow(user);

    if (dbUser.status === "DISABLED") {
      throw new ForbiddenException("User disabled");
    }

    const roles = await this.prisma.userRoleAssignment.findMany({
      where: { agencyId: dbUser.agencyId, userId: dbUser.keycloakSub },
      include: { role: true },
    });

    const permissions = await this.getUserPermissions({
      agencyId: dbUser.agencyId,
      authzVersion: dbUser.authzVersion,
      keycloakSub: dbUser.keycloakSub,
      role: dbUser.role,
    });

    const permissionSet = new Set(permissions);
    const hasAdminPermission =
      dbUser.role === "AGENCY_OWNER" ||
      dbUser.role === "SUPERADMIN" ||
      permissionSet.has("settings.master_settings.edit");

    const shouldShowOnboarding =
      dbUser.agency.onboardingStatus !== "COMPLETED" && hasAdminPermission;

    const preferences = await this.preferencesService.getPreferences(user);
    const twoFactor = await this.securityService.getTwoFactorStatus(user);

    return {
      agency: {
        id: dbUser.agency.id,
        name: dbUser.agency.name,
        onboardingStatus: dbUser.agency.onboardingStatus,
        onboardingCompletedAt: dbUser.agency.onboardingCompletedAt,
      },
      user: {
        keycloakSub: dbUser.keycloakSub,
        email: dbUser.email,
        firstName: dbUser.firstName,
        lastName: dbUser.lastName,
        status: dbUser.status,
      },
      rbac: {
        roles: roles.map((assignment) => ({
          id: assignment.role.id,
          name: assignment.role.name,
        })),
        permissions,
      },
      preferences: {
        theme: preferences.theme,
        language: preferences.language,
        region: preferences.region,
        timezone: preferences.timezone,
        density: preferences.density,
      },
      security: {
        twoFactor: {
          enabled: twoFactor.enabled,
          method: twoFactor.method,
        },
      },
      routingHints: {
        shouldShowOnboarding,
      },
    };
  }
}
