import { z } from "zod";

export const updateRoleSchema = z
  .object({
    name: z.string().min(1).optional(),
    description: z.string().optional(),
  })
  .strict();

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
