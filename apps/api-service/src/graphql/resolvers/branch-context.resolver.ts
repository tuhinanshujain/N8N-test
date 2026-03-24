import { UseGuards } from "@nestjs/common";
import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { BranchContextService } from "../context/branch-context.service";
import { GraphqlContext } from "../context/graphql-context";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { Branch, UpdateBranchLastActivityInput } from "../types/models";

@Resolver()
@UseGuards(GqlAuthGuard)
export class BranchContextResolver {
  constructor(private readonly branchContext: BranchContextService) {}

  @Query(() => [Branch])
  myBranches(@GqlCurrentUser() user: KeycloakUser) {
    return this.branchContext.listMyBranches(user);
  }

  @Query(() => Branch, { nullable: true })
  activeBranch(
    @GqlCurrentUser() user: KeycloakUser,
    @Context() ctx: GraphqlContext
  ) {
    return this.branchContext.getActiveBranch(user, ctx.req.branchId);
  }

  @Mutation(() => Branch)
  setActiveBranch(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("branchId") branchId: string
  ) {
    return this.branchContext.setActiveBranch(user, branchId);
  }

  @Mutation(() => Boolean)
  async updateBranchLastActivity(
    @GqlCurrentUser() user: KeycloakUser,
    @Context() ctx: GraphqlContext,
    @Args("input") input: UpdateBranchLastActivityInput
  ) {
    const resolved = await this.branchContext.resolveForRequest(ctx.req as any);
    const branchId = resolved.branchId;
    return this.branchContext.updateBranchLastActivity(user, branchId, input.route);
  }
}
