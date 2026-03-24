import assert from "node:assert/strict";
import test from "node:test";
import { GeneralSettingsService } from "./general.service";
import { DEFAULT_GENERAL_SETTINGS } from "./dto/general-settings.schema";

type AgencyGeneralSettingsRecord = {
  id: string;
  agencyId: string;
  defaultDashboardView?: string | null;
  itemsPerPage?: number | null;
  autoSaveForms?: boolean | null;
  showTooltips?: boolean | null;
  analyticsTracking?: boolean | null;
  errorReporting?: boolean | null;
  rememberLogin?: boolean | null;
  enableAnimations?: boolean | null;
  preloadData?: boolean | null;
};

const createPrismaMock = () => {
  let record: AgencyGeneralSettingsRecord | null = null;

  const agencyGeneralSettings = {
    findUnique: async ({ where: { agencyId } }: { where: { agencyId: string } }) =>
      record && record.agencyId === agencyId ? record : null,
    upsert: async ({
      where: { agencyId },
      update,
      create,
    }: {
      where: { agencyId: string };
      update: Partial<AgencyGeneralSettingsRecord>;
      create: AgencyGeneralSettingsRecord;
    }) => {
      record = {
        id: record?.id ?? "general_1",
        agencyId,
        ...create,
        ...update,
      };
      return record;
    },
    deleteMany: async ({ where: { agencyId } }: { where: { agencyId: string } }) => {
      const shouldDelete = record?.agencyId === agencyId;
      if (shouldDelete) {
        record = null;
      }
      return { count: shouldDelete ? 1 : 0 };
    },
  };

  const prisma = {
    agencyGeneralSettings,
    $transaction: async <T>(fn: (tx: { agencyGeneralSettings: typeof agencyGeneralSettings }) => Promise<T>) =>
      fn({ agencyGeneralSettings }),
  };

  return prisma;
};

test("getGeneralSettings returns defaults when no record exists", async () => {
  const prisma = createPrismaMock();
  const service = new GeneralSettingsService(prisma as any);

  const settings = await service.getGeneralSettings("agency-1");
  assert.deepStrictEqual(settings, DEFAULT_GENERAL_SETTINGS);
});

test("updateGeneralSettings clamps itemsPerPage and persists normalized values", async () => {
  const prisma = createPrismaMock();
  const service = new GeneralSettingsService(prisma as any);

  const settings = await service.updateGeneralSettings("agency-1", {
    itemsPerPage: 500,
    analyticsTracking: true,
  });

  assert.equal(settings.itemsPerPage, 200);
  assert.equal(settings.analyticsTracking, true);
  assert.equal(settings.errorReporting, DEFAULT_GENERAL_SETTINGS.errorReporting);
});

test("resetGeneralSettings returns defaults and removes record", async () => {
  const prisma = createPrismaMock();
  const service = new GeneralSettingsService(prisma as any);

  await service.updateGeneralSettings("agency-1", { showTooltips: false });
  const reset = await service.resetGeneralSettings("agency-1");
  assert.deepStrictEqual(reset, DEFAULT_GENERAL_SETTINGS);

  const afterReset = await service.getGeneralSettings("agency-1");
  assert.deepStrictEqual(afterReset, DEFAULT_GENERAL_SETTINGS);
});
