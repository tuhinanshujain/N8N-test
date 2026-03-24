import { Injectable } from "@nestjs/common";
import { createRemoteJWKSet, jwtVerify, JWTPayload } from "jose";
import { appConfig } from "../../../config";

@Injectable()
export class KeycloakJwksService {
  private readonly jwks;

  constructor() {
    this.jwks = createRemoteJWKSet(new URL(appConfig.keycloak.jwksUri));
    console.log(`[Keycloak] JWKS configured from ${appConfig.keycloak.jwksUri}`);
  }

  async verifyToken(token: string): Promise<JWTPayload> {
    const options: { issuer?: string; audience?: string | string[]; clockTolerance?: number } = {};

    if (appConfig.keycloak.issuer) {
      options.issuer = appConfig.keycloak.issuer;
    }

    const audience = appConfig.keycloak.audience || appConfig.keycloak.clientId;
    if (audience) {
      options.audience = audience;
    }

    options.clockTolerance = 60;
    const { payload } = await jwtVerify(token, this.jwks, options);
    return payload;
  }
}
