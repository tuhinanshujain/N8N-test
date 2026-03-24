import { z } from "zod";

export const sessionPolicySchema = z
  .object({
    sessionTimeoutMinutes: z.number().int().min(5).max(1440),
    syncToKeycloak: z.boolean().optional(),
  })
  .strict();

export type SessionPolicyInput = z.infer<typeof sessionPolicySchema>;
