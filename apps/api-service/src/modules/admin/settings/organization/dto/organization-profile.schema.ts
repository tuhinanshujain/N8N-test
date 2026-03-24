import { z } from "zod";

const requiredString = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);
const currentYear = new Date().getFullYear();

export const organizationProfileSchema = z
  .object({
    agencyName: requiredString,
    legalBusinessName: requiredString,
    tradeName: optionalString,
    organizationType: requiredString,
    yearOfEstablishment: z.number().int().min(1800).max(currentYear),
    description: requiredString,
    primaryContactName: requiredString,
    primaryContactRole: requiredString,
    primaryContactEmail: z.string().trim().email(),
    primaryContactPhone: requiredString,
  })
  .strict();

export type OrganizationProfileInput = z.infer<typeof organizationProfileSchema>;
