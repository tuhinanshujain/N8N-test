import { z } from "zod";

export const setUserRolesSchema = z
  .object({
    roleIds: z.array(z.string().min(1)),
  })
  .strict();

export type SetUserRolesInput = z.infer<typeof setUserRolesSchema>;
