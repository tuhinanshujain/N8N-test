import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    agencyName: z.string().min(2),
    domain: z.string().min(2),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
