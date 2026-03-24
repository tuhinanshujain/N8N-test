import { z } from "zod";

export const step3Schema = z
  .object({
    defaultMarkupType: z.enum(["percent", "fixed"]),
    defaultMarkupValue: z.number(),
    quotationValidityDays: z.number(),
    enableWhatsAppLeadCapture: z.boolean(),
    enableEmailNotifications: z.boolean(),
  })
  .strict();

export type Step3Input = z.infer<typeof step3Schema>;
