import { z } from "zod";

export const step1Schema = z
  .object({
    agencyName: z.string().min(1),
    domain: z.string().min(1),
    registrationNumber: z.string().optional(),
    tagline: z.string().optional(),
    servicesOffered: z.array(z.string()).optional(),
    regionsServed: z.array(z.string()).optional(),
    regionsAll: z.boolean().optional(),
    languagesSupported: z.array(z.string()).optional(),
    timezone: z.string().min(1),
    currency: z.string().min(1),
    country: z.string().min(1),
    state: z.string().min(1),
    city: z.string().min(1),
    addressLine1: z.string().optional(),
    addressLine2: z.string().optional(),
    pincode: z.string().optional(),
    logoUrl: z.union([z.string().url(), z.literal("")]).optional(),
  })
  .strict();

export type Step1Input = z.infer<typeof step1Schema>;
