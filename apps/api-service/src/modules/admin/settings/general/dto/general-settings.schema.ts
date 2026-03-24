import { z } from "zod";

const optionalString = z.preprocess((value) => (value === null ? undefined : value), z.string().min(1).optional());
const optionalBoolean = z.preprocess((value) => (value === null ? undefined : value), z.boolean().optional());
const optionalNumber = z.preprocess((value) => (value === null ? undefined : value), z.number().int().optional());

export const DEFAULT_GENERAL_SETTINGS = {
  defaultDashboardView: "overview",
  itemsPerPage: 25,
  autoSaveForms: true,
  showTooltips: true,
  analyticsTracking: false,
  errorReporting: true,
  rememberLogin: true,
  enableAnimations: true,
  preloadData: true,
};

export type GeneralSettings = typeof DEFAULT_GENERAL_SETTINGS;

export const generalSettingsInputSchema = z
  .object({
    defaultDashboardView: optionalString,
    itemsPerPage: optionalNumber,
    autoSaveForms: optionalBoolean,
    showTooltips: optionalBoolean,
    analyticsTracking: optionalBoolean,
    errorReporting: optionalBoolean,
    rememberLogin: optionalBoolean,
    enableAnimations: optionalBoolean,
    preloadData: optionalBoolean,
  })
  .strict();

export type GeneralSettingsInput = z.infer<typeof generalSettingsInputSchema>;

const clampItemsPerPage = (value: number) => Math.min(200, Math.max(5, value));

const withDefinedValues = <T extends Record<string, unknown>>(values: T) =>
  Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null && value !== undefined)) as Partial<T>;

export const normalizeGeneralSettings = (
  base: Partial<GeneralSettings>,
  overrides?: Partial<GeneralSettings>
): GeneralSettings => {
  const merged = {
    ...DEFAULT_GENERAL_SETTINGS,
    ...withDefinedValues(base),
    ...withDefinedValues(overrides ?? {}),
  } as GeneralSettings;

  return {
    ...merged,
    defaultDashboardView: merged.defaultDashboardView || DEFAULT_GENERAL_SETTINGS.defaultDashboardView,
    itemsPerPage: clampItemsPerPage(merged.itemsPerPage ?? DEFAULT_GENERAL_SETTINGS.itemsPerPage),
  };
};
