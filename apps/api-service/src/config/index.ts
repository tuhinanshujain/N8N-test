import { getEnv, getOptionalEnv, parseNumber } from "../common/utils/env";

const defaultCors = "http://localhost:3000,http://localhost:3001,http://localhost:3002";
const corsOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_ORIGIN || defaultCors)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const keycloakBaseUrl = getOptionalEnv("KEYCLOAK_BASE_URL");
const keycloakUrl = getOptionalEnv("KEYCLOAK_URL") || keycloakBaseUrl;
const keycloakRealm = getOptionalEnv("KEYCLOAK_REALM");
const keycloakIssuer =
  getOptionalEnv("KEYCLOAK_ISSUER_URL") ||
  getOptionalEnv("KEYCLOAK_ISSUER") ||
  (keycloakUrl && keycloakRealm ? `${keycloakUrl}/realms/${keycloakRealm}` : undefined);
const keycloakClientId = getEnv("KEYCLOAK_CLIENT_ID");
const keycloakAudienceRaw = getOptionalEnv("KEYCLOAK_AUDIENCE");
const keycloakAudience = keycloakAudienceRaw
  ? keycloakAudienceRaw
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
  : undefined;
const keycloakJwksUri =
  getOptionalEnv("KEYCLOAK_JWKS_URL") ||
  getOptionalEnv("KEYCLOAK_JWKS_URI") ||
  (keycloakIssuer ? `${keycloakIssuer}/protocol/openid-connect/certs` : undefined);

if (!keycloakIssuer) {
  throw new Error("Missing Keycloak issuer. Set KEYCLOAK_ISSUER or KEYCLOAK_URL + KEYCLOAK_REALM.");
}

if (!keycloakJwksUri) {
  throw new Error("Missing Keycloak JWKS URI. Set KEYCLOAK_JWKS_URI or KEYCLOAK_ISSUER.");
}

export const appConfig = {
  port: parseNumber(process.env.PORT || "4500", 4500),
  globalPrefix: process.env.API_PREFIX || "v1",
  corsOrigins,
  redis: {
    url: getOptionalEnv("REDIS_URL"),
  },
  keycloak: {
    issuer: keycloakIssuer,
    clientId: keycloakClientId,
    jwksUri: keycloakJwksUri,
    audience: keycloakAudience && keycloakAudience.length ? keycloakAudience : undefined,
  },
  keycloakAdmin: {
    baseUrl: getEnv("KEYCLOAK_BASE_URL", keycloakUrl),
    realm: getEnv("KEYCLOAK_REALM", keycloakRealm),
    adminClientId: getEnv("KEYCLOAK_ADMIN_CLIENT_ID"),
    adminClientSecret: getEnv("KEYCLOAK_ADMIN_CLIENT_SECRET"),
    publicClientId: getOptionalEnv("KEYCLOAK_PUBLIC_CLIENT_ID") || keycloakClientId,
    publicClientSecret: getOptionalEnv("KEYCLOAK_PUBLIC_CLIENT_SECRET"),
    sendVerifyEmail: getOptionalEnv("KEYCLOAK_SEND_VERIFY_EMAIL") !== "false",
    allowRealmPolicyWrite: getOptionalEnv("ENABLE_KEYCLOAK_REALM_POLICY_WRITE") === "true",
  },
  adminApp: {
    baseUrl: getOptionalEnv("ADMIN_APP_BASE_URL") || "http://localhost:3000",
    loginPath: getOptionalEnv("ADMIN_APP_LOGIN_PATH") || "/login",
    forgotSuccessPath: getOptionalEnv("ADMIN_APP_FORGOT_SUCCESS_PATH") || "/login?reset=1",
  },
};
