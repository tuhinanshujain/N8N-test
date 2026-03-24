import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { EnquiryPrismaService } from "../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../common/auth/keycloak/types";

export type BranchContextResult = {
  branchId: string;
  agencyId: string;
};

type RequestWithAuth = Request & {
  user?: KeycloakUser;
  branchId?: string;
  tenantId?: string;
};

type BranchMembership = {
  id: string;
  branchId: string;
  branch: {
    id: string;
    agencyId: string;
    name: string;
    code: string;
    responsiblePerson?: string | null;
    email?: string | null;
    phone?: string | null;
    location?: string | null;
    isActive: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  };
  lastRoute?: string | null;
};

@Injectable()
export class BranchContextService {
  constructor(private readonly prisma: EnquiryPrismaService) {}

  private get userBranchDelegate(): any | null {
    return (this.prisma as any).userBranch ?? null;
  }

  private isVirtualMembershipId(id: string) {
    return id.startsWith("fallback-admin-") || id.startsWith("legacy-");
  }

  private getHeaderBranchId(req: Request) {
    const raw = req.headers["x-branch-id"];
    if (typeof raw === "string") {
      return raw.trim() || undefined;
    }
    if (Array.isArray(raw) && typeof raw[0] === "string") {
      return raw[0].trim() || undefined;
    }
    return undefined;
  }

  private async getUserBySub(sub: string) {
    return this.prisma.user.findUnique({
      where: { keycloakSub: sub },
      select: {
        id: true,
        agencyId: true,
        keycloakSub: true,
        role: true,
        branchId: true,
      },
    });
  }

  private async updateUserActiveBranch(userRecordId: string, branchId: string) {
    // New schema path: keep both pointers in sync.
    try {
      await this.prisma.user.update({
        where: { id: userRecordId },
        data: { lastActiveBranchId: branchId, branchId },
      } as any);
      return;
    } catch {
      // Old schema fallback: only branchId exists.
    }

    await this.prisma.user.update({
      where: { id: userRecordId },
      data: { branchId },
    });
  }

  private async getAllowedBranches(
    agencyId: string,
    userId: string,
    role?: string,
    defaultBranchId?: string | null
  ): Promise<BranchMembership[]> {
    if (this.userBranchDelegate) {
      const memberships = await this.userBranchDelegate.findMany({
        where: {
          agencyId,
          userId,
          isActive: true,
          branch: { isActive: true },
        },
        include: { branch: true },
        orderBy: { updatedAt: "desc" },
      });
      if (memberships.length) {
        return memberships as BranchMembership[];
      }
    }

    // Fallback for admins in older data where explicit UserBranch rows were not created yet.
    if (role === "AGENCY_OWNER" || role === "AGENCY_ADMIN" || role === "SUPERADMIN") {
      const activeBranches = await this.prisma.agencyBranch.findMany({
        where: { agencyId, isActive: true },
        orderBy: { createdAt: "asc" },
      });
      if (activeBranches.length) {
        return activeBranches.map((branch) => ({
          id: `fallback-admin-${userId}-${branch.id}`,
          branchId: branch.id,
          branch,
          lastRoute: null,
        }));
      }
    }

    if (!defaultBranchId) {
      return [];
    }

    const branch = await this.prisma.agencyBranch.findFirst({
      where: { id: defaultBranchId, agencyId, isActive: true },
    });

    if (!branch) {
      return [];
    }

    return [
      {
        id: `legacy-${userId}-${branch.id}`,
        branchId: branch.id,
        branch,
        lastRoute: null,
      },
    ];
  }

  async resolveForRequest(req: RequestWithAuth): Promise<BranchContextResult> {
    const authUser = req.user;
    if (!authUser?.sub) {
      throw new UnauthorizedException("User context not found");
    }

    const dbUser = await this.getUserBySub(authUser.sub);

    if (!dbUser) {
      throw new UnauthorizedException("User mapping not found");
    }
    req.tenantId = dbUser.agencyId;

    const memberships = await this.getAllowedBranches(
      dbUser.agencyId,
      dbUser.keycloakSub,
      dbUser.role,
      dbUser.branchId
    );
    if (!memberships.length) {
      throw new ForbiddenException("No active branch access assigned");
    }

    const requestedBranchId = this.getHeaderBranchId(req);

    if (requestedBranchId) {
      const selected = memberships.find((membership) => membership.branchId === requestedBranchId);
      if (!selected) {
        throw new ForbiddenException("Branch access denied");
      }
      req.branchId = selected.branchId;
      if (dbUser.branchId !== selected.branchId) {
        await this.updateUserActiveBranch(dbUser.id, selected.branchId);
      }
      return { branchId: selected.branchId, agencyId: dbUser.agencyId };
    }

    const fallback = memberships.find((membership) => membership.branchId === dbUser.branchId) || memberships[0];

    req.branchId = fallback.branchId;
    if (dbUser.branchId !== fallback.branchId) {
      await this.updateUserActiveBranch(dbUser.id, fallback.branchId);
    }

    return { branchId: fallback.branchId, agencyId: dbUser.agencyId };
  }

  async listMyBranches(user: KeycloakUser) {
    const dbUser = await this.getUserBySub(user.sub);

    if (!dbUser) {
      throw new UnauthorizedException("User mapping not found");
    }

    const memberships = await this.getAllowedBranches(
      dbUser.agencyId,
      dbUser.keycloakSub,
      dbUser.role,
      dbUser.branchId
    );
    return memberships.map((membership) => membership.branch);
  }

  async setActiveBranch(user: KeycloakUser, branchId: string) {
    const dbUser = await this.getUserBySub(user.sub);

    if (!dbUser) {
      throw new UnauthorizedException("User mapping not found");
    }

    const memberships = await this.getAllowedBranches(
      dbUser.agencyId,
      dbUser.keycloakSub,
      dbUser.role,
      dbUser.branchId
    );
    const membership = memberships.find((item) => item.branchId === branchId);

    if (!membership) {
      throw new ForbiddenException("Branch access denied");
    }

    await this.updateUserActiveBranch(dbUser.id, branchId);

    if (this.userBranchDelegate && !this.isVirtualMembershipId(membership.id)) {
      await this.userBranchDelegate.update({
        where: { id: membership.id },
        data: { lastActivityAt: new Date() },
      });
    }

    return membership.branch;
  }

  async getActiveBranch(user: KeycloakUser, requestedBranchId?: string) {
    const dbUser = await this.getUserBySub(user.sub);

    if (!dbUser) {
      throw new UnauthorizedException("User mapping not found");
    }

    const memberships = await this.getAllowedBranches(
      dbUser.agencyId,
      dbUser.keycloakSub,
      dbUser.role,
      dbUser.branchId
    );
    if (!memberships.length) {
      return null;
    }

    const active =
      memberships.find((membership) => membership.branchId === requestedBranchId) ||
      memberships.find((membership) => membership.branchId === dbUser.branchId) ||
      memberships[0];

    if (active && dbUser.branchId !== active.branchId) {
      await this.updateUserActiveBranch(dbUser.id, active.branchId);
    }

    return active?.branch ?? null;
  }

  async updateBranchLastActivity(user: KeycloakUser, branchId: string, route?: string) {
    const dbUser = await this.getUserBySub(user.sub);

    if (!dbUser) {
      throw new UnauthorizedException("User mapping not found");
    }

    const memberships = await this.getAllowedBranches(
      dbUser.agencyId,
      dbUser.keycloakSub,
      dbUser.role,
      dbUser.branchId
    );
    const membership = memberships.find((item) => item.branchId === branchId);
    if (!membership) {
      throw new ForbiddenException("Branch access denied");
    }

    if (this.userBranchDelegate && !this.isVirtualMembershipId(membership.id)) {
      await this.userBranchDelegate.update({
        where: { id: membership.id },
        data: {
          lastActivityAt: new Date(),
          lastRoute: route || membership.lastRoute,
        },
      });
      return true;
    }

    if (dbUser.branchId && dbUser.branchId !== branchId) {
      await this.updateUserActiveBranch(dbUser.id, branchId);
    }

    return true;
  }
}

export const getBranchIdOrThrow = (ctx: { req?: { branchId?: string } }) => {
  const branchId = ctx?.req?.branchId;
  if (!branchId) {
    throw new ForbiddenException("Active branch not resolved");
  }
  return branchId;
};
