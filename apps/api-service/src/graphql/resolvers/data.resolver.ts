import { UseGuards } from "@nestjs/common";
import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { BranchAccessGuard } from "../guards/branch-access.guard";
import { RestProxyService } from "../services/rest-proxy.service";
import type { GraphqlContext } from "../context/graphql-context";

@Resolver()
@UseGuards(GqlAuthGuard, BranchAccessGuard)
export class DataResolver {
  constructor(private readonly restProxy: RestProxyService) {}

  @Query(() => GraphQLJSON)
  async clients(
    @Context() ctx: GraphqlContext,
    @Args("params", { type: () => GraphQLJSON, nullable: true }) params?: Record<string, any>
  ) {
    return this.restProxy.get(ctx.req, "/api/clients", params);
  }

  @Query(() => GraphQLJSON)
  async client(@Context() ctx: GraphqlContext, @Args("id") id: string) {
    return this.restProxy.get(ctx.req, `/api/clients/${encodeURIComponent(id)}`);
  }

  @Query(() => GraphQLJSON)
  async enquiries(
    @Context() ctx: GraphqlContext,
    @Args("params", { type: () => GraphQLJSON, nullable: true }) params?: Record<string, any>
  ) {
    return this.restProxy.get(ctx.req, "/api/enquiries", params);
  }

  @Query(() => GraphQLJSON)
  async enquiry(@Context() ctx: GraphqlContext, @Args("id") id: string) {
    return this.restProxy.get(ctx.req, `/api/enquiries/${encodeURIComponent(id)}`);
  }

  @Query(() => GraphQLJSON)
  async enquiryStats(@Context() ctx: GraphqlContext) {
    return this.restProxy.get(ctx.req, "/api/enquiries/stats/summary");
  }

  @Query(() => GraphQLJSON)
  async enquiryUsers(@Context() ctx: GraphqlContext) {
    return this.restProxy.get(ctx.req, "/users");
  }

  @Mutation(() => GraphQLJSON)
  async createEnquiry(
    @Context() ctx: GraphqlContext,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.restProxy.post(ctx.req, "/api/enquiries", input);
  }

  @Mutation(() => GraphQLJSON)
  async updateEnquiryStatus(
    @Context() ctx: GraphqlContext,
    @Args("id") id: string,
    @Args("status") status: string,
    @Args("note", { nullable: true }) note?: string
  ) {
    return this.restProxy.patch(ctx.req, `/api/enquiries/${encodeURIComponent(id)}/status`, { status, note });
  }
}
