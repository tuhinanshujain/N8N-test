import { z } from "zod";

const requiredString = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);
const separator = z.string().trim().max(1).optional();

export const localeSettingsSchema = z
  .object({
    registeredAddress: requiredString,
    operatingAddress: optionalString,
    city: requiredString,
    state: requiredString,
    country: requiredString,
    postalCode: requiredString,
    timezone: requiredString,
    currency: requiredString,
    language: optionalString,
    dateFormat: optionalString,
    timeFormat: optionalString,
    weekStartsOn: optionalString,
    numberFormat: optionalString,
    decimalSeparator: separator,
    thousandSeparator: separator,
  })
  .strict();

export type LocaleSettingsInput = z.infer<typeof localeSettingsSchema>;
