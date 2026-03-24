import { z } from "zod";

export const resendVerificationSchema = z
  .object({
    email: z.string().email(),
  })
  .strict();

export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
