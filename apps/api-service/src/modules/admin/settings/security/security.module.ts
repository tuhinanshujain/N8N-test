import { Module } from "@nestjs/common";
import { SecurityController } from "./security.controller";
import { SecurityService } from "./security.service";
import { KeycloakPolicyService } from "../../../../common/auth/keycloak/keycloak-policy.service";
import { KeycloakSessionService } from "../../../../common/auth/keycloak/keycloak-session.service";
import { KeycloakAdminService } from "../../../../common/auth/keycloak/keycloak-admin.service";
import { RbacModule } from "../rbac/rbac.module";

@Module({
  imports: [RbacModule],
  controllers: [SecurityController],
  providers: [SecurityService, KeycloakPolicyService, KeycloakSessionService, KeycloakAdminService],
})
export class SecurityModule {}
