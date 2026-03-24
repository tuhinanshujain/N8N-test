import { z } from "zod";

export const step2Schema = z
  .object({
    primaryContactName: z.string().optional(),
    primaryContactEmail: z.string().email(),
    primaryContactPhone: z.string().min(1),
    supportEmail: z.string().email().optional(),
    brandColor: z.string().optional(),
    brandLogoUrl: z.union([z.string().url(), z.literal("")]).optional(),
    invoicePrefix: z.string().optional(),
  })
  .strict();

export type Step2Input = z.infer<typeof step2Schema>;
