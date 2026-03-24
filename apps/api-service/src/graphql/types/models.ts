import { Field, GraphQLISODateTime, ID, InputType, ObjectType } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import {
  DensityModeEnum,
  OnboardingStatusEnum,
  ThemeModeEnum,
  TwoFactorStatusEnum,
  UserStatusEnum,
} from "./enums";

@ObjectType()
export class RoleRef {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;
}

@ObjectType()
export class Role {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  agencyId!: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string | null;

  @Field()
  isSystem!: boolean;

  @Field(() => [String])
  permissionKeys!: string[];

  @Field(() => GraphQLISODateTime)
  createdAt!: Date;

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date;
}

@ObjectType()
export class Permission {
  @Field()
  key!: string;

  @Field()
  name!: string;

  @Field()
  module!: string;

  @Field({ nullable: true })
  section?: string | null;

  @Field({ nullable: true })
  action?: string | null;

  @Field({ nullable: true })
  description?: string | null;
}

@ObjectType()
export class PermissionCatalog {
  @Field()
  module!: string;

  @Field(() => [Permission])
  permissions!: Permission[];
}

@ObjectType()
export class SettingsSection {
  @Field()
  sectionKey!: string;

  @Field()
  label!: string;

  @Field(() => [String])
  allowedActions!: string[];

  @Field(() => GraphQLJSON)
  permissionKeys!: Record<string, string>;
}

@ObjectType()
export class SettingsPermissionMatrix {
  @Field()
  module!: string;

  @Field(() => [String])
  actions!: string[];

  @Field(() => [SettingsSection])
  sections!: SettingsSection[];
}

@ObjectType()
export class GeneralSettings {
  @Field()
  defaultDashboardView!: string;

  @Field()
  itemsPerPage!: number;

  @Field()
  autoSaveForms!: boolean;

  @Field()
  showTooltips!: boolean;

  @Field()
  analyticsTracking!: boolean;

  @Field()
  errorReporting!: boolean;

  @Field()
  rememberLogin!: boolean;

  @Field()
  enableAnimations!: boolean;

  @Field()
  preloadData!: boolean;
}

@InputType()
export class GeneralSettingsInput {
  @Field({ nullable: true })
  defaultDashboardView?: string;

  @Field({ nullable: true })
  itemsPerPage?: number;

  @Field({ nullable: true })
  autoSaveForms?: boolean;

  @Field({ nullable: true })
  showTooltips?: boolean;

  @Field({ nullable: true })
  analyticsTracking?: boolean;

  @Field({ nullable: true })
  errorReporting?: boolean;

  @Field({ nullable: true })
  rememberLogin?: boolean;

  @Field({ nullable: true })
  enableAnimations?: boolean;

  @Field({ nullable: true })
  preloadData?: boolean;
}

@ObjectType()
export class OrganizationProfile {
  @Field(() => ID, { nullable: true })
  id?: string;

  @Field()
  agencyId!: string;

  @Field()
  agencyName!: string;

  @Field()
  legalBusinessName!: string;

  @Field({ nullable: true })
  tradeName?: string | null;

  @Field()
  organizationType!: string;

  @Field()
  yearOfEstablishment!: number;

  @Field()
  description!: string;

  @Field()
  primaryContactName!: string;

  @Field()
  primaryContactRole!: string;

  @Field()
  primaryContactEmail!: string;

  @Field()
  primaryContactPhone!: string;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class BusinessInformation {
  @Field(() => ID, { nullable: true })
  id?: string;

  @Field()
  agencyId!: string;

  @Field()
  officialEmail!: string;

  @Field({ nullable: true })
  supportEmail?: string | null;

  @Field()
  phoneNumber!: string;

  @Field({ nullable: true })
  whatsappNumber?: string | null;

  @Field({ nullable: true })
  websiteUrl?: string | null;

  @Field(() => [String])
  businessModels!: string[];

  @Field(() => [String])
  servicesOffered!: string[];

  @Field({ nullable: true })
  revenueRange?: string | null;

  @Field({ nullable: true })
  teamSize?: number | null;

  @Field(() => [String])
  operatingCountries!: string[];

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class LocaleSettings {
  @Field(() => ID, { nullable: true })
  id?: string;

  @Field()
  agencyId!: string;

  @Field()
  registeredAddress!: string;

  @Field({ nullable: true })
  operatingAddress?: string | null;

  @Field()
  city!: string;

  @Field()
  state!: string;

  @Field()
  country!: string;

  @Field()
  postalCode!: string;

  @Field()
  timezone!: string;

  @Field()
  currency!: string;

  @Field({ nullable: true })
  language?: string | null;

  @Field({ nullable: true })
  dateFormat?: string | null;

  @Field({ nullable: true })
  timeFormat?: string | null;

  @Field({ nullable: true })
  weekStartsOn?: string | null;

  @Field({ nullable: true })
  numberFormat?: string | null;

  @Field({ nullable: true })
  decimalSeparator?: string | null;

  @Field({ nullable: true })
  thousandSeparator?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class BrandingSettings {
  @Field(() => ID, { nullable: true })
  id?: string;

  @Field()
  agencyId!: string;

  @Field({ nullable: true })
  brandDisplayName?: string | null;

  @Field({ nullable: true })
  primaryDomain?: string | null;

  @Field({ nullable: true })
  primaryLogoObjectKey?: string | null;

  @Field({ nullable: true })
  invoiceLogoObjectKey?: string | null;

  @Field({ nullable: true })
  emailFooterLogoObjectKey?: string | null;

  @Field({ nullable: true })
  organizationSummary?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class BankingSettings {
  @Field(() => ID, { nullable: true })
  id?: string;

  @Field()
  agencyId!: string;

  @Field()
  accountHolderName!: string;

  @Field()
  bankName!: string;

  @Field()
  accountNumberMasked!: string;

  @Field()
  swiftCode!: string;

  @Field()
  ifsc!: string;

  @Field()
  bankCountry!: string;

  @Field({ nullable: true })
  cancelledChequeObjectKey?: string | null;

  @Field({ nullable: true })
  settlementCurrency?: string | null;

  @Field({ nullable: true })
  payoutSchedule?: string | null;

  @Field({ nullable: true })
  settlementContactEmail?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class ComplianceDocument {
  @Field(() => ID)
  id!: string;

  @Field()
  agencyId!: string;

  @Field()
  category!: string;

  @Field()
  type!: string;

  @Field({ nullable: true })
  documentNumber?: string | null;

  @Field({ nullable: true })
  issuingAuthority?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  issueDate?: Date | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  expiryDate?: Date | null;

  @Field({ nullable: true })
  objectKey?: string | null;

  @Field()
  status!: string;

  @Field({ nullable: true })
  rejectionReason?: string | null;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class Branch {
  @Field(() => ID)
  id!: string;

  @Field()
  agencyId!: string;

  @Field()
  name!: string;

  @Field()
  code!: string;

  @Field({ nullable: true })
  responsiblePerson?: string | null;

  @Field({ nullable: true })
  email?: string | null;

  @Field({ nullable: true })
  phone?: string | null;

  @Field({ nullable: true })
  location?: string | null;

  @Field()
  isActive!: boolean;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date;
}

@ObjectType()
export class OrganisationPresignPayload {
  @Field()
  objectKey!: string;

  @Field()
  url!: string;

  @Field()
  expiresIn!: number;

  @Field(() => GraphQLJSON, { nullable: true })
  headers?: Record<string, string>;
}

@ObjectType()
export class OrganisationPresignView {
  @Field()
  url!: string;

  @Field()
  expiresIn!: number;
}

@ObjectType()
export class UserPreferences {
  @Field(() => ThemeModeEnum)
  theme!: ThemeModeEnum;

  @Field()
  language!: string;

  @Field()
  region!: string;

  @Field()
  timezone!: string;

  @Field(() => DensityModeEnum)
  density!: DensityModeEnum;
}

@ObjectType()
export class TwoFactorState {
  @Field()
  enabled!: boolean;

  @Field(() => TwoFactorStatusEnum)
  status!: TwoFactorStatusEnum;

  @Field({ nullable: true })
  method?: string | null;
}

@ObjectType()
export class SecurityInfo {
  @Field(() => TwoFactorState)
  twoFactor!: TwoFactorState;
}

@ObjectType()
export class RoutingHints {
  @Field()
  shouldShowOnboarding!: boolean;
}

@ObjectType()
export class Agency {
  @Field(() => ID)
  id!: string;

  @Field({ nullable: true })
  name?: string | null;

  @Field(() => OnboardingStatusEnum)
  onboardingStatus!: OnboardingStatusEnum;

  @Field(() => GraphQLISODateTime, { nullable: true })
  onboardingCompletedAt?: Date | null;
}

@ObjectType()
export class Me {
  @Field()
  keycloakSub!: string;

  @Field()
  email!: string;

  @Field({ nullable: true })
  firstName?: string | null;

  @Field({ nullable: true })
  lastName?: string | null;

  @Field(() => UserStatusEnum)
  status!: UserStatusEnum;

  @Field(() => [RoleRef])
  roles!: RoleRef[];

  @Field(() => [String])
  permissions!: string[];

  @Field(() => UserPreferences)
  preferences!: UserPreferences;

  @Field(() => TwoFactorState)
  twoFactor!: TwoFactorState;
}

@ObjectType()
export class RbacInfo {
  @Field(() => [RoleRef])
  roles!: RoleRef[];

  @Field(() => [String])
  permissions!: string[];
}

@ObjectType()
export class RbacUser {
  @Field()
  userId!: string;

  @Field()
  email!: string;

  @Field({ nullable: true })
  firstName?: string | null;

  @Field({ nullable: true })
  lastName?: string | null;

  @Field({ nullable: true })
  phone?: string | null;

  @Field({ nullable: true })
  addressLine1?: string | null;

  @Field({ nullable: true })
  addressLine2?: string | null;

  @Field({ nullable: true })
  gender?: string | null;

  @Field(() => UserStatusEnum)
  status!: UserStatusEnum;

  @Field(() => [RoleRef])
  roles!: RoleRef[];

  @Field({ nullable: true })
  branchId?: string | null;

  @Field({ nullable: true })
  branchName?: string | null;

  @Field(() => [String])
  branchIds!: string[];

  @Field(() => [String])
  branchNames!: string[];

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt?: Date | null;
}

@ObjectType()
export class MeContext {
  @Field(() => Agency)
  agency!: Agency;

  @Field(() => Me)
  user!: Me;

  @Field(() => RbacInfo)
  rbac!: RbacInfo;

  @Field(() => UserPreferences)
  preferences!: UserPreferences;

  @Field(() => SecurityInfo)
  security!: SecurityInfo;

  @Field(() => RoutingHints)
  routingHints!: RoutingHints;
}

@InputType()
export class UpdateMyPreferencesInput {
  @Field(() => ThemeModeEnum, { nullable: true })
  theme?: ThemeModeEnum;

  @Field({ nullable: true })
  language?: string;

  @Field({ nullable: true })
  region?: string;

  @Field({ nullable: true })
  timezone?: string;

  @Field(() => DensityModeEnum, { nullable: true })
  density?: DensityModeEnum;
}

@InputType()
export class CreateRoleInput {
  @Field()
  name!: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => [String], { nullable: true })
  permissionKeys?: string[];
}

@InputType()
export class UpdateRoleInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  description?: string;
}

@InputType()
export class CreateRbacUserInput {
  @Field()
  email!: string;

  @Field({ nullable: true })
  firstName?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field({ nullable: true })
  phone?: string;

  @Field({ nullable: true })
  addressLine1?: string;

  @Field({ nullable: true })
  addressLine2?: string;

  @Field({ nullable: true })
  gender?: string;

  @Field(() => [String], { nullable: true })
  branchIds?: string[];

  @Field(() => [String], { nullable: true })
  roleIds?: string[];
}

@InputType()
export class UpdateRbacUserInput {
  @Field({ nullable: true })
  firstName?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field({ nullable: true })
  phone?: string;

  @Field({ nullable: true })
  addressLine1?: string;

  @Field({ nullable: true })
  addressLine2?: string;

  @Field({ nullable: true })
  gender?: string;

  @Field(() => [String], { nullable: true })
  branchIds?: string[];

  @Field(() => UserStatusEnum, { nullable: true })
  status?: UserStatusEnum;
}

@ObjectType()
export class BranchActivityStatus {
  @Field()
  ok!: boolean;
}

@InputType()
export class UpdateBranchLastActivityInput {
  @Field({ nullable: true })
  route?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  meta?: Record<string, unknown>;
}
