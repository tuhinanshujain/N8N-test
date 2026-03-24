import { z } from "zod";

export const createRoleSchema = z
  .object({
    name: z.string().min(1),
    description: z.string().optional(),
    permissionKeys: z.array(z.string().min(1)).optional(),
  })
  .strict();

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
