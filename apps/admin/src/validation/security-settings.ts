import { z } from "zod";

export const authSettingsSchema = z.object({
  passwordExpiryEnabled: z.boolean(),
  passwordExpiryDays: z.number().int().min(1).max(365),
  passwordHistoryEnabled: z.boolean(),
  passwordHistoryCount: z.number().int().min(1).max(20),
  loginNotificationsEnabled: z.boolean(),
  sessionTimeoutMinutes: z.number().int().min(5).max(1440),
});

export const accessControlSchema = z.object({
  roles: z.array(z.object({ name: z.string().min(1), description: z.string().optional() })).optional(),
  permissions: z
    .array(
      z.object({
        key: z.string().min(1),
        name: z.string().min(1),
        module: z.string().optional(),
        description: z.string().optional(),
      })
    )
    .optional(),
  rolePermissions: z
    .array(z.object({ roleName: z.string().min(1), permissionKey: z.string().min(1) }))
    .optional(),
  userRoles: z.array(z.object({ userId: z.string().min(1), roleName: z.string().min(1) })).optional(),
});

export const sessionPolicySchema = z.object({
  sessionTimeoutMinutes: z.number().int().min(5).max(1440),
});

export const loginNotificationsSchema = z.object({
  enabled: z.boolean(),
});

export type AuthSettingsForm = z.infer<typeof authSettingsSchema>;
export type AccessControlForm = z.infer<typeof accessControlSchema>;
export type SessionPolicyForm = z.infer<typeof sessionPolicySchema>;
export type LoginNotificationsForm = z.infer<typeof loginNotificationsSchema>;
