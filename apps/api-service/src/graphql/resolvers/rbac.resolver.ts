import { NotFoundException, UseGuards } from "@nestjs/common";
import { Args, ID, Mutation, Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { RolesService } from "../../modules/admin/settings/rbac/services/roles.service";
import { PermissionsService } from "../../modules/admin/settings/rbac/services/permissions.service";
import { UsersService } from "../../modules/admin/settings/rbac/services/users.service";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import {
  CreateRoleInput,
  CreateRbacUserInput,
  Permission,
  PermissionCatalog,
  RbacUser,
  Role,
  UpdateRbacUserInput,
  UpdateRoleInput,
} from "../types/models";
import { EnquiryPrismaService } from "../../common/prisma/enquiry-prisma.service";
import { MeUserService } from "../../modules/me/services/me-user.service";
import { UserStatusEnum } from "../types/enums";

@Resolver(() => Role)
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class RbacResolver {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
    private readonly usersService: UsersService,
    private readonly prisma: EnquiryPrismaService,
    private readonly meUserService: MeUserService
  ) {}

  private async getAgencyId(user: KeycloakUser) {
    const dbUser = await this.meUserService.getUserOrThrow(user);
    return dbUser.agencyId;
  }

  private async buildRole(user: KeycloakUser, roleId: string): Promise<Role> {
    const detailed = await this.rolesService.getRole(user, roleId);
    const agencyId = await this.getAgencyId(user);
    const record = await this.prisma.role.findFirst({
      where: { id: roleId, agencyId },
    });

    if (!record) {
      throw new NotFoundException("Role not found");
    }

    return {
      id: record.id,
      agencyId: record.agencyId,
      name: detailed.name,
      description: detailed.description ?? null,
      isSystem: detailed.isSystem,
      permissionKeys: detailed.permissionKeys,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private async buildRbacUser(user: KeycloakUser, targetUserId: string): Promise<RbacUser> {
    const agencyId = await this.getAgencyId(user);
    const record = await this.prisma.user.findFirst({
      where: { keycloakSub: targetUserId, agencyId },
      include: {
        branch: true,
        userBranches: {
          where: { isActive: true },
          include: { branch: true },
        },
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!record) {
      throw new NotFoundException("User not found");
    }

    const activeBranches = record.userBranches
      .filter((membership) => membership.branch?.isActive)
      .map((membership) => membership.branch)
      .filter(Boolean);

    return {
      userId: record.keycloakSub,
      email: record.email,
      firstName: record.firstName,
      lastName: record.lastName,
      phone: record.phone,
      addressLine1: record.addressLine1,
      addressLine2: record.addressLine2,
      gender: record.gender,
      status: record.status as UserStatusEnum,
      roles: record.userRoles.map((assignment) => ({
        id: assignment.role.id,
        name: assignment.role.name,
      })),
      branchId: record.branchId ?? null,
      branchName: record.branch?.name ?? null,
      branchIds: activeBranches.map((branch) => branch.id),
      branchNames: activeBranches.map((branch) => branch.name),
      updatedAt: record.updatedAt,
    };
  }

  @ResolveField(() => [String])
  async permissionKeys(@Parent() role: Role, @GqlCurrentUser() user: KeycloakUser) {
    if (role.permissionKeys && role.permissionKeys.length) {
      return role.permissionKeys;
    }
    const detailed = await this.rolesService.getRole(user, role.id);
    return detailed.permissionKeys;
  }

  @Query(() => [Role])
  @Permissions("admin.roles.read")
  async roles(@GqlCurrentUser() user: KeycloakUser): Promise<Role[]> {
    const agencyId = await this.getAgencyId(user);
    const roles = await this.rolesService.listRoles(user);
    return roles.map((role) => ({
      id: role.id,
      agencyId,
      name: role.name,
      description: role.description ?? null,
      isSystem: role.isSystem,
      permissionKeys: [],
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    }));
  }

  @Query(() => Role)
  @Permissions("admin.roles.read")
  async role(@GqlCurrentUser() user: KeycloakUser, @Args("id", { type: () => ID }) id: string): Promise<Role> {
    return this.buildRole(user, id);
  }

  @Query(() => PermissionCatalog)
  @Permissions("admin.roles.read")
  async permissions(@Args("module") module: string): Promise<PermissionCatalog> {
    const permissions = await this.permissionsService.listPermissions(module);
    const mapped = permissions.map((permission) => {
      const [prefix, section, action] = permission.key.split(".");
      return {
        key: permission.key,
        name: permission.name,
        module: permission.module || prefix,
        description: permission.description ?? null,
        section: section || null,
        action: action || null,
      } as Permission;
    });

    return { module, permissions: mapped };
  }

  @Query(() => [RbacUser])
  @Permissions("admin.users.read")
  async rbacUsers(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("search", { nullable: true }) search?: string,
    @Args("status", { nullable: true }) status?: string
  ): Promise<RbacUser[]> {
    return (await this.usersService.listUsers(user, { search, status })) as RbacUser[];
  }

  @Mutation(() => Role)
  @Permissions("admin.roles.create")
  async createRole(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input") input: CreateRoleInput
  ): Promise<Role> {
    const created = await this.rolesService.createRole(user, input);
    const agencyId = await this.getAgencyId(user);

    return {
      id: created.id,
      agencyId,
      name: created.name,
      description: created.description ?? null,
      isSystem: created.isSystem,
      permissionKeys: input.permissionKeys ?? [],
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
  }

  @Mutation(() => Role)
  @Permissions("admin.roles.permissions.manage")
  async setRolePermissions(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("roleId", { type: () => ID }) roleId: string,
    @Args({ name: "permissionKeys", type: () => [String] }) permissionKeys: string[]
  ): Promise<Role> {
    await this.rolesService.setRolePermissions(user, roleId, permissionKeys);
    return this.buildRole(user, roleId);
  }

  @Mutation(() => Role)
  @Permissions("admin.roles.update")
  async updateRole(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("roleId", { type: () => ID }) roleId: string,
    @Args("input") input: UpdateRoleInput
  ): Promise<Role> {
    await this.rolesService.updateRole(user, roleId, input);
    return this.buildRole(user, roleId);
  }

  @Mutation(() => Boolean)
  @Permissions("admin.roles.delete")
  async deleteRole(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("roleId", { type: () => ID }) roleId: string
  ): Promise<boolean> {
    await this.rolesService.deleteRole(user, roleId);
    return true;
  }

  @Mutation(() => RbacUser)
  @Permissions("admin.users.create")
  async createRbacUser(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input") input: CreateRbacUserInput
  ): Promise<RbacUser> {
    const created = (await this.usersService.createUser(user, input)) as RbacUser;
    return this.buildRbacUser(user, created.userId);
  }

  @Mutation(() => RbacUser)
  @Permissions("admin.users.update")
  async updateRbacUser(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("userId") userId: string,
    @Args("input") input: UpdateRbacUserInput
  ): Promise<RbacUser> {
    await this.usersService.updateUser(user, userId, input);
    return this.buildRbacUser(user, userId);
  }

  @Mutation(() => Boolean)
  @Permissions("admin.users.roles.assign")
  async assignUserRoles(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("userId") userId: string,
    @Args({ name: "roleIds", type: () => [String] }) roleIds: string[]
  ): Promise<boolean> {
    await this.usersService.setUserRoles(user, userId, roleIds);
    return true;
  }
}
