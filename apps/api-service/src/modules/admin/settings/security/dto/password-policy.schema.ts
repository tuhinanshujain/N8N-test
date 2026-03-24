import { z } from "zod";

export const passwordPolicyUpdateSchema = z
  .object({
    passwordExpiryEnabled: z.boolean().optional(),
    passwordExpiryDays: z.number().int().min(1).max(365).optional(),
    passwordHistoryEnabled: z.boolean().optional(),
    passwordHistoryCount: z.number().int().min(1).max(20).optional(),
    minLength: z.number().int().min(6).max(128).optional(),
    requireUppercase: z.boolean().optional(),
    requireLowercase: z.boolean().optional(),
    requireDigits: z.boolean().optional(),
    requireSpecial: z.boolean().optional(),
  })
  .strict();

export type PasswordPolicyUpdateInput = z.infer<typeof passwordPolicyUpdateSchema>;
