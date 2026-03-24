import { z } from "zod";

export const setRolePermissionsSchema = z
  .object({
    permissionKeys: z.array(z.string().min(1)),
  })
  .strict();

export type SetRolePermissionsInput = z.infer<typeof setRolePermissionsSchema>;
