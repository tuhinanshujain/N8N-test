import { z } from "zod";

export const updateEnquiryStatusSchema = z.object({
  status: z.string().trim().min(1, "status is required"),
  note: z.string().trim().optional(),
});

export type UpdateEnquiryStatusInput = z.infer<typeof updateEnquiryStatusSchema>;

export const updateEnquiryTravelSchema = z.object({
  travelType: z.string().trim().optional(),
  tripType: z.string().trim().optional(),
  destination: z.string().trim().optional(),
  travelDateStart: z.string().trim().optional(),
  travelDateEnd: z.string().trim().optional(),
  flexibleDates: z.boolean().optional(),
  nights: z.coerce.number().int().min(0).optional(),
  days: z.coerce.number().int().min(0).optional(),
  adultCount: z.coerce.number().int().min(0).optional(),
  childCount: z.coerce.number().int().min(0).optional(),
  infantCount: z.coerce.number().int().min(0).optional(),
  budget: z.coerce.number().optional(),
  budgetCurrency: z.string().trim().optional(),
});

export type UpdateEnquiryTravelInput = z.infer<typeof updateEnquiryTravelSchema>;
