import { z } from "zod";

export const authSettingsSchema = z
  .object({
    passwordExpiryEnabled: z.boolean(),
    passwordExpiryDays: z.number().int().min(1).max(365),
    passwordHistoryEnabled: z.boolean(),
    passwordHistoryCount: z.number().int().min(1).max(20),
    loginNotificationsEnabled: z.boolean(),
    sessionTimeoutMinutes: z.number().int().min(5).max(1440),
  })
  .strict();

export type AuthSettingsInput = z.infer<typeof authSettingsSchema>;
