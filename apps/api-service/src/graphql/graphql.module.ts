import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { ApolloDriver, ApolloDriverConfig } from "@nestjs/apollo";
import GraphQLJSON from "graphql-type-json";
import depthLimit from "graphql-depth-limit";
import { buildGraphqlContext } from "./context/graphql-context";
import { ComplexityPlugin } from "./plugins/complexity.plugin";
import { GraphqlLoggingPlugin } from "./plugins/graphql-logging.plugin";
import { MeResolver } from "./resolvers/me.resolver";
import { SettingsResolver } from "./resolvers/settings.resolver";
import { RbacResolver } from "./resolvers/rbac.resolver";
import { AgencyResolver } from "./resolvers/agency.resolver";
import { OnboardingResolver } from "./resolvers/onboarding.resolver";
import { AdminAuthResolver } from "./resolvers/admin-auth.resolver";
import { SecurityResolver } from "./resolvers/security.resolver";
import { SecurityPolicyResolver } from "./resolvers/security-policy.resolver";
import { DataResolver } from "./resolvers/data.resolver";
import { BranchContextResolver } from "./resolvers/branch-context.resolver";
import { GeneralSettingsResolver } from "./resolvers/general-settings.resolver";
import { OrganizationSettingsResolver } from "./resolvers/organization-settings.resolver";
import { MeContextService } from "../modules/me/services/me-context.service";
import { PreferencesService } from "../modules/me/services/preferences.service";
import { SecurityService } from "../modules/me/services/security.service";
import { MeUserService } from "../modules/me/services/me-user.service";
import { PermissionsService } from "../modules/admin/settings/rbac/services/permissions.service";
import { RolesService } from "../modules/admin/settings/rbac/services/roles.service";
import { UsersService } from "../modules/admin/settings/rbac/services/users.service";
import { RbacCacheService } from "../modules/admin/settings/rbac/services/rbac-cache.service";
import { AgencyOnboardingService } from "../modules/agency/onboarding/services/agency-onboarding.service";
import { AdminOnboardingService } from "../modules/admin/onboarding/admin-onboarding.service";
import { GqlAuthGuard } from "./guards/gql-auth.guard";
import { GqlPermissionsGuard } from "./guards/gql-permissions.guard";
import { BranchAccessGuard } from "./guards/branch-access.guard";
import { KeycloakSessionService } from "../common/auth/keycloak/keycloak-session.service";
import { KeycloakAdminService } from "../common/auth/keycloak/keycloak-admin.service";
import { AdminAuthService } from "../modules/admin/auth/admin-auth.service";
import { KeycloakPasswordService } from "../common/auth/keycloak/keycloak-password.service";
import { SettingsService } from "../modules/admin/settings/settings.service";
import { KeycloakPolicyService } from "../common/auth/keycloak/keycloak-policy.service";
import { RestProxyService } from "./services/rest-proxy.service";
import { SecurityService as AdminSecurityService } from "../modules/admin/settings/security/security.service";
import { GeneralSettingsModule } from "../modules/admin/settings/general/general.module";
import { OrganizationSettingsModule } from "../modules/admin/settings/organization/organization.module";
import { BranchContextService } from "./context/branch-context.service";

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: "/graphql",
      context: buildGraphqlContext,
      resolvers: { JSON: GraphQLJSON },
      validationRules: [depthLimit(8)],
      introspection: process.env.NODE_ENV !== "production",
      playground: process.env.NODE_ENV !== "production",
      plugins: [new GraphqlLoggingPlugin(), new ComplexityPlugin()],
    }),
    GeneralSettingsModule,
    OrganizationSettingsModule,
  ],
  providers: [
    MeResolver,
    SettingsResolver,
    RbacResolver,
    AgencyResolver,
    OnboardingResolver,
    AdminAuthResolver,
    SecurityResolver,
    SecurityPolicyResolver,
    DataResolver,
    BranchContextResolver,
    GeneralSettingsResolver,
    OrganizationSettingsResolver,
    MeContextService,
    PreferencesService,
    SecurityService,
    MeUserService,
    SettingsService,
    AdminSecurityService,
    PermissionsService,
    RolesService,
    UsersService,
    RbacCacheService,
    AgencyOnboardingService,
    AdminOnboardingService,
    GqlAuthGuard,
    GqlPermissionsGuard,
    BranchAccessGuard,
    KeycloakSessionService,
    KeycloakAdminService,
    KeycloakPasswordService,
    KeycloakPolicyService,
    AdminAuthService,
    RestProxyService,
    BranchContextService,
  ],
})
export class GraphqlModule {}
