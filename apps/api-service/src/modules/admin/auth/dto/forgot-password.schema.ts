import { z } from "zod";

export const forgotPasswordSchema = z
  .object({
    email: z.string().email(),
  })
  .strict();

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
