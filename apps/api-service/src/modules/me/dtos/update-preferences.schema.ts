import { z } from "zod";

export const updatePreferencesSchema = z.object({
  theme: z.enum(["system", "light", "dark"]).optional(),
  language: z.string().min(2).max(16).optional(),
  region: z.string().min(2).max(16).optional(),
  timezone: z.string().min(1).max(64).optional(),
  density: z.enum(["comfortable", "compact"]).optional(),
});

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
