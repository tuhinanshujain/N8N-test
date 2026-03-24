import { z } from "zod";

const requiredString = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);
const optionalEmail = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().email().optional()
);

export const bankingSettingsSchema = z
  .object({
    accountHolderName: requiredString,
    bankName: requiredString,
    accountNumberMasked: requiredString,
    swiftCode: requiredString,
    ifsc: requiredString,
    bankCountry: requiredString,
    cancelledChequeObjectKey: optionalString,
    settlementCurrency: optionalString,
    payoutSchedule: optionalString,
    settlementContactEmail: optionalEmail,
  })
  .strict();

export type BankingSettingsInput = z.infer<typeof bankingSettingsSchema>;
