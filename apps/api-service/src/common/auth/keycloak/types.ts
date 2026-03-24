export type KeycloakUser = {
  sub: string;
  email?: string;
  name?: string;
  roles: string[];
  realmRoles: string[];
  clientRoles: string[];
  tenantId?: string;
};

declare module "express-serve-static-core" {
  interface Request {
    user?: KeycloakUser;
    tenantId?: string;
  }
}
