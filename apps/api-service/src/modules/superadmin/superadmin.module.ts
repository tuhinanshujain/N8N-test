import { Module } from "@nestjs/common";
import { SuperadminAuthController } from "./auth/superadmin-auth.controller";
import { SuperadminAuthService } from "./auth/superadmin-auth.service";
import { KeycloakModule } from "../../common/auth/keycloak/keycloak.module";

@Module({
  imports: [KeycloakModule],
  controllers: [SuperadminAuthController],
  providers: [SuperadminAuthService],
})
export class SuperadminModule {}
