import { Body, Controller, Get, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../../auth/guards/admin.guard";
import { SecurityService } from "./security.service";
import { passwordPolicyUpdateSchema, PasswordPolicyUpdateInput } from "./dto/password-policy.schema";
import { sessionPolicySchema, SessionPolicyInput } from "./dto/session-policy.schema";
import { loginNotificationsSchema, LoginNotificationsInput } from "./dto/login-notifications.schema";
import { PermissionsGuard } from "../rbac/guards/permissions.guard";
import { Permissions } from "../rbac/decorators/permissions.decorator";

@ApiTags("Admin Security Settings")
@ApiBearerAuth()
@Controller("admin/settings/security")
@UseGuards(AdminGuard, PermissionsGuard)
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Get("password-policy")
  getPasswordPolicy() {
    return this.securityService.getPasswordPolicy();
  }

  @Patch("password-policy")
  updatePasswordPolicy(
    @Body(new ZodValidationPipe(passwordPolicyUpdateSchema)) body: PasswordPolicyUpdateInput
  ) {
    return this.securityService.updatePasswordPolicy(body);
  }

  @Get("login-security")
  getLoginSecurity() {
    return this.securityService.getLoginSecurity();
  }

  @Get("session-policy")
  @Permissions("admin.settings.security.read")
  getSessionPolicy(@CurrentUser() user: KeycloakUser) {
    return this.securityService.getSessionPolicy(user);
  }

  @Patch("session-policy")
  @Permissions("admin.settings.security.update")
  updateSessionPolicy(
    @CurrentUser() user: KeycloakUser,
    @Req() req: any,
    @Body(new ZodValidationPipe(sessionPolicySchema)) body: SessionPolicyInput
  ) {
    return this.securityService.updateSessionPolicy(user, body, { requestId: req?.context?.requestId });
  }

  @Patch("login-notifications")
  updateLoginNotifications(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(loginNotificationsSchema)) body: LoginNotificationsInput
  ) {
    return this.securityService.updateLoginNotifications(user, body);
  }

  @Post("password/change-link")
  changePasswordLink(@CurrentUser() user: KeycloakUser) {
    return this.securityService.changePasswordLink(user);
  }

  @Post("password/force-change")
  forceChangePassword(@CurrentUser() user: KeycloakUser) {
    return this.securityService.forceChangePassword(user);
  }
}
