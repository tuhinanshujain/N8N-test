import { Resolver, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { AdminAuthService } from "../../modules/admin/auth/admin-auth.service";
import { UseGuards } from "@nestjs/common";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";

@Resolver()
export class AdminAuthResolver {
  constructor(private readonly authService: AdminAuthService) {}

  @Mutation(() => GraphQLJSON)
  async adminLogin(
    @Args("email") email: string,
    @Args("password") password: string,
    @Args("totp", { nullable: true }) totp?: string
  ) {
    return this.authService.login({ email, password, totp });
  }

  @Mutation(() => GraphQLJSON)
  async adminRegister(
    @Args("fullName") fullName: string,
    @Args("email") email: string,
    @Args("password") password: string,
    @Args("agencyName") agencyName: string,
    @Args("domain") domain: string
  ) {
    return this.authService.register({ fullName, email, password, agencyName, domain });
  }

  @Mutation(() => GraphQLJSON)
  async adminResendVerification(@Args("email") email: string) {
    return this.authService.resendVerification({ email });
  }

  @Mutation(() => GraphQLJSON)
  async adminForgotPassword(@Args("email") email: string) {
    return this.authService.forgotPassword({ email });
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => GraphQLJSON)
  async adminOnboard(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("agencyName") agencyName: string,
    @Args("agencyEmail") agencyEmail: string,
    @Args("agencyPhone") agencyPhone: string,
    @Args("displayName") displayName: string
  ) {
    return this.authService.onboard(user, { agencyName, agencyEmail, agencyPhone, displayName });
  }

  @Mutation(() => GraphQLJSON)
  async adminResetPasswordRedirect() {
    return this.authService.getResetPasswordRedirect();
  }
}
