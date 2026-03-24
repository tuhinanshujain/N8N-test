import { Module } from "@nestjs/common";
import { SettingsController } from "./settings.controller";
import { SettingsService } from "./settings.service";
import { PermissionsGuard } from "./rbac/guards/permissions.guard";
import { KeycloakPolicyService } from "../../../common/auth/keycloak/keycloak-policy.service";
import { KeycloakSessionService } from "../../../common/auth/keycloak/keycloak-session.service";
import { SecurityModule } from "./security/security.module";
import { RbacModule } from "./rbac/rbac.module";
import { GeneralSettingsModule } from "./general/general.module";

@Module({
  imports: [SecurityModule, RbacModule, GeneralSettingsModule],
  controllers: [SettingsController],
  providers: [SettingsService, PermissionsGuard, KeycloakPolicyService, KeycloakSessionService],
})
export class SettingsModule {}
