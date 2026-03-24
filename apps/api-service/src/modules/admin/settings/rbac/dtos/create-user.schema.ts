import { z } from "zod";

export const createUserSchema = z
  .object({
    email: z.string().email(),
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().min(1).optional(),
    addressLine1: z.string().min(1).optional(),
    addressLine2: z.string().min(1).optional(),
    gender: z.string().min(1).optional(),
    branchIds: z.array(z.string().cuid()).optional().default([]),
    roleIds: z.array(z.string().min(1)).optional(),
  })
  .strict();

export type CreateUserInput = z.infer<typeof createUserSchema>;
