import { UseGuards } from "@nestjs/common";
import { Mutation, Query, Resolver, Args } from "@nestjs/graphql";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { MeContextService } from "../../modules/me/services/me-context.service";
import { SecurityService } from "../../modules/me/services/security.service";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { Agency, Me, MeContext, TwoFactorState, UpdateMyPreferencesInput, UserPreferences } from "../types/models";
import { PreferencesService } from "../../modules/me/services/preferences.service";
import { DensityModeEnum, ThemeModeEnum, TwoFactorStatusEnum } from "../types/enums";

@Resolver()
@UseGuards(GqlAuthGuard)
export class MeResolver {
  constructor(
    private readonly meContextService: MeContextService,
    private readonly securityService: SecurityService,
    private readonly preferencesService: PreferencesService
  ) {}

  private async buildTwoFactor(user: KeycloakUser): Promise<TwoFactorState> {
    const status = await this.securityService.getTwoFactorStatus(user);
    return {
      enabled: status.enabled,
      status: status.status as TwoFactorStatusEnum,
      method: status.method,
    };
  }

  private mapPreferences(preferences: UserPreferences): UserPreferences {
    return {
      ...preferences,
      theme: preferences.theme as ThemeModeEnum,
      density: preferences.density as DensityModeEnum,
    };
  }

  @Query(() => MeContext)
  async meContext(@GqlCurrentUser() user: KeycloakUser): Promise<MeContext> {
    const context = await this.meContextService.getContext(user);
    const twoFactor = await this.buildTwoFactor(user);
    const preferences = this.mapPreferences(context.preferences as UserPreferences);

    return {
      agency: context.agency as Agency,
      user: {
        ...context.user,
        roles: context.rbac.roles,
        permissions: context.rbac.permissions,
        preferences,
        twoFactor,
      } as Me,
      rbac: context.rbac,
      preferences,
      security: {
        twoFactor,
      },
      routingHints: context.routingHints,
    };
  }

  @Query(() => Me)
  async me(@GqlCurrentUser() user: KeycloakUser): Promise<Me> {
    const context = await this.meContextService.getContext(user);
    const twoFactor = await this.buildTwoFactor(user);
    const preferences = this.mapPreferences(context.preferences as UserPreferences);

    return {
      ...context.user,
      roles: context.rbac.roles,
      permissions: context.rbac.permissions,
      preferences,
      twoFactor,
    } as Me;
  }

  @Query(() => Agency)
  async agency(@GqlCurrentUser() user: KeycloakUser): Promise<Agency> {
    const context = await this.meContextService.getContext(user);
    return context.agency as Agency;
  }

  @Query(() => UserPreferences)
  async mePreferences(@GqlCurrentUser() user: KeycloakUser): Promise<UserPreferences> {
    const preferences = (await this.preferencesService.getPreferences(user)) as UserPreferences;
    return this.mapPreferences(preferences);
  }

  @Query(() => TwoFactorState)
  async meTwoFactor(@GqlCurrentUser() user: KeycloakUser): Promise<TwoFactorState> {
    return this.buildTwoFactor(user);
  }

  @Mutation(() => UserPreferences)
  async updateMyPreferences(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input") input: UpdateMyPreferencesInput
  ): Promise<UserPreferences> {
    const payload = { ...input } as any;
    const preferences = (await this.preferencesService.updatePreferences(user, payload)) as UserPreferences;
    return this.mapPreferences(preferences);
  }

  @Mutation(() => TwoFactorState)
  async enableMy2FA(@GqlCurrentUser() user: KeycloakUser): Promise<TwoFactorState> {
    await this.securityService.enableTwoFactor(user);
    return this.buildTwoFactor(user);
  }
}
