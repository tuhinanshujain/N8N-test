import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EnquiryPrismaService } from "../../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../../common/auth/keycloak/types";
import { RbacCacheService } from "./rbac-cache.service";

@Injectable()
export class RolesService {
  constructor(private readonly prisma: EnquiryPrismaService, private readonly cache: RbacCacheService) {}

  private async getUserContext(user: KeycloakUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
    });
    if (!dbUser) {
      throw new NotFoundException("User not found");
    }
    return dbUser;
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

  async listRoles(user: KeycloakUser) {
    const dbUser = await this.getUserContext(user);
    const roles = await this.prisma.role.findMany({
      where: { agencyId: dbUser.agencyId },
      include: {
        _count: {
          select: { permissions: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      permissionsCount: role._count.permissions,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    }));
  }

  async getRole(user: KeycloakUser, roleId: string) {
    const dbUser = await this.getUserContext(user);
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, agencyId: dbUser.agencyId },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException("Role not found");
    }

    return {
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      permissionKeys: role.permissions.map((link) => link.permission.key),
      permissions: role.permissions.map((link) => ({
        key: link.permission.key,
        name: link.permission.name,
        module: link.permission.module,
        description: link.permission.description,
      })),
    };
  }

  async createRole(
    user: KeycloakUser,
    input: { name: string; description?: string; permissionKeys?: string[] }
  ) {
    const dbUser = await this.getUserContext(user);
    const existing = await this.prisma.role.findFirst({
      where: { agencyId: dbUser.agencyId, name: input.name },
    });

    if (existing) {
      throw new BadRequestException("Role name already exists");
    }

    const permissionKeys = input.permissionKeys?.length ? Array.from(new Set(input.permissionKeys)) : [];
    const permissions = permissionKeys.length
      ? await this.prisma.permission.findMany({
          where: { key: { in: permissionKeys } },
        })
      : [];

    if (permissionKeys.length && permissions.length !== permissionKeys.length) {
      const existingKeys = new Set(permissions.map((permission) => permission.key));
      const missingKeys = permissionKeys.filter((key) => !existingKeys.has(key));
      throw new BadRequestException({ message: "One or more permissions are invalid", missingKeys });
    }

    const role = await this.prisma.$transaction(async (tx) => {
      const created = await tx.role.create({
        data: {
          agencyId: dbUser.agencyId,
          name: input.name,
          description: input.description,
          isSystem: false,
        },
      });

      if (permissions.length) {
        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({
            roleId: created.id,
            permissionId: permission.id,
          })),
        });
      }

      return created;
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ROLE_CREATED", { roleId: role.id });

    return {
      id: role.id,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      permissionsCount: permissions.length,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  async updateRole(user: KeycloakUser, roleId: string, input: { name?: string; description?: string }) {
    const dbUser = await this.getUserContext(user);
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, agencyId: dbUser.agencyId },
    });

    if (!role) {
      throw new NotFoundException("Role not found");
    }

    const updated = await this.prisma.role.update({
      where: { id: role.id },
      data: {
        name: input.name ?? role.name,
        description: input.description ?? role.description,
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ROLE_UPDATED", { roleId: role.id });

    return {
      id: updated.id,
      name: updated.name,
      description: updated.description,
      isSystem: updated.isSystem,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  async setRolePermissions(user: KeycloakUser, roleId: string, permissionKeys: string[]) {
    const dbUser = await this.getUserContext(user);
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, agencyId: dbUser.agencyId },
    });
    if (!role) {
      throw new NotFoundException("Role not found");
    }

    const uniqueKeys = Array.from(new Set(permissionKeys));
    const permissions = await this.prisma.permission.findMany({
      where: { key: { in: uniqueKeys } },
    });

    if (uniqueKeys.length !== permissions.length) {
      const existingKeys = new Set(permissions.map((permission) => permission.key));
      const missingKeys = uniqueKeys.filter((key) => !existingKeys.has(key));
      throw new BadRequestException({ message: "One or more permissions are invalid", missingKeys });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({
        where: { roleId: role.id },
      });

      if (permissions.length) {
        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({
            roleId: role.id,
            permissionId: permission.id,
          })),
        });
      }
    });

    const assignments = await this.prisma.userRoleAssignment.findMany({
      where: { roleId: role.id, agencyId: dbUser.agencyId },
      select: { userId: true },
    });
    const userIds = Array.from(new Set(assignments.map((assignment) => assignment.userId)));

    if (userIds.length) {
      await this.prisma.user.updateMany({
        where: { keycloakSub: { in: userIds } },
        data: { authzVersion: { increment: 1 } },
      });
      await this.cache.invalidateUsers(dbUser.agencyId, userIds);
    }

    await this.logAudit(dbUser.agencyId, dbUser.id, "ROLE_PERMS_UPDATED", { roleId: role.id });

    return { success: true };
  }

  async deleteRole(user: KeycloakUser, roleId: string) {
    const dbUser = await this.getUserContext(user);
    const role = await this.prisma.role.findFirst({
      where: { id: roleId, agencyId: dbUser.agencyId },
    });

    if (!role) {
      throw new NotFoundException("Role not found");
    }

    if (role.isSystem) {
      throw new ForbiddenException("Cannot delete system role");
    }

    const assignments = await this.prisma.userRoleAssignment.findMany({
      where: { roleId: role.id, agencyId: dbUser.agencyId },
      select: { userId: true },
    });
    const userIds = Array.from(new Set(assignments.map((assignment) => assignment.userId)));

    await this.prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
      await tx.userRoleAssignment.deleteMany({ where: { roleId: role.id, agencyId: dbUser.agencyId } });
      await tx.role.delete({ where: { id: role.id } });
    });

    if (userIds.length) {
      await this.prisma.user.updateMany({
        where: { keycloakSub: { in: userIds } },
        data: { authzVersion: { increment: 1 } },
      });
      await this.cache.invalidateUsers(dbUser.agencyId, userIds);
    }

    await this.logAudit(dbUser.agencyId, dbUser.id, "ROLE_DELETED", { roleId: role.id });

    return { success: true };
  }
}
