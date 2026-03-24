import { z } from "zod";

export const updateUserSchema = z
  .object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().min(1).optional(),
    addressLine1: z.string().min(1).optional(),
    addressLine2: z.string().min(1).optional(),
    gender: z.string().min(1).optional(),
    branchIds: z.array(z.string().cuid()).optional(),
    status: z.enum(["ACTIVE", "INVITED", "DISABLED"]).optional(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
