export interface HotelSearchParams {
  destination: string;
  checkIn: string; // ISO date
  checkOut: string; // ISO date
  adults: number;
  children: number;
  rooms: number;
}

export interface ApiHotelResult {
  id: string;
  name: string;
  location: string;
  starRating?: number;
  thumbnailUrl?: string;
  description?: string;
  basePrice: number;
  currency: string;
  provider: string;
}

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  cabinClass?: string;
}

export interface ApiFlightResult {
  id: string;
  carrier: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  basePrice: number;
  currency: string;
  provider: string;
}

export interface ActivitySearchParams {
  destination: string;
  date?: string;
  category?: string;
  pax: number;
}

export interface ApiActivityResult {
  id: string;
  title: string;
  description?: string;
  location: string;
  duration?: string;
  category?: string;
  basePrice: number;
  currency: string;
  provider: string;
}

export interface ApiSearchResponse<T> {
  results: T[];
  page: number;
  totalPages: number;
  usedMock?: boolean;
}

const BASE_URL =
  import.meta.env.VITE_TRAVEL_API_BASE_URL ||
  (typeof process !== "undefined" ? (process as any).env?.NEXT_PUBLIC_TRAVEL_API_BASE_URL : "");
const API_KEY =
  import.meta.env.VITE_TRAVEL_API_KEY ||
  (typeof process !== "undefined" ? (process as any).env?.NEXT_PUBLIC_TRAVEL_API_KEY : "");
const TIMEOUT =
  Number(
    import.meta.env.VITE_TRAVEL_API_TIMEOUT ??
      (typeof process !== "undefined" ? (process as any).env?.NEXT_PUBLIC_TRAVEL_API_TIMEOUT : 15000)
  ) || 15000;

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (!BASE_URL) {
    throw new Error("API base URL not configured");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY || "",
      ...(options.headers || {})
    },
    signal: controller.signal
  });

  clearTimeout(timer);

  if (!res.ok) {
    throw new Error(`API Request failed: ${res.status} ${res.statusText}`);
  }

  return (await res.json()) as T;
}

const providerHotelToNormalized = (r: any): ApiHotelResult => ({
  id: r.id ?? `${r.code ?? "hotel"}-${r.name ?? "property"}`,
  name: r.name ?? "Hotel",
  location: r.location ?? r.city ?? "",
  starRating: r.starRating ?? r.stars,
  thumbnailUrl: r.thumbnailUrl ?? r.image,
  description: r.description ?? r.shortDescription ?? "",
  basePrice: Number(r.price ?? r.pricing?.base ?? 0),
  currency: r.currency ?? r.pricing?.currency ?? "INR",
  provider: r.provider ?? "api"
});

const providerFlightToNormalized = (r: any): ApiFlightResult => ({
  id: r.id ?? `${r.carrier ?? "FLT"}-${r.number ?? r.flightNumber ?? "000"}`,
  carrier: r.carrier ?? r.airline ?? "Carrier",
  flightNumber: r.flightNumber ?? r.number ?? "",
  origin: r.origin ?? r.from ?? "",
  destination: r.destination ?? r.to ?? "",
  departureTime: r.departureTime ?? r.departure ?? "",
  arrivalTime: r.arrivalTime ?? r.arrival ?? "",
  duration: r.duration ?? "",
  stops: r.stops ?? r.stopCount ?? 0,
  basePrice: Number(r.price ?? r.pricing?.base ?? 0),
  currency: r.currency ?? r.pricing?.currency ?? "INR",
  provider: r.provider ?? "api"
});

const providerActivityToNormalized = (r: any): ApiActivityResult => ({
  id: r.id ?? `${r.title ?? "activity"}-${r.location ?? "loc"}`,
  title: r.title ?? "Activity",
  description: r.description ?? r.shortDescription ?? "",
  location: r.location ?? "",
  duration: r.duration,
  category: r.category,
  basePrice: Number(r.price ?? r.pricing?.base ?? 0),
  currency: r.currency ?? r.pricing?.currency ?? "INR",
  provider: r.provider ?? "api"
});

const fakeHotelResults = (params: HotelSearchParams, page: number): ApiHotelResult[] => [
  {
    id: `hotel-${page}-1`,
    name: "Bali Beach Resort",
    location: params.destination,
    starRating: 4,
    thumbnailUrl: "",
    description: "A comfortable stay near the beach.",
    basePrice: 4500 + page * 100,
    currency: "INR",
    provider: "mock-provider"
  },
  {
    id: `hotel-${page}-2`,
    name: "Ubud Jungle Retreat",
    location: params.destination,
    starRating: 5,
    thumbnailUrl: "",
    description: "Luxury retreat in the heart of Ubud.",
    basePrice: 9500 + page * 120,
    currency: "INR",
    provider: "mock-provider"
  }
];

const fakeFlightResults = (params: FlightSearchParams, page: number): ApiFlightResult[] => [
  {
    id: `flight-${page}-1`,
    carrier: "Emirates",
    flightNumber: "EK501",
    origin: params.origin,
    destination: params.destination,
    departureTime: "2025-02-14T10:00:00Z",
    arrivalTime: "2025-02-14T14:30:00Z",
    duration: "4h 30m",
    stops: 0,
    basePrice: 22000 + page * 500,
    currency: "INR",
    provider: "mock-provider"
  }
];

const fakeActivityResults = (params: ActivitySearchParams, page: number): ApiActivityResult[] => [
  {
    id: `activity-${page}-1`,
    title: "Ubud Rice Terrace Tour",
    description: "Half-day sightseeing with guide",
    location: params.destination,
    duration: "4 hours",
    category: params.category || "Sightseeing",
    basePrice: 1800 + page * 50,
    currency: "INR",
    provider: "mock-provider"
  }
];

export const mockHotelResults: ApiHotelResult[] = fakeHotelResults(
  { destination: "Bali", checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1 },
  1
);
export const mockFlightResults: ApiFlightResult[] = fakeFlightResults(
  { origin: "BOM", destination: "DXB", departureDate: "", returnDate: "", adults: 2, children: 0 },
  1
);
export const mockActivityResults: ApiActivityResult[] = fakeActivityResults(
  { destination: "Bali", date: "", category: "Sightseeing", pax: 2 },
  1
);

export async function searchHotels(params: HotelSearchParams, page: number): Promise<ApiSearchResponse<ApiHotelResult>> {
  try {
    const data = await apiFetch<any>("/search/hotels", {
      method: "POST",
      body: JSON.stringify({ ...params, page })
    });
    const results: ApiHotelResult[] = Array.isArray(data?.results) ? data.results.map(providerHotelToNormalized) : [];
    if (results.length) {
      return { results, page, totalPages: data?.totalPages ?? 1 };
    }
    throw new Error("Empty results");
  } catch (err) {
    console.warn("Hotel API failed or not implemented yet → fallback to fake", err);
    const fake = fakeHotelResults(params, page);
    return { results: fake, page, totalPages: 3, usedMock: true };
  }
}

export async function searchFlights(params: FlightSearchParams, page: number): Promise<ApiSearchResponse<ApiFlightResult>> {
  try {
    const data = await apiFetch<any>("/search/flights", {
      method: "POST",
      body: JSON.stringify({ ...params, page })
    });
    const results: ApiFlightResult[] = Array.isArray(data?.results) ? data.results.map(providerFlightToNormalized) : [];
    if (results.length) {
      return { results, page, totalPages: data?.totalPages ?? 1 };
    }
    throw new Error("Empty results");
  } catch (err) {
    console.warn("Flight API failed or not implemented yet → fallback to fake", err);
    const fake = fakeFlightResults(params, page);
    return { results: fake, page, totalPages: 2, usedMock: true };
  }
}

export async function searchActivities(params: ActivitySearchParams, page: number): Promise<ApiSearchResponse<ApiActivityResult>> {
  try {
    const data = await apiFetch<any>("/search/activities", {
      method: "POST",
      body: JSON.stringify({ ...params, page })
    });
    const results: ApiActivityResult[] = Array.isArray(data?.results) ? data.results.map(providerActivityToNormalized) : [];
    if (results.length) {
      return { results, page, totalPages: data?.totalPages ?? 1 };
    }
    throw new Error("Empty results");
  } catch (err) {
    console.warn("Activity API failed or not implemented yet → fallback to fake", err);
    const fake = fakeActivityResults(params, page);
    return { results: fake, page, totalPages: 2, usedMock: true };
  }
}
