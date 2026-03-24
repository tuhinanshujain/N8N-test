import { z } from "zod";

export const step1Schema = z.object({
  agencyName: z.string().min(1, "Agency name is required"),
  domain: z.string().min(1, "Domain is required"),
  registrationNumber: z.string().optional(),
  tagline: z.string().optional(),
  servicesOffered: z.array(z.string()).optional(),
  regionsServed: z.array(z.string()).optional(),
  regionsAll: z.boolean().optional(),
  languagesSupported: z.array(z.string()).optional(),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  timezone: z.string().min(1, "Timezone is required"),
  currency: z.string().min(1, "Currency is required"),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  pincode: z.string().optional(),
  logoUrl: z.union([z.string().url("Logo URL must be valid"), z.literal("")]).optional(),
});

export const step2Schema = z.object({
  primaryContactName: z.string().optional(),
  primaryContactEmail: z.string().email("Enter a valid email"),
  primaryContactPhone: z.string().min(1, "Phone is required"),
  supportEmail: z.string().email("Enter a valid email").optional(),
  brandColor: z.string().optional(),
  brandLogoUrl: z.union([z.string().url("Brand logo URL must be valid"), z.literal("")]).optional(),
  invoicePrefix: z.string().optional(),
});

export const step3Schema = z.object({
  defaultMarkupType: z.enum(["percent", "fixed"]),
  defaultMarkupValue: z.number(),
  quotationValidityDays: z.number(),
  enableWhatsAppLeadCapture: z.boolean(),
  enableEmailNotifications: z.boolean(),
});

export const step4Schema = z.object({
  whatsappProvider: z.enum(["meta", "gupshup", "twilio", "none"]),
  whatsappPhoneNumberId: z.string().optional(),
  whatsappAccessToken: z.string().optional(),
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
  smtpUser: z.string().optional(),
  smtpPassword: z.string().optional(),
  paymentProvider: z.enum(["razorpay", "stripe", "none"]),
  paymentKeyId: z.string().optional(),
  paymentKeySecret: z.string().optional(),
});

export type Step1Values = z.infer<typeof step1Schema>;
export type Step2Values = z.infer<typeof step2Schema>;
export type Step3Values = z.infer<typeof step3Schema>;
export type Step4Values = z.infer<typeof step4Schema>;
