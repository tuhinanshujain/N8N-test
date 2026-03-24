import { z } from "zod";

export const accessControlSchema = z
  .object({
    roles: z
      .array(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
        })
      )
      .optional(),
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
      .array(
        z.object({
          roleName: z.string().min(1),
          permissionKey: z.string().min(1),
        })
      )
      .optional(),
    userRoles: z
      .array(
        z.object({
          userId: z.string().min(1),
          roleName: z.string().min(1),
        })
      )
      .optional(),
  })
  .strict();

export type AccessControlInput = z.infer<typeof accessControlSchema>;
