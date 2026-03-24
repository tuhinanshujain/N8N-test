import assert from "node:assert/strict";
import test from "node:test";

process.env.KEYCLOAK_ISSUER = "http://localhost/realms/test";
process.env.KEYCLOAK_JWKS_URI = "http://localhost/jwks";
process.env.KEYCLOAK_CLIENT_ID = "admin";
process.env.KEYCLOAK_ADMIN_CLIENT_ID = "admin";
process.env.KEYCLOAK_ADMIN_CLIENT_SECRET = "secret";
process.env.KEYCLOAK_BASE_URL = "http://localhost";
process.env.KEYCLOAK_REALM = "test";

import { SecurityService } from "./security.service";

const createPrismaMock = () => {
  let record: { agencyId: string; sessionTimeoutMinutes: number } | null = null;
  const auditEvents: any[] = [];

  const prisma = {
    user: {
      findUnique: async () => ({
        id: "user_1",
        keycloakSub: "user-sub",
        agencyId: "agency_1",
        agency: {},
      }),
    },
    agencySecuritySettings: {
      findUnique: async ({ where: { agencyId } }: { where: { agencyId: string } }) =>
        record && record.agencyId === agencyId ? record : null,
      upsert: async ({
        where: { agencyId },
        update,
        create,
      }: {
        where: { agencyId: string };
        update: { sessionTimeoutMinutes: number };
        create: { agencyId: string; sessionTimeoutMinutes: number };
      }) => {
        record = {
          agencyId,
          sessionTimeoutMinutes: update.sessionTimeoutMinutes ?? create.sessionTimeoutMinutes,
        };
        return record;
      },
    },
    auditEvent: {
      create: async ({ data }: { data: any }) => {
        auditEvents.push(data);
        return data;
      },
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => {
      const snapshot = record ? { ...record } : null;
      const auditSnapshot = [...auditEvents];
      try {
        return await fn(prisma);
      } catch (error) {
        record = snapshot;
        auditEvents.splice(0, auditEvents.length, ...auditSnapshot);
        throw error;
      }
    },
  };

  return { prisma, getRecord: () => record, auditEvents };
};

const createKeycloakAdminMock = (realm: Record<string, unknown>, behavior?: { failUpdate?: boolean }) => {
  let updateCalls: any[] = [];
  return {
    getRealm: async () => realm,
    updateRealm: async (_realmName: string, patch: Record<string, number>) => {
      updateCalls.push(patch);
      if (behavior?.failUpdate) {
        throw new Error("Keycloak update failed");
      }
      Object.assign(realm, patch);
    },
    getUpdateCalls: () => updateCalls,
  };
};

const createService = (options: { realm: Record<string, unknown>; failUpdate?: boolean }) => {
  const prisma = createPrismaMock();
  const keycloakAdmin = createKeycloakAdminMock(options.realm, { failUpdate: options.failUpdate });
  const policyService = {} as any;
  const sessionService = {} as any;
  const service = new SecurityService(prisma.prisma as any, policyService, sessionService, keycloakAdmin as any);
  return { service, prisma, keycloakAdmin };
};

test("updateSessionPolicy syncs Keycloak with correct seconds", async () => {
  const realm = {
    ssoSessionIdleTimeout: 300,
    clientSessionIdleTimeout: 300,
    ssoSessionMaxLifespan: 300,
  };
  const { service, keycloakAdmin } = createService({ realm });

  const result = await service.updateSessionPolicy({ sub: "user-sub", roles: [], realmRoles: [], clientRoles: [] }, {
    sessionTimeoutMinutes: 10,
  });

  assert.equal(result.ok, true);
  const calls = keycloakAdmin.getUpdateCalls();
  assert.equal(calls.length, 1);
  assert.deepStrictEqual(calls[0], {
    ssoSessionIdleTimeout: 600,
    clientSessionIdleTimeout: 600,
    ssoSessionMaxLifespan: 1200,
  });
});

test("updateSessionPolicy skips Keycloak update when already matching", async () => {
  const realm = {
    ssoSessionIdleTimeout: 600,
    clientSessionIdleTimeout: 600,
    ssoSessionMaxLifespan: 1200,
  };
  const { service, keycloakAdmin } = createService({ realm });

  const result = await service.updateSessionPolicy({ sub: "user-sub", roles: [], realmRoles: [], clientRoles: [] }, {
    sessionTimeoutMinutes: 10,
  });

  assert.equal(result.ok, true);
  assert.equal(keycloakAdmin.getUpdateCalls().length, 0);
});

test("updateSessionPolicy patches only supported keys present", async () => {
  const realm = { ssoSessionIdleTimeout: 120 };
  const { service, keycloakAdmin } = createService({ realm });

  await service.updateSessionPolicy({ sub: "user-sub", roles: [], realmRoles: [], clientRoles: [] }, {
    sessionTimeoutMinutes: 5,
  });

  const calls = keycloakAdmin.getUpdateCalls();
  assert.equal(calls.length, 1);
  assert.deepStrictEqual(calls[0], { ssoSessionIdleTimeout: 300 });
});

test("updateSessionPolicy rolls back DB when Keycloak update fails", async () => {
  const realm = { ssoSessionIdleTimeout: 120 };
  const { service, prisma } = createService({ realm, failUpdate: true });

  await assert.rejects(
    () =>
      service.updateSessionPolicy({ sub: "user-sub", roles: [], realmRoles: [], clientRoles: [] }, {
        sessionTimeoutMinutes: 10,
      }),
    /Keycloak update failed/
  );

  assert.equal(prisma.getRecord(), null);
});
