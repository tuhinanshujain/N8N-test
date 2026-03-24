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
const optionalUrl = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().url().optional()
);
const optionalNumber = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.number().int().optional()
);
const stringArray = z.array(z.string().trim().min(1)).optional().default([]);

export const businessInformationSchema = z
  .object({
    officialEmail: z.string().trim().email(),
    supportEmail: optionalEmail,
    phoneNumber: requiredString,
    whatsappNumber: optionalString,
    websiteUrl: optionalUrl,
    businessModels: stringArray,
    servicesOffered: stringArray,
    revenueRange: optionalString,
    teamSize: optionalNumber,
    operatingCountries: stringArray,
  })
  .strict();

export type BusinessInformationInput = z.infer<typeof businessInformationSchema>;
