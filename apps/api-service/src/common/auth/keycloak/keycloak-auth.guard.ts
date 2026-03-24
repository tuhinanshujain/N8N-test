import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { appConfig } from "../../../config";
import { KeycloakJwksService } from "./keycloak-jwks.service";
import { KeycloakUser } from "./types";

@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  constructor(private readonly jwksService: KeycloakJwksService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header = request.headers?.authorization || request.headers?.Authorization;

    if (!header || typeof header !== "string") {
      throw new UnauthorizedException("Missing Authorization header");
    }

    const [type, token] = header.split(" ");
    if (type !== "Bearer" || !token) {
      throw new UnauthorizedException("Invalid Authorization header");
    }

    let payload;
    try {
      payload = await this.jwksService.verifyToken(token);
    } catch (error: any) {
      console.error("[KeycloakAuthGuard] token verification failed", error?.message || error);
      if (error?.code === "ERR_JWT_EXPIRED") {
        throw new UnauthorizedException("Token expired");
      }
      if (error?.code === "ERR_JWT_CLAIM_VALIDATION_FAILED") {
        throw new UnauthorizedException("Token validation failed");
      }
      // Any verification failure should be treated as unauthorized, not 500.
      throw new UnauthorizedException("Invalid authorization token");
    }
    if (!payload.sub) {
      throw new UnauthorizedException("Token missing subject");
    }
    const realmRoles = Array.isArray(payload.realm_access?.roles) ? payload.realm_access.roles : [];

    const clientId = appConfig.keycloak.clientId;
    const clientAccess = clientId ? payload.resource_access?.[clientId] : undefined;
    const clientRoles = Array.isArray(clientAccess?.roles) ? clientAccess.roles : [];

    const roles = Array.from(new Set([...realmRoles, ...clientRoles]));

    const preferredUsername = payload.preferred_username ? String(payload.preferred_username) : undefined;
    const fallbackEmail =
      !payload.email && preferredUsername && preferredUsername.includes("@") ? preferredUsername : undefined;

    const user: KeycloakUser = {
      sub: String(payload.sub),
      email: payload.email ? String(payload.email) : fallbackEmail,
      name:
        (payload.name && String(payload.name)) ||
        preferredUsername ||
        undefined,
      roles,
      realmRoles,
      clientRoles,
      tenantId: payload.tenant_id ? String(payload.tenant_id) : undefined,
    };

    request.user = user;
    return true;
  }
}
