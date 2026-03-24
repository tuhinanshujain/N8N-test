import { Body, Controller, Get, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../auth/guards/admin.guard";
import { authSettingsSchema, AuthSettingsInput } from "./dto/auth-settings.schema";
import { accessControlSchema, AccessControlInput } from "./dto/access-control.schema";
import { sessionActionSchema, SessionActionInput } from "./dto/session-actions.schema";
import { SettingsService } from "./settings.service";
import { PermissionsGuard } from "./rbac/guards/permissions.guard";
import { Permissions } from "./rbac/decorators/permissions.decorator";

@ApiTags("Admin Security Settings")
@ApiBearerAuth()
@Controller("admin/settings/security")
@UseGuards(AdminGuard, PermissionsGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get("auth")
  @Permissions("admin.settings.security.read")
  getAuth(@CurrentUser() user: KeycloakUser) {
    return this.settingsService.getAuthSettings(user);
  }

  @Patch("auth")
  @Permissions("admin.settings.security.update")
  updateAuth(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(authSettingsSchema)) body: AuthSettingsInput
  ) {
    return this.settingsService.updateAuthSettings(user, body);
  }

  @Post("2fa/require")
  @Permissions("admin.settings.security.update")
  requireTwoFactor(@CurrentUser() user: KeycloakUser) {
    return this.settingsService.requireTwoFactor(user);
  }

  @Post("2fa/disable")
  @Permissions("admin.settings.security.update")
  disableTwoFactor(@CurrentUser() user: KeycloakUser) {
    return this.settingsService.disableTwoFactor(user);
  }

  @Get("sessions")
  @Permissions("admin.settings.security.read")
  getSessions(@CurrentUser() user: KeycloakUser, @Query("userId") userId?: string) {
    return this.settingsService.getSessions(user, userId);
  }

  @Post("sessions/logout")
  @Permissions("admin.settings.security.update")
  logoutSessions(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(sessionActionSchema)) body: SessionActionInput
  ) {
    return this.settingsService.logoutSessions(user, body);
  }

  @Get("access-control")
  @Permissions("admin.roles.read")
  getAccessControl(@CurrentUser() user: KeycloakUser) {
    return this.settingsService.getAccessControl(user);
  }

  @Patch("access-control")
  @Permissions("admin.roles.permissions.manage")
  updateAccessControl(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(accessControlSchema)) body: AccessControlInput
  ) {
    return this.settingsService.updateAccessControl(user, body);
  }

  @Get("audit")
  @Permissions("admin.settings.security.read")
  getAudit(
    @CurrentUser() user: KeycloakUser,
    @Query("type") type?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    return this.settingsService.getAudit(user, { type, startDate, endDate });
  }
}
