import { z } from "zod";

const requiredString = z.string().trim().min(1);
const optionalString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);

const optionalDateString = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z
    .string()
    .min(1)
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date")
    .optional()
);

export const complianceDocumentSchema = z
  .object({
    category: z.enum(["MANDATORY", "OPTIONAL"]),
    type: requiredString,
    documentNumber: optionalString,
    issuingAuthority: optionalString,
    issueDate: optionalDateString,
    expiryDate: optionalDateString,
    objectKey: optionalString,
    status: z.enum(["PENDING", "VERIFIED", "REJECTED"]).optional(),
    rejectionReason: optionalString,
  })
  .strict();

export const optionalComplianceDocumentSchema = z
  .object({
    type: requiredString,
    documentNumber: optionalString,
    issuingAuthority: optionalString,
    issueDate: optionalDateString,
    expiryDate: optionalDateString,
    objectKey: optionalString,
    status: z.enum(["PENDING", "VERIFIED", "REJECTED"]).optional(),
    rejectionReason: optionalString,
  })
  .strict();

export type ComplianceDocumentInput = z.infer<typeof complianceDocumentSchema>;
export type OptionalComplianceDocumentInput = z.infer<typeof optionalComplianceDocumentSchema>;
