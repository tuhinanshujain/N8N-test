import { z } from "zod";

export const loginSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(1),
    totp: z.string().min(4).max(12).optional(),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
