import { UseGuards } from "@nestjs/common";
import { Mutation, Resolver } from "@nestjs/graphql";
import { Agency } from "../types/models";
import { AgencyOnboardingService } from "../../modules/agency/onboarding/services/agency-onboarding.service";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class AgencyResolver {
  constructor(private readonly onboardingService: AgencyOnboardingService) {}

  @Mutation(() => Agency)
  @Permissions("settings.master_settings.edit")
  async completeAgencyOnboarding(@GqlCurrentUser() user: KeycloakUser): Promise<Agency> {
    return (await this.onboardingService.completeOnboarding(user)) as Agency;
  }
}
