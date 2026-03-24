import assert from "node:assert/strict";
import test from "node:test";
import { UsersService } from "./users.service";

const createPrismaMock = () => {
  const prisma = {
    user: {
      findUnique: async ({ where: { keycloakSub } }: any) => {
        if (keycloakSub === "kc-1") {
          return { id: "user-1", keycloakSub: "kc-1", agencyId: "agency-1" };
        }
        return null;
      },
      findFirst: async () => null,
      create: async (data: any) => ({ id: "user-2", ...data.data }),
      update: async () => ({}),
    },
    role: {
      findMany: async () => [],
    },
    agencyBranch: {
      findMany: async ({ where: { id, agencyId } }: any) => {
        if (agencyId !== "agency-1") return [];
        const ids = Array.isArray(id?.in) ? id.in : [];
        return ids
          .filter((branchId: string) => branchId === "branch-1")
          .map((branchId: string) => ({ id: branchId, agencyId: "agency-1", isActive: true }));
      },
    },
    userBranch: {
      createMany: async () => ({ count: 0 }),
      findMany: async () => [],
      updateMany: async () => ({ count: 0 }),
      create: async () => ({}),
      update: async () => ({}),
      findFirst: async () => null,
    },
    userRoleAssignment: {
      createMany: async () => ({ count: 0 }),
      deleteMany: async () => ({ count: 0 }),
    },
    auditEvent: {
      create: async () => null,
    },
    $transaction: async (fn: any) => fn(prisma),
  };

  return prisma;
};

const keycloakAdminMock = {
  findUserByEmailExact: async () => null,
  createUser: async () => ({ id: "kc-new" }),
  sendVerifyEmail: async () => null,
  executeActionsEmail: async () => null,
  setUserEnabled: async () => null,
};

const cacheMock = {
  invalidateUser: async () => null,
};

test("createUser rejects branch from another agency", async () => {
  const prisma = createPrismaMock();
  const service = new UsersService(prisma as any, keycloakAdminMock as any, cacheMock as any);

  await assert.rejects(
    () =>
      service.createUser({ sub: "kc-1" } as any, {
        email: "new@example.com",
        branchIds: ["branch-foreign"],
      }),
    { name: "BadRequestException" }
  );
});

test("createUser accepts valid branch", async () => {
  const prisma = createPrismaMock();
  const service = new UsersService(prisma as any, keycloakAdminMock as any, cacheMock as any);

  const created = await service.createUser({ sub: "kc-1" } as any, {
    email: "new@example.com",
    branchIds: ["branch-1"],
  });

  assert.equal(created.email, "new@example.com");
});
