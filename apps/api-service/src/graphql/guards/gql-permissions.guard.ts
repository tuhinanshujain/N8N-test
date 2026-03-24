import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { GqlExecutionContext } from "@nestjs/graphql";
import { EnquiryPrismaService } from "../../common/prisma/enquiry-prisma.service";
import { PERMISSION_KEY } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { RbacCacheService } from "../../modules/admin/settings/rbac/services/rbac-cache.service";

@Injectable()
export class GqlPermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: EnquiryPrismaService,
    private readonly cache: RbacCacheService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required || required.length === 0) {
      return true;
    }

    const gqlCtx = GqlExecutionContext.create(context);
    const request = gqlCtx.getContext().req;
    const user = request.user;

    if (!user?.sub) {
      throw new UnauthorizedException("Missing user");
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
    });

    if (!dbUser) {
      throw new UnauthorizedException("User not found");
    }

    if (dbUser.status === "DISABLED") {
      throw new ForbiddenException("User disabled");
    }

    const headerTenant = request.headers?.["x-tenant-id"];
    const headerTenantId = typeof headerTenant === "string" ? headerTenant : undefined;
    const tokenTenantId = user.tenantId;
    const resolvedTenantId = tokenTenantId || headerTenantId || dbUser.agencyId;

    if (!resolvedTenantId) {
      throw new UnauthorizedException("Missing tenant id");
    }

    if (resolvedTenantId !== dbUser.agencyId) {
      throw new ForbiddenException("Tenant mismatch");
    }

    request.tenantId = resolvedTenantId;

    if (dbUser.role === "AGENCY_OWNER" || dbUser.role === "SUPERADMIN") {
      return true;
    }

    const cached = await this.cache.getPermissions(resolvedTenantId, user.sub);
    let permissions: string[] | null = null;

    if (cached && cached.version === dbUser.authzVersion) {
      permissions = cached.permissions;
    }

    if (!permissions) {
      const assignments = await this.prisma.userRoleAssignment.findMany({
        where: { agencyId: resolvedTenantId, userId: user.sub },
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

      permissions = Array.from(
        new Set(
          assignments.flatMap((assignment) =>
            assignment.role.permissions.map((link) => link.permission.key)
          )
        )
      );

      await this.cache.setPermissions(resolvedTenantId, user.sub, dbUser.authzVersion, permissions);
    }

    const permissionSet = new Set(permissions);
    const hasAll = required.every((permission) => permissionSet.has(permission));

    if (!hasAll) {
      throw new ForbiddenException("Insufficient permissions");
    }

    return true;
  }
}
