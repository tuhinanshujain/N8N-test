import { Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";
import { AdminGuard } from "../../../admin/auth/guards/admin.guard";
import { PermissionsGuard } from "../../../admin/settings/rbac/guards/permissions.guard";
import { Permissions } from "../../../admin/settings/rbac/decorators/permissions.decorator";
import { AgencyOnboardingService } from "../services/agency-onboarding.service";

@ApiTags("Agency Onboarding")
@ApiBearerAuth()
@Controller("agency/onboarding")
@UseGuards(AdminGuard, PermissionsGuard)
export class AgencyOnboardingController {
  constructor(private readonly onboardingService: AgencyOnboardingService) {}

  @Post("complete")
  @Permissions("settings.master_settings.edit")
  completeOnboarding(@CurrentUser() user: KeycloakUser) {
    return this.onboardingService.completeOnboarding(user);
  }
}
