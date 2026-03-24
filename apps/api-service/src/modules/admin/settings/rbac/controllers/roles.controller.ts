import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../../../auth/guards/admin.guard";
import { Permissions } from "../decorators/permissions.decorator";
import { PermissionsGuard } from "../guards/permissions.guard";
import { createRoleSchema, CreateRoleInput } from "../dtos/create-role.schema";
import { updateRoleSchema, UpdateRoleInput } from "../dtos/update-role.schema";
import { setRolePermissionsSchema, SetRolePermissionsInput } from "../dtos/set-role-permissions.schema";
import { RolesService } from "../services/roles.service";

@ApiTags("Admin RBAC")
@ApiBearerAuth()
@Controller("admin/settings/rbac/roles")
@UseGuards(AdminGuard, PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Permissions("admin.roles.read")
  listRoles(@CurrentUser() user: KeycloakUser) {
    return this.rolesService.listRoles(user);
  }

  @Post()
  @Permissions("admin.roles.create")
  createRole(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(createRoleSchema)) body: CreateRoleInput
  ) {
    return this.rolesService.createRole(user, body as { name: string; description?: string; permissionKeys?: string[] });
  }

  @Get(":roleId")
  @Permissions("admin.roles.read")
  getRole(@CurrentUser() user: KeycloakUser, @Param("roleId") roleId: string) {
    return this.rolesService.getRole(user, roleId);
  }

  @Patch(":roleId")
  @Permissions("admin.roles.update")
  updateRole(
    @CurrentUser() user: KeycloakUser,
    @Param("roleId") roleId: string,
    @Body(new ZodValidationPipe(updateRoleSchema)) body: UpdateRoleInput
  ) {
    return this.rolesService.updateRole(user, roleId, body);
  }

  @Put(":roleId/permissions")
  @Permissions("admin.roles.permissions.manage")
  setRolePermissions(
    @CurrentUser() user: KeycloakUser,
    @Param("roleId") roleId: string,
    @Body(new ZodValidationPipe(setRolePermissionsSchema)) body: SetRolePermissionsInput
  ) {
    return this.rolesService.setRolePermissions(user, roleId, body.permissionKeys);
  }

  @Delete(":roleId")
  @Permissions("admin.roles.delete")
  deleteRole(@CurrentUser() user: KeycloakUser, @Param("roleId") roleId: string) {
    return this.rolesService.deleteRole(user, roleId);
  }
}
