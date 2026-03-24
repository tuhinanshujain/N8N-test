import { UseGuards } from "@nestjs/common";
import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { SecurityService as AdminSecurityService } from "../../modules/admin/settings/security/security.service";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { GraphqlContext } from "../context/graphql-context";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class SecurityPolicyResolver {
  constructor(private readonly securityService: AdminSecurityService) {}

  @Query(() => GraphQLJSON)
  async passwordPolicy() {
    return this.securityService.getPasswordPolicy();
  }

  @Mutation(() => GraphQLJSON)
  async updatePasswordPolicy(@Args("input", { type: () => GraphQLJSON }) input: any) {
    return this.securityService.updatePasswordPolicy(input);
  }

  @Query(() => GraphQLJSON)
  async loginSecurity() {
    return this.securityService.getLoginSecurity();
  }

  @Query(() => GraphQLJSON)
  @Permissions("admin.settings.security.read")
  async sessionPolicy(@GqlCurrentUser() user: KeycloakUser) {
    return this.securityService.getSessionPolicy(user);
  }

  @Mutation(() => GraphQLJSON)
  @Permissions("admin.settings.security.update")
  async updateSessionPolicy(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any,
    @Context() ctx: GraphqlContext
  ) {
    return this.securityService.updateSessionPolicy(user, input, { requestId: ctx.req?.context?.requestId });
  }

  @Mutation(() => GraphQLJSON)
  async updateLoginNotifications(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.securityService.updateLoginNotifications(user, input);
  }

  @Mutation(() => GraphQLJSON)
  async changePasswordLink(@GqlCurrentUser() user: KeycloakUser) {
    return this.securityService.changePasswordLink(user);
  }

  @Mutation(() => GraphQLJSON)
  async forceChangePassword(@GqlCurrentUser() user: KeycloakUser) {
    return this.securityService.forceChangePassword(user);
  }
}
