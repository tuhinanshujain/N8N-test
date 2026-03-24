import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { SettingsService } from "../../modules/admin/settings/settings.service";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class SecurityResolver {
  constructor(private readonly settingsService: SettingsService) {}

  @Query(() => GraphQLJSON)
  @Permissions("admin.settings.security.read")
  async securityAuth(@GqlCurrentUser() user: KeycloakUser) {
    return this.settingsService.getAuthSettings(user);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.settings.security.update")
  async updateSecurityAuth(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.settingsService.updateAuthSettings(user, input);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.settings.security.update")
  async securityRequireTwoFactor(@GqlCurrentUser() user: KeycloakUser) {
    return this.settingsService.requireTwoFactor(user);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.settings.security.update")
  async securityDisableTwoFactor(@GqlCurrentUser() user: KeycloakUser) {
    return this.settingsService.disableTwoFactor(user);
  }

  @Query(() => GraphQLJSON)
  @Permissions("admin.settings.security.read")
  async securitySessions(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("userId", { nullable: true }) userId?: string
  ) {
    return this.settingsService.getSessions(user, userId);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.settings.security.update")
  async securityLogoutSessions(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.settingsService.logoutSessions(user, input);
  }

  @Query(() => GraphQLJSON)
  @Permissions("admin.roles.read")
  async securityAccessControl(@GqlCurrentUser() user: KeycloakUser) {
    return this.settingsService.getAccessControl(user);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.roles.permissions.manage")
  async updateSecurityAccessControl(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.settingsService.updateAccessControl(user, input);
  }

  @Query(() => GraphQLJSON)
  @Permissions("admin.settings.security.read")
  async securityAudit(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("type", { nullable: true }) type?: string,
    @Args("startDate", { nullable: true }) startDate?: string,
    @Args("endDate", { nullable: true }) endDate?: string
  ) {
    return this.settingsService.getAudit(user, { type, startDate, endDate });
  }
}
