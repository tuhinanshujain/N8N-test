import { Body, Controller, Get, Header, Param, Patch, Post, Put, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../../../auth/guards/admin.guard";
import { Permissions } from "../decorators/permissions.decorator";
import { PermissionsGuard } from "../guards/permissions.guard";
import { createUserSchema, CreateUserInput } from "../dtos/create-user.schema";
import { updateUserSchema, UpdateUserInput } from "../dtos/update-user.schema";
import { setUserRolesSchema, SetUserRolesInput } from "../dtos/set-user-roles.schema";
import { UsersService } from "../services/users.service";

@ApiTags("Admin RBAC")
@ApiBearerAuth()
@Controller("admin/settings/rbac/users")
@UseGuards(AdminGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions("admin.users.read")
  @Header("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
  @Header("Pragma", "no-cache")
  listUsers(
    @CurrentUser() user: KeycloakUser,
    @Query("search") search?: string,
    @Query("status") status?: string
  ) {
    return this.usersService.listUsers(user, { search, status });
  }

  @Post()
  @Permissions("admin.users.create")
  createUser(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(createUserSchema)) body: CreateUserInput
  ) {
    return this.usersService.createUser(
      user,
      body as {
        email: string;
        firstName?: string;
        lastName?: string;
        phone?: string;
        addressLine1?: string;
        addressLine2?: string;
        gender?: string;
        roleIds?: string[];
      }
    );
  }

  @Patch(":userId")
  @Permissions("admin.users.update")
  updateUser(
    @CurrentUser() user: KeycloakUser,
    @Param("userId") userId: string,
    @Body(new ZodValidationPipe(updateUserSchema)) body: UpdateUserInput
  ) {
    return this.usersService.updateUser(user, userId, body);
  }

  @Put(":userId/roles")
  @Permissions("admin.users.roles.assign")
  setUserRoles(
    @CurrentUser() user: KeycloakUser,
    @Param("userId") userId: string,
    @Body(new ZodValidationPipe(setUserRolesSchema)) body: SetUserRolesInput
  ) {
    return this.usersService.setUserRoles(user, userId, body.roleIds);
  }
}
