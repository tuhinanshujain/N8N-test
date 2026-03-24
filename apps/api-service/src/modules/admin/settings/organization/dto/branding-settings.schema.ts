import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);

export const brandingSettingsSchema = z
  .object({
    brandDisplayName: optionalString,
    primaryDomain: optionalString,
    primaryLogoObjectKey: optionalString,
    invoiceLogoObjectKey: optionalString,
    emailFooterLogoObjectKey: optionalString,
    organizationSummary: optionalString,
  })
  .strict();

export type BrandingSettingsInput = z.infer<typeof brandingSettingsSchema>;
