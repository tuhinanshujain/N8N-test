import { Global, Module } from "@nestjs/common";
import { KeycloakJwksService } from "./keycloak-jwks.service";
import { KeycloakAuthGuard } from "./keycloak-auth.guard";

@Global()
@Module({
  providers: [KeycloakJwksService, KeycloakAuthGuard],
  exports: [KeycloakJwksService, KeycloakAuthGuard],
})
export class KeycloakModule {}
