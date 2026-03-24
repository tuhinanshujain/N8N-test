import { z } from "zod";

const toBoolean = (value: unknown) => {
  if (typeof value === "boolean") {
    return value;
  }
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") {
      return true;
    }
    if (value.toLowerCase() === "false") {
      return false;
    }
  }
  return value;
};

const optionalDateString = z
  .string()
  .trim()
  .min(1)
  .optional();

export const createEnquirySchema = z
  .object({
    customerName: z.string().trim().min(1, "customerName is required"),
    customerPhone: z.string().trim().optional(),
    customerEmail: z.string().trim().email().optional(),
    alternatePhone: z.string().trim().optional(),
    customerAddress: z.string().trim().optional(),
    companyName: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    specialRequests: z.string().trim().optional(),
    title: z.string().trim().optional(),
    destination: z.string().trim().optional(),
    travelDateStart: optionalDateString,
    travelDateEnd: optionalDateString,
    flexibleDates: z.preprocess(toBoolean, z.boolean()).optional(),
    nights: z.number().int().min(0).optional(),
    days: z.number().int().min(0).optional(),
    adultCount: z.number().int().min(0).optional(),
    childCount: z.number().int().min(0).optional(),
    infantCount: z.number().int().min(0).optional(),
    budget: z.number().optional(),
    budgetCurrency: z.string().trim().optional(),
    tripType: z.string().trim().optional(),
    travelType: z.string().trim().optional(),
    leadSource: z.string().trim().optional(),
    priority: z.string().trim().optional(),
    tags: z.array(z.string().trim()).optional(),
    followUpDate: optionalDateString,
    assignedUserId: z.string().trim().optional(),
    assignedUserIds: z.array(z.string().trim()).optional(),
    agencyId: z.string().trim().optional(),
    branchId: z.string().trim().optional(),
    status: z.string().trim().optional(),
  })
  .passthrough();

export type CreateEnquiryInput = z.infer<typeof createEnquirySchema>;
