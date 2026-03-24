import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { GeneralSettingsService } from "../../modules/admin/settings/general/general.service";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { GeneralSettings, GeneralSettingsInput as GeneralSettingsInputType } from "../types/models";
import type { GeneralSettingsInput as GeneralSettingsInputDto } from "../../modules/admin/settings/general/dto/general-settings.schema";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class GeneralSettingsResolver {
  constructor(private readonly generalSettingsService: GeneralSettingsService) {}

  @Query(() => GeneralSettings)
  @Permissions("settings.general.view")
  async generalSettings(@GqlCurrentUser() user: KeycloakUser): Promise<GeneralSettings> {
    const agencyId = await this.generalSettingsService.getAgencyIdForUser(user);
    return this.generalSettingsService.getGeneralSettings(agencyId);
  }

  @Mutation(() => GeneralSettings)
  @Permissions("settings.general.edit")
  async updateGeneralSettings(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GeneralSettingsInputType }) input: GeneralSettingsInputDto
  ): Promise<GeneralSettings> {
    const agencyId = await this.generalSettingsService.getAgencyIdForUser(user);
    return this.generalSettingsService.updateGeneralSettings(agencyId, input);
  }

  @Mutation(() => GeneralSettings)
  @Permissions("settings.general.edit")
  async resetGeneralSettings(@GqlCurrentUser() user: KeycloakUser): Promise<GeneralSettings> {
    const agencyId = await this.generalSettingsService.getAgencyIdForUser(user);
    return this.generalSettingsService.resetGeneralSettings(agencyId);
  }
}
