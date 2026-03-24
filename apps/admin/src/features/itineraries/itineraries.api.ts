import { adminApi } from '../../api/adminApi';
import { Itinerary } from '../../types';

export interface ApiItineraryListItem {
  id: string;
  name: string;
  title: string;
  destination?: string;
  destinations?: string[];
  dayCount?: number;
  days?: number;
  nights?: number;
  status?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ItineraryListResponse {
  items: ApiItineraryListItem[];
  total: number;
  meta: { page: number; limit: number; totalPages: number };
}

export type ItineraryDayInput = {
  id?: string;
  dayNumber: number;
  date?: string;
  title?: string;
  description?: string;
  activities?: unknown;
};

export type ItinerarySummaryInput = {
  destinationOverview?: string;
  sightseeingList?: string;
  flightDetails?: string;
  hotelOptions?: string;
  transferOptions?: string;
  inclusions?: string;
  exclusions?: string;
  notes?: string;
  baseCost?: number;
  taxes?: number;
  serviceFees?: number;
  markup?: number;
  currency?: string;
};

export type ItineraryInput = {
  title: string;
  destination?: string;
  startDate?: string;
  endDate?: string;
  numberOfPax?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  status?: string;
  totalCost?: number;
  currency?: string;
  summary?: ItinerarySummaryInput;
  days?: ItineraryDayInput[];
};

export type ItineraryListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
};

export async function createItinerary(data: ItineraryInput) {
  return adminApi.restPost<any>('/itineraries', data);
}

export async function updateItinerary(itineraryId: string, data: ItineraryInput) {
  return adminApi.restPatch<any>(`/itineraries/${encodeURIComponent(itineraryId)}`, data);
}

export async function deleteItinerary(itineraryId: string) {
  return adminApi.restDelete<any>(`/itineraries/${encodeURIComponent(itineraryId)}`);
}

export async function listItineraries(params: ItineraryListParams = { page: 1, limit: 100 }) {
  const { page = 1, limit = 100, search, status } = params;
  const response = await adminApi.restGet<ItineraryListResponse>('/itineraries', {
    page,
    limit,
    search,
    status,
  });
  return response;
}

export async function getItineraryById(itineraryId: string) {
  return adminApi.restGet<any>(`/itineraries/${encodeURIComponent(itineraryId)}`);
}

export type ItineraryMasterCategory = {
  id: string;
  key: string;
  label: string;
  description?: string;
};

export type ItineraryMasterItem = {
  id: string;
  categoryId: string;
  name: string;
  type: string;
  destination?: string;
  description?: string;
  basePrice?: number;
  currency?: string;
  metadata?: any;
  media?: Array<{ id: string; url: string; objectKey: string; fileName?: string; contentType?: string }>;
};

export async function listItineraryMasterCategories() {
  return adminApi.restGet<ItineraryMasterCategory[]>('/itineraries/masters/categories');
}

export async function createItineraryMasterCategory(data: { key: string; label: string; description?: string }) {
  return adminApi.restPost<ItineraryMasterCategory>('/itineraries/masters/categories', data);
}

export async function listItineraryMasterItems(params?: { categoryKey?: string; type?: string }) {
  const query = new URLSearchParams();
  if (params?.categoryKey) query.set('categoryKey', params.categoryKey);
  if (params?.type) query.set('type', params.type);
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return adminApi.restGet<ItineraryMasterItem[]>(`/itineraries/masters/items${suffix}`);
}

export async function createItineraryMasterItem(data: { categoryKey: string; name: string; type: string; destination?: string; description?: string; basePrice?: number; currency?: string; metadata?: any }) {
  return adminApi.restPost<ItineraryMasterItem>('/itineraries/masters/items', data);
}

export async function listItineraryMasterItemMedia(itemId: string) {
  return adminApi.restGet<Array<{ id: string; objectKey: string; url: string; fileName?: string; contentType?: string }>>(
    `/itineraries/masters/items/${encodeURIComponent(itemId)}/media`
  );
}

export async function addItineraryMasterItemMedia(itemId: string, data: { objectKey: string; url: string; fileName?: string; contentType?: string }) {
  return adminApi.restPost<ItineraryMasterItem>(`/itineraries/masters/items/${encodeURIComponent(itemId)}/media`, data);
}

export async function uploadItineraryMasterItemMedia(itemId: string, file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return adminApi.restPost<any>(`/itineraries/masters/items/${encodeURIComponent(itemId)}/media/upload`, formData);
}

export type AiSuggestion = {
  type: 'Activity' | 'Dining';
  title: string;
  description: string;
  time_string: string;
};

/**
 * TEMPORARY: Generate AI-powered service suggestions
 * TODO: Replace with custom AI agent API call
 *
 * Currently calls backend endpoint that uses Google Gemini API
 * @param data - User input and context for AI suggestions
 * @returns Array of AI-generated service suggestions
 */
export async function generateAiSuggestions(data: { userInput: string; dayNumber: number; itineraryContext?: string }) {
  return adminApi.restPost<AiSuggestion[]>('/itineraries/ai-suggestions', data);
}

