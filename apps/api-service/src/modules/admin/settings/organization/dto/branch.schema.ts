import { z } from "zod";

const requiredString = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);
const optionalEmail = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().email().optional()
);

export const createBranchSchema = z
  .object({
    name: requiredString,
    code: requiredString,
    responsiblePerson: optionalString,
    email: optionalEmail,
    phone: optionalString,
    location: optionalString,
  })
  .strict();

export const updateBranchSchema = z
  .object({
    name: optionalString,
    code: optionalString,
    responsiblePerson: optionalString,
    email: optionalEmail,
    phone: optionalString,
    location: optionalString,
    isActive: z.boolean().optional(),
  })
  .strict();

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
