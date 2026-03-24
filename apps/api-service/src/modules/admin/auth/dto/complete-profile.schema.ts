import { z } from "zod";

export const completeProfileSchema = z
  .object({
    agencyName: z.string().min(2),
    agencyEmail: z.string().email(),
    agencyPhone: z.string().min(8),
    displayName: z.string().min(2),
  })
  .strict();

export type CompleteProfileInput = z.infer<typeof completeProfileSchema>;
