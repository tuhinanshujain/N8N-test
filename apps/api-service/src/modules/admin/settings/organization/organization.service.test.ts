import assert from "node:assert/strict";
import test from "node:test";
import { organizationProfileSchema } from "./dto/organization-profile.schema";
import { OrganizationSettingsService } from "./organization.service";

const createPrismaMock = () => {
  const complianceDocs: any[] = [];

  const prisma = {
    user: {
      findUnique: async () => ({
        id: "user-1",
        keycloakSub: "kc-1",
        agencyId: "agency-1",
        name: "Test User",
        email: "test@example.com",
        phone: "1234567890",
        agency: { id: "agency-1", name: "Test Agency", email: "agency@example.com", phone: "123" },
      }),
    },
    agencyOnboarding: {
      findUnique: async () => null,
    },
    agencyComplianceDocument: {
      upsert: async ({ where, create }: any) => {
        const existing = complianceDocs.find(
          (doc) =>
            doc.agencyId === where.agencyId_category_type.agencyId &&
            doc.category === where.agencyId_category_type.category &&
            doc.type === where.agencyId_category_type.type
        );
        if (!existing) {
          complianceDocs.push({ id: `doc-${complianceDocs.length + 1}`, ...create });
        }
        return existing ?? create;
      },
      findMany: async () => complianceDocs,
    },
    auditEvent: {
      create: async () => null,
    },
  };

  return prisma;
};

test("organizationProfileSchema rejects invalid email and year", () => {
  const result = organizationProfileSchema.safeParse({
    agencyName: "Test",
    legalBusinessName: "Test",
    tradeName: "Trade",
    organizationType: "Travel Agency",
    yearOfEstablishment: 1700,
    description: "Desc",
    primaryContactName: "Test",
    primaryContactRole: "Owner",
    primaryContactEmail: "not-an-email",
    primaryContactPhone: "123",
  });
  assert.equal(result.success, false);
});

test("complianceDocuments seeds mandatory docs", async () => {
  const prisma = createPrismaMock();
  const service = new OrganizationSettingsService(prisma as any, {} as any);

  const docs = await service.getComplianceDocuments({ sub: "kc-1" } as any);
  const types = docs.map((doc) => doc.type);
  assert.ok(types.includes("Business Registration Certificate"));
  assert.ok(types.includes("Trade License"));
  assert.ok(types.includes("GST/VAT/Tax Certificate"));
  assert.ok(types.includes("PAN/EIN/Tax ID"));
});
