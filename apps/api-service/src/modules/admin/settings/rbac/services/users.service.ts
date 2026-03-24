import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { randomBytes } from "crypto";
import { EnquiryPrismaService } from "../../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../../common/auth/keycloak/types";
import { KeycloakAdminService } from "../../../../../common/auth/keycloak/keycloak-admin.service";
import { appConfig } from "../../../../../config";
import { RbacCacheService } from "./rbac-cache.service";

type UpsertMembershipInput = {
  userId: string;
  agencyId: string;
  branchIds: string[];
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly keycloakAdmin: KeycloakAdminService,
    private readonly cache: RbacCacheService
  ) {}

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

  private uniqueIds(ids?: string[]) {
    if (!ids?.length) {
      return [];
    }
    return Array.from(new Set(ids.filter(Boolean)));
  }

  private async validateBranches(agencyId: string, branchIds: string[]) {
    if (!branchIds.length) {
      return [];
    }

    const branches = await this.prisma.agencyBranch.findMany({
      where: { agencyId, id: { in: branchIds }, isActive: true },
    });

    if (branches.length !== branchIds.length) {
      throw new BadRequestException("One or more branches are invalid or inactive");
    }

    return branches;
  }

  private async syncUserBranches(tx: Prisma.TransactionClient, input: UpsertMembershipInput) {
    const existing = await tx.userBranch.findMany({
      where: { userId: input.userId, agencyId: input.agencyId },
      select: { id: true, branchId: true, isActive: true },
    });

    const requested = new Set(input.branchIds);
    const existingByBranchId = new Map(existing.map((row) => [row.branchId, row]));

    const toDisable = existing
      .filter((row) => row.isActive && !requested.has(row.branchId))
      .map((row) => row.id);

    if (toDisable.length) {
      await tx.userBranch.updateMany({
        where: { id: { in: toDisable } },
        data: { isActive: false },
      });
    }

    for (const branchId of input.branchIds) {
      const existingMembership = existingByBranchId.get(branchId);
      if (existingMembership) {
        if (!existingMembership.isActive) {
          await tx.userBranch.update({
            where: { id: existingMembership.id },
            data: { isActive: true },
          });
        }
        continue;
      }

      await tx.userBranch.create({
        data: {
          agencyId: input.agencyId,
          userId: input.userId,
          branchId,
          isActive: true,
        },
      });
    }
  }

  async listUsers(user: KeycloakUser, filters: { search?: string; status?: string }) {
    const dbUser = await this.getUserContext(user);
    const search = filters.search?.trim();

    const where: any = { agencyId: dbUser.agencyId };
    if (filters.status) {
      where.status = filters.status;
    }
    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
      ];
    }

    const users = await this.prisma.user.findMany({
      where,
      include: {
        branch: true,
        userBranches: {
          where: { isActive: true },
          include: {
            branch: true,
          },
        },
        userRoles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return users.map((tenantUser) => {
      const branchMemberships = tenantUser.userBranches
        .filter((membership) => membership.branch?.isActive)
        .map((membership) => membership.branch)
        .filter(Boolean);

      return {
        userId: tenantUser.keycloakSub,
        email: tenantUser.email,
        firstName: tenantUser.firstName,
        lastName: tenantUser.lastName,
        phone: tenantUser.phone,
        addressLine1: tenantUser.addressLine1,
        addressLine2: tenantUser.addressLine2,
        gender: tenantUser.gender,
        status: tenantUser.status,
        roles: tenantUser.userRoles.map((assignment) => ({
          id: assignment.role.id,
          name: assignment.role.name,
        })),
        branchId: tenantUser.branchId ?? null,
        branchName: tenantUser.branch?.name ?? null,
        branchIds: branchMemberships.map((branch) => branch.id),
        branchNames: branchMemberships.map((branch) => branch.name),
        updatedAt: tenantUser.updatedAt,
      };
    });
  }

  async createUser(
    user: KeycloakUser,
    input: {
      email: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      addressLine1?: string;
      addressLine2?: string;
      gender?: string;
      branchIds?: string[];
      roleIds?: string[];
    }
  ) {
    const dbUser = await this.getUserContext(user);

    const existing = await this.prisma.user.findFirst({
      where: { email: input.email, agencyId: dbUser.agencyId },
    });
    if (existing) {
      throw new BadRequestException("User already exists");
    }

    const roleIds = input.roleIds?.length ? Array.from(new Set(input.roleIds)) : [];
    if (roleIds.length) {
      const roles = await this.prisma.role.findMany({
        where: { agencyId: dbUser.agencyId, id: { in: roleIds } },
      });
      if (roles.length !== roleIds.length) {
        throw new BadRequestException("One or more roles are invalid");
      }
    }

    const branchIds = this.uniqueIds(input.branchIds);
    await this.validateBranches(dbUser.agencyId, branchIds);
    const primaryBranchId = branchIds[0];

    const fullName = `${input.firstName ?? ""} ${input.lastName ?? ""}`.trim() || input.email;
    const tempPassword = randomBytes(12).toString("base64");

    let keycloakUserId: string;
    const existingKeycloakUser = await this.keycloakAdmin.findUserByEmailExact(input.email);
    if (existingKeycloakUser?.id) {
      keycloakUserId = existingKeycloakUser.id;
    } else {
      const created = await this.keycloakAdmin.createUser({
        fullName,
        email: input.email,
        password: tempPassword,
      });
      keycloakUserId = created.id;
    }

    const existingTenantUser = await this.prisma.user.findUnique({
      where: { keycloakSub: keycloakUserId },
    });
    if (existingTenantUser) {
      if (existingTenantUser.agencyId !== dbUser.agencyId) {
        throw new BadRequestException("User already exists in another tenant");
      }
      throw new BadRequestException("User already exists");
    }

    if (appConfig.keycloakAdmin.sendVerifyEmail) {
      try {
        await this.keycloakAdmin.sendVerifyEmail(keycloakUserId);
      } catch (error) {
        console.error("[UsersService] sendVerifyEmail failed", error);
      }
    }

    try {
      await this.keycloakAdmin.executeActionsEmail(keycloakUserId, ["UPDATE_PASSWORD"], {
        clientId: appConfig.keycloakAdmin.publicClientId,
        redirectUri: appConfig.adminApp.baseUrl,
      });
    } catch (error) {
      console.error("[UsersService] executeActionsEmail failed", error);
    }

    let created;
    try {
      created = await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            keycloakSub: keycloakUserId,
            email: input.email,
            name: fullName,
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone,
            addressLine1: input.addressLine1,
            addressLine2: input.addressLine2,
            gender: input.gender,
            branchId: primaryBranchId,
            lastActiveBranchId: primaryBranchId,
            status: "INVITED",
            role: "AGENCY_USER",
            agencyId: dbUser.agencyId,
          },
        });

        if (roleIds.length) {
          await tx.userRoleAssignment.createMany({
            data: roleIds.map((roleId) => ({
              agencyId: dbUser.agencyId,
              userId: keycloakUserId,
              roleId,
            })),
          });
        }

        if (branchIds.length) {
          await tx.userBranch.createMany({
            data: branchIds.map((branchId) => ({
              agencyId: dbUser.agencyId,
              userId: keycloakUserId,
              branchId,
              isActive: true,
            })),
          });
        }

        return createdUser;
      });
    } catch (error: any) {
      if (error?.code === "P2002") {
        throw new BadRequestException("User already exists");
      }
      throw error;
    }

    await this.logAudit(dbUser.agencyId, dbUser.id, "USER_CREATED", {
      userId: created.keycloakSub,
      branchIds,
    });

    return {
      userId: created.keycloakSub,
      email: created.email,
      firstName: created.firstName,
      lastName: created.lastName,
      status: created.status,
    };
  }

  async updateUser(
    user: KeycloakUser,
    targetUserId: string,
    input: {
      firstName?: string;
      lastName?: string;
      phone?: string;
      addressLine1?: string;
      addressLine2?: string;
      gender?: string;
      branchIds?: string[];
      status?: "ACTIVE" | "INVITED" | "DISABLED";
    }
  ) {
    const dbUser = await this.getUserContext(user);

    const targetUser = await this.prisma.user.findFirst({
      where: { keycloakSub: targetUserId, agencyId: dbUser.agencyId },
    });
    if (!targetUser) {
      throw new NotFoundException("User not found");
    }

    if (targetUserId === dbUser.keycloakSub && input.status === "DISABLED") {
      throw new ForbiddenException("Cannot disable self");
    }

    if (input.status && input.status !== targetUser.status) {
      await this.keycloakAdmin.setUserEnabled(targetUserId, input.status !== "DISABLED");
    }

    const parsedBranchIds = input.branchIds !== undefined ? this.uniqueIds(input.branchIds) : undefined;
    if (parsedBranchIds !== undefined) {
      await this.validateBranches(dbUser.agencyId, parsedBranchIds);
    }

    const fullName =
      input.firstName || input.lastName
        ? `${input.firstName ?? targetUser.firstName ?? ""} ${input.lastName ?? targetUser.lastName ?? ""}`.trim()
        : targetUser.name;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (parsedBranchIds !== undefined) {
        await this.syncUserBranches(tx, {
          userId: targetUserId,
          agencyId: dbUser.agencyId,
          branchIds: parsedBranchIds,
        });
      }

      const activeLastBranch = parsedBranchIds
        ? parsedBranchIds.includes(targetUser.lastActiveBranchId || "")
          ? targetUser.lastActiveBranchId
          : parsedBranchIds[0] ?? null
        : targetUser.lastActiveBranchId;

      return tx.user.update({
        where: { id: targetUser.id },
        data: {
          firstName: input.firstName ?? targetUser.firstName,
          lastName: input.lastName ?? targetUser.lastName,
          phone: input.phone ?? targetUser.phone,
          addressLine1: input.addressLine1 ?? targetUser.addressLine1,
          addressLine2: input.addressLine2 ?? targetUser.addressLine2,
          gender: input.gender ?? targetUser.gender,
          branchId: parsedBranchIds ? parsedBranchIds[0] ?? null : targetUser.branchId,
          lastActiveBranchId: activeLastBranch,
          name: fullName,
          status: input.status ?? targetUser.status,
          authzVersion: input.status && input.status !== targetUser.status ? { increment: 1 } : undefined,
        },
      });
    });

    if (input.status && input.status !== targetUser.status) {
      await this.cache.invalidateUser(dbUser.agencyId, targetUserId);
      await this.logAudit(dbUser.agencyId, dbUser.id, "USER_STATUS_UPDATED", {
        userId: targetUserId,
        status: input.status,
      });
    } else {
      await this.logAudit(dbUser.agencyId, dbUser.id, "USER_UPDATED", {
        userId: targetUserId,
        branchIds: parsedBranchIds,
      });
    }

    return {
      userId: updated.keycloakSub,
      email: updated.email,
      firstName: updated.firstName,
      lastName: updated.lastName,
      phone: updated.phone,
      addressLine1: updated.addressLine1,
      addressLine2: updated.addressLine2,
      gender: updated.gender,
      status: updated.status,
      updatedAt: updated.updatedAt,
    };
  }

  async setUserRoles(user: KeycloakUser, targetUserId: string, roleIds: string[]) {
    const dbUser = await this.getUserContext(user);

    const targetUser = await this.prisma.user.findFirst({
      where: { keycloakSub: targetUserId, agencyId: dbUser.agencyId },
    });
    if (!targetUser) {
      throw new NotFoundException("User not found");
    }

    const uniqueRoleIds = Array.from(new Set(roleIds));
    if (uniqueRoleIds.length) {
      const roles = await this.prisma.role.findMany({
        where: { agencyId: dbUser.agencyId, id: { in: uniqueRoleIds } },
      });
      if (roles.length !== uniqueRoleIds.length) {
        throw new BadRequestException("One or more roles are invalid");
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.userRoleAssignment.deleteMany({
        where: { agencyId: dbUser.agencyId, userId: targetUserId },
      });

      if (uniqueRoleIds.length) {
        await tx.userRoleAssignment.createMany({
          data: uniqueRoleIds.map((roleId) => ({
            agencyId: dbUser.agencyId,
            userId: targetUserId,
            roleId,
          })),
        });
      }

      await tx.user.update({
        where: { id: targetUser.id },
        data: { authzVersion: { increment: 1 } },
      });
    });

    await this.cache.invalidateUser(dbUser.agencyId, targetUserId);
    await this.logAudit(dbUser.agencyId, dbUser.id, "USER_ROLES_UPDATED", {
      userId: targetUserId,
      roleIds: uniqueRoleIds,
    });

    return { success: true };
  }
}
