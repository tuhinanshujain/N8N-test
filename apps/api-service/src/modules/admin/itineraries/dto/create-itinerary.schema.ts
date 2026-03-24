import { z } from 'zod';

const optionalDateString = z.string().trim().min(1).optional();

const itineraryDaySchema = z.object({
  id: z.string().trim().optional(),
  dayNumber: z.number().int().min(1),
  date: optionalDateString,
  title: z.string().trim().optional(),
  description: z.string().trim().optional(),
  activities: z.any().optional(),
});

const itinerarySummarySchema = z.object({
  destinationOverview: z.string().trim().optional(),
  sightseeingList: z.string().trim().optional(),
  flightDetails: z.string().trim().optional(),
  hotelOptions: z.string().trim().optional(),
  transferOptions: z.string().trim().optional(),
  inclusions: z.string().trim().optional(),
  exclusions: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  baseCost: z.number().min(0).optional(),
  taxes: z.number().min(0).optional(),
  serviceFees: z.number().min(0).optional(),
  markup: z.number().min(0).optional(),
  currency: z.string().trim().optional(),
});

export const createItinerarySchema = z.object({
  title: z.string().trim().min(1, 'title is required'),
  destination: z.string().trim().optional(),
  startDate: optionalDateString,
  endDate: optionalDateString,
  numberOfPax: z.number().int().min(1).optional(),
  customerName: z.string().trim().optional(),
  customerEmail: z.string().trim().email().optional(),
  customerPhone: z.string().trim().optional(),
  status: z.string().trim().optional(),
  totalCost: z.number().min(0).optional(),
  currency: z.string().trim().optional(),
  summary: itinerarySummarySchema.optional(),
  days: z.array(itineraryDaySchema).optional(),
}).passthrough();

export type CreateItineraryInput = z.infer<typeof createItinerarySchema>;