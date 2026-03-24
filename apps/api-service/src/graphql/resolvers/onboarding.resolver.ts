import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { AdminOnboardingService } from "../../modules/admin/onboarding/admin-onboarding.service";

@Resolver()
@UseGuards(GqlAuthGuard)
export class OnboardingResolver {
  constructor(private readonly onboardingService: AdminOnboardingService) {}

  @Query(() => GraphQLJSON)
  async onboardingSummary(@GqlCurrentUser() user: KeycloakUser) {
    return this.onboardingService.getOnboarding(user);
  }

  @Mutation(() => GraphQLJSON)
  async updateOnboardingStep1(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.onboardingService.updateStep1(user, input);
  }

  @Mutation(() => GraphQLJSON)
  async updateOnboardingStep2(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.onboardingService.updateStep2(user, input);
  }

  @Mutation(() => GraphQLJSON)
  async updateOnboardingStep3(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.onboardingService.updateStep3(user, input);
  }

  @Mutation(() => GraphQLJSON)
  async updateOnboardingStep4(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.onboardingService.updateStep4(user, input);
  }

  @Mutation(() => GraphQLJSON)
  async completeOnboarding(@GqlCurrentUser() user: KeycloakUser) {
    return this.onboardingService.complete(user);
  }
}
