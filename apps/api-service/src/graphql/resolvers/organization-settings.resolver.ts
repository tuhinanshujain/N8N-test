import { UseGuards } from "@nestjs/common";
import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";
import { GqlCurrentUser } from "../context/gql-current-user.decorator";
import { KeycloakUser } from "../../common/auth/keycloak/types";
import { OrganizationSettingsService } from "../../modules/admin/settings/organization/organization.service";
import {
  BankingSettings,
  BrandingSettings,
  Branch,
  BusinessInformation,
  ComplianceDocument,
  LocaleSettings,
  OrganizationProfile,
  OrganisationPresignPayload,
  OrganisationPresignView,
} from "../types/models";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class OrganizationSettingsResolver {
  constructor(private readonly organizationSettingsService: OrganizationSettingsService) {}

  @Query(() => OrganizationProfile)
  @Permissions("settings.organization.view")
  organizationProfile(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getOrganizationProfile(user);
  }

  @Query(() => BusinessInformation)
  @Permissions("settings.organization.view")
  businessInformation(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getBusinessInformation(user);
  }

  @Query(() => LocaleSettings)
  @Permissions("settings.organization.view")
  localeSettings(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getLocaleSettings(user);
  }

  @Query(() => BrandingSettings)
  @Permissions("settings.organization.view")
  brandingSettings(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getBrandingSettings(user);
  }

  @Query(() => BankingSettings)
  @Permissions("settings.organization.view")
  bankingSettings(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getBankingSettings(user);
  }

  @Query(() => [ComplianceDocument])
  @Permissions("settings.organization.view")
  complianceDocuments(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.getComplianceDocuments(user);
  }

  @Query(() => [Branch])
  @Permissions("settings.organization.view")
  branches(@GqlCurrentUser() user: KeycloakUser) {
    return this.organizationSettingsService.listBranches(user);
  }

  @Mutation(() => OrganizationProfile)
  @Permissions("settings.organization.edit")
  updateOrganizationProfile(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateOrganizationProfile(user, input);
  }

  @Mutation(() => BusinessInformation)
  @Permissions("settings.organization.edit")
  updateBusinessInformation(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateBusinessInformation(user, input);
  }

  @Mutation(() => LocaleSettings)
  @Permissions("settings.organization.edit")
  updateLocaleSettings(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateLocaleSettings(user, input);
  }

  @Mutation(() => BrandingSettings)
  @Permissions("settings.organization.edit")
  updateBrandingSettings(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateBrandingSettings(user, input);
  }

  @Mutation(() => BankingSettings)
  @Permissions("settings.organization.edit")
  updateBankingSettings(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateBankingSettings(user, input);
  }

  @Mutation(() => ComplianceDocument)
  @Permissions("settings.organization.edit")
  upsertComplianceDocument(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.upsertComplianceDocument(user, input);
  }

  @Mutation(() => ComplianceDocument)
  @Permissions("settings.organization.edit")
  addOptionalComplianceDocument(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.addOptionalComplianceDocument(user, input);
  }

  @Mutation(() => Boolean)
  @Permissions("settings.organization.edit")
  deleteOptionalComplianceDocument(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("id") id: string
  ) {
    return this.organizationSettingsService.deleteOptionalComplianceDocument(user, id);
  }

  @Mutation(() => Branch)
  @Permissions("settings.organization.edit")
  createBranch(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.createBranch(user, input);
  }

  @Mutation(() => Branch)
  @Permissions("settings.organization.edit")
  updateBranch(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("id") id: string,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.updateBranch(user, id, input);
  }

  @Mutation(() => Branch)
  @Permissions("settings.organization.edit")
  disableBranch(@GqlCurrentUser() user: KeycloakUser, @Args("id") id: string) {
    return this.organizationSettingsService.disableBranch(user, id);
  }

  @Mutation(() => OrganisationPresignPayload)
  @Permissions("settings.organization.edit")
  organisationPresignUpload(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("input", { type: () => GraphQLJSON }) input: any
  ) {
    return this.organizationSettingsService.presignUpload(user, input);
  }

  @Mutation(() => OrganisationPresignView)
  @Permissions("settings.organization.view")
  organisationPresignView(
    @GqlCurrentUser() user: KeycloakUser,
    @Args("objectKey") objectKey: string
  ) {
    return this.organizationSettingsService.presignView(user, objectKey);
  }
}
