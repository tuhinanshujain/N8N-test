import { Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { AdminGuard } from "../../admin/auth/guards/admin.guard";
import { SecurityService } from "../services/security.service";

@ApiTags("Me")
@ApiBearerAuth()
@Controller("me/security/2fa")
@UseGuards(AdminGuard)
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Get("status")
  getStatus(@CurrentUser() user: KeycloakUser) {
    return this.securityService.getTwoFactorStatus(user);
  }

  @Post("enable")
  enableTwoFactor(@CurrentUser() user: KeycloakUser) {
    return this.securityService.enableTwoFactor(user);
  }

  @Post("disable")
  disableTwoFactor() {
    return this.securityService.disableTwoFactor();
  }
}
