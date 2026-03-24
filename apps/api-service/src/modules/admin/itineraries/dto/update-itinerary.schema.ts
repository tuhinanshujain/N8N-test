import { createItinerarySchema } from './create-itinerary.schema';
import { z } from 'zod';

export const updateItinerarySchema = createItinerarySchema.partial();

export type UpdateItineraryInput = z.infer<typeof updateItinerarySchema>;