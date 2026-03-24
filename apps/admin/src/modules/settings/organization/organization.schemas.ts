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
const optionalUrl = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.string().trim().url().optional()
);
const optionalNumber = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  z.number().int().optional()
);
const stringArray = z.array(z.string().trim().min(1)).optional().default([]);
const currentYear = new Date().getFullYear();

export const organizationProfileSchema = z
  .object({
    agencyName: requiredString,
    legalBusinessName: requiredString,
    tradeName: optionalString,
    organizationType: requiredString,
    yearOfEstablishment: z.number().int().min(1800).max(currentYear),
    description: requiredString,
    primaryContactName: requiredString,
    primaryContactRole: requiredString,
    primaryContactEmail: z.string().trim().email(),
    primaryContactPhone: requiredString,
  })
  .strict();

export const businessInformationSchema = z
  .object({
    officialEmail: z.string().trim().email(),
    supportEmail: optionalEmail,
    phoneNumber: requiredString,
    whatsappNumber: optionalString,
    websiteUrl: optionalUrl,
    businessModels: stringArray,
    servicesOffered: stringArray,
    revenueRange: optionalString,
    teamSize: optionalNumber,
    operatingCountries: stringArray,
  })
  .strict();

export const localeSettingsSchema = z
  .object({
    registeredAddress: requiredString,
    operatingAddress: optionalString,
    city: requiredString,
    state: requiredString,
    country: requiredString,
    postalCode: requiredString,
    timezone: requiredString,
    currency: requiredString,
    language: optionalString,
    dateFormat: optionalString,
    timeFormat: optionalString,
    weekStartsOn: optionalString,
    numberFormat: optionalString,
    decimalSeparator: z.string().trim().max(1).optional(),
    thousandSeparator: z.string().trim().max(1).optional(),
  })
  .strict();

export const brandingSettingsSchema = z
  .object({
    brandDisplayName: optionalString,
    primaryDomain: optionalString,
    primaryLogoObjectKey: optionalString,
    invoiceLogoObjectKey: optionalString,
    emailFooterLogoObjectKey: optionalString,
    organizationSummary: optionalString,
  })
  .strict();

export const bankingSettingsSchema = z
  .object({
    accountHolderName: requiredString,
    bankName: requiredString,
    accountNumberMasked: requiredString,
    swiftCode: requiredString,
    ifsc: requiredString,
    bankCountry: requiredString,
    cancelledChequeObjectKey: optionalString,
    settlementCurrency: optionalString,
    payoutSchedule: optionalString,
    settlementContactEmail: optionalEmail,
  })
  .strict();

export const complianceDocumentSchema = z
  .object({
    category: z.enum(["MANDATORY", "OPTIONAL"]),
    type: requiredString,
    documentNumber: optionalString,
    issuingAuthority: optionalString,
    issueDate: z.preprocess(
      (value) => (value === null || value === "" ? undefined : value),
      z.string().min(1).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").optional()
    ),
    expiryDate: z.preprocess(
      (value) => (value === null || value === "" ? undefined : value),
      z.string().min(1).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").optional()
    ),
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
    issueDate: z.preprocess(
      (value) => (value === null || value === "" ? undefined : value),
      z.string().min(1).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").optional()
    ),
    expiryDate: z.preprocess(
      (value) => (value === null || value === "" ? undefined : value),
      z.string().min(1).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date").optional()
    ),
    objectKey: optionalString,
    status: z.enum(["PENDING", "VERIFIED", "REJECTED"]).optional(),
    rejectionReason: optionalString,
  })
  .strict();

export const branchSchema = z
  .object({
    name: requiredString,
    code: requiredString,
    responsiblePerson: optionalString,
    email: optionalEmail,
    phone: optionalString,
    location: optionalString,
  })
  .strict();
