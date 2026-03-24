import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from '@tanstack/react-query';
import { Icons } from "../../Icons";
import { ActionMenu } from '@travnet/ui';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Toaster, toast } from "@travnet/ui";
import type { ServiceItem as BaseServiceItem, ServiceType as GlobalServiceType } from "../../../types";
import { generateAiSuggestions as generateAiSuggestionsApi, type AiSuggestion } from "../itineraries.api";
import { ItineraryCostSummary } from "./ItineraryCostSummary";
import { AIDayPlannerDrawer } from "../../AIDayPlannerDrawer";
import { ItineraryExportBuilder } from "../components/ItineraryExportBuilder";
import { adminApi } from "../../../api/adminApi";
import {
  searchHotels,
  searchFlights,
  searchActivities,
  ApiHotelResult,
  ApiFlightResult,
  ApiActivityResult,
  HotelSearchParams,
  FlightSearchParams,
  ActivitySearchParams,
  mockHotelResults,
  mockFlightResults,
  mockActivityResults,
  ApiSearchResponse
} from "../../travelApiClient";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent, useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, horizontalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getItineraryById, createItinerary, updateItinerary, listItineraryMasterItems } from "../itineraries.api";
type ItineraryStatus = 'Draft' | 'Published';

const ITINERARY_DB_NAME = 'travnet-admin';
const ITINERARY_DB_VERSION = 1;
const ITINERARY_STORE = 'itineraries';
const ITINERARY_CACHE_KEY = 'itinerary-list-cache';

let itineraryDbPromise: Promise<IDBDatabase> | null = null;

const getItineraryDb = () => {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!itineraryDbPromise) {
    itineraryDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(ITINERARY_DB_NAME, ITINERARY_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(ITINERARY_STORE)) {
          db.createObjectStore(ITINERARY_STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return itineraryDbPromise;
};

const loadItinerariesFromIndexedDb = async (): Promise<ItineraryRow[] | null> => {
  try {
    const db = await getItineraryDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ITINERARY_STORE, 'readonly');
      const store = tx.objectStore(ITINERARY_STORE);
      const request = store.get(ITINERARY_CACHE_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const rows = request.result;
        if (!Array.isArray(rows)) {
          resolve(null);
          return;
        }
        resolve(rows as ItineraryRow[]);
      };
    });
  } catch {
    return null;
  }
};

const saveItinerariesToIndexedDb = async (rows: ItineraryRow[]) => {
  try {
    const db = await getItineraryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ITINERARY_STORE, 'readwrite');
      const store = tx.objectStore(ITINERARY_STORE);
      const request = store.put(rows, ITINERARY_CACHE_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Ignore persistence failures and keep UI responsive.
  }
};

const loadItineraryById = async (id: string): Promise<ItineraryDetail | null> => {
  try {
    const raw = await getItineraryById(id);
    if (!raw) {
      return null;
    }

    const daySource: any[] = Array.isArray(raw.days)
      ? raw.days
      : Array.isArray(raw.ItineraryDay)
      ? raw.ItineraryDay
      : [];

    const mapped: ItineraryDetail = {
      id: raw.id,
      name: raw.title || raw.name || 'Untitled Itinerary',
      destinations: raw.destinations || (raw.destination ? [raw.destination] : []),
      status:
        raw.status === 'SENT' || raw.status === 'APPROVED'
          ? 'Published'
          : raw.status === 'REJECTED' || raw.status === 'EXPIRED'
          ? 'Published'
          : 'Draft',
      validUntil: raw.endDate ? new Date(raw.endDate).toISOString().slice(0, 10) : raw.validUntil || '',
      pax: {
        adults: raw.numberOfPax ?? raw.pax?.adults ?? 2,
        children: raw.pax?.children ?? 0,
      },
      summary: raw.summary || undefined,
      days: daySource.map((day: any) => ({
        id: day.id,
        dayNumber: day.dayNumber,
        date: day.date ? (typeof day.date === 'string' ? day.date : new Date(day.date).toISOString().slice(0, 10)) : `Day ${day.dayNumber}`,
        title: day.title || `Day ${day.dayNumber}`,
        notes: day.description || '',
        services: Array.isArray(day.activities) ? day.activities : [],
      })),
    };

    return mapped;
  } catch {
    return null;
  }
};

type Status = 'Draft' | 'Published' | 'Archived';

interface ItineraryRow {
  id: string;
  name: string;
  destinations: string[];
  days: number;
  nights: number;
  validUntil: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  status: Status;
}

interface ItinerarySummary {
  destinationNotes?: string;
  flights?: string;
  hotelOptions?: string;
  transfers?: string;
  sightseeing?: string;
  inclusions?: string;
  exclusions?: string;
  otherNotes?: string;
  costCurrency?: string;
  baseCost?: number;
  taxes?: number;
  serviceFees?: number;
  markup?: number;
}

interface CostBlock {
  base: number;
  taxPercent: number;
  markupPercent: number;
  sellingAdult: number;
  sellingChild: number;
  adults: number;
  children: number;
}

type ServiceType = GlobalServiceType;
type DrawerServiceType = ServiceType | '';

type MasterCategoryKey =
  | 'destinations'
  | 'airlines'
  | 'hotels'
  | 'roomTypes'
  | 'activities'
  | 'transferTypes'
  | 'mealPlans'
  | 'amenities'
  | 'supplierTiers'
  | 'proposalTemplates';

type DrawerType = ServiceType | MasterCategoryKey;

const MASTER_CATEGORY_OPTIONS: Array<{ value: MasterCategoryKey; label: string }> = [
  { value: 'destinations', label: 'Destinations' },
  { value: 'airlines', label: 'Airlines' },
  { value: 'hotels', label: 'Hotels' },
  { value: 'roomTypes', label: 'Room Types' },
  { value: 'activities', label: 'Activities' },
  { value: 'transferTypes', label: 'Transfer Types' },
  { value: 'mealPlans', label: 'Meal Plans' },
  { value: 'amenities', label: 'Amenities' },
  { value: 'supplierTiers', label: 'Supplier Tiers' },
  { value: 'proposalTemplates', label: 'Proposal Templates' }
];

const MASTER_CATEGORY_TO_SERVICE_TYPE: Record<MasterCategoryKey, ServiceType> = {
  destinations: 'other',
  airlines: 'flight',
  hotels: 'hotel',
  roomTypes: 'hotel',
  activities: 'activity',
  transferTypes: 'transfer',
  mealPlans: 'meal',
  amenities: 'other',
  supplierTiers: 'other',
  proposalTemplates: 'other'
};

const MASTER_SUB_CATEGORY_OPTIONS: Record<MasterCategoryKey, string[]> = {
  destinations: ['City', 'Beach', 'Hill Station', 'Island', 'Pilgrimage', 'Business Hub'],
  airlines: ['Full Service', 'Low Cost', 'Charter'],
  hotels: ['5 star', '4 star', '3 star', '2 star', '1 star'],
  roomTypes: ['Suite', 'Deluxe', 'Standard', 'Budget'],
  activities: ['Adventure', 'Cultural', 'Leisure', 'Cruise', 'Theme Park'],
  transferTypes: ['Airport', 'Intercity', 'Disposal'],
  mealPlans: ['All Inclusive', 'Half Board', 'Full Board', 'Breakfast Only'],
  amenities: [],
  supplierTiers: [],
  proposalTemplates: []
};

interface ServiceItem extends BaseServiceItem {
  vendor?: string;
  imageUrls?: string[];
  cost: CostBlock;
}

interface DayPlan {
  id: string;
  dayNumber: number;
  date: string;
  title: string;
  notes?: string;
  services: ServiceItem[];
}

interface ItineraryDetail {
  id: string;
  name: string;
  destinations: string[];
  status: ItineraryStatus;
  validUntil: string;
  pax: { adults: number; children: number };
  summary?: ItinerarySummary;
  days: DayPlan[];
}

interface ManualFormState {
  title: string;
  description: string;
  time: string;
  location: string;
  vendor: string;
  imageUrls: string[];
  base: number;
  taxPercent: number;
  markupPercent: number;
  sellingAdult: number;
  sellingChild: number;
  adults: number;
  children: number;
  airline: string;
  flightNumber: string;
  fromLocation: string;
  toLocation: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  cabinClass: string;
  terminal: string;
  baggage: string;
  pnr: string;
  propertyName: string;
  roomType: string;
  checkInDate: string;
  checkInTime: string;
  checkOutDate: string;
  checkOutTime: string;
  mealPlan: string;
  activityName: string;
  activityDate: string;
  duration: string;
  meetingPoint: string;
  inclusions: string;
  pickupLocation: string;
  dropLocation: string;
  pickupTime: string;
  vehicleType: string;
  transportNumber: string;
  venueName: string;
  mealType: string;
  cuisine: string;
  reservationTime: string;
  meetingTitle: string;
  hostName: string;
  attendees: string;
  noteTitle: string;
  noteText: string;
}

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

const SERVICE_ICONS: Record<ServiceType, React.ComponentType<{ size?: number | string; className?: string }>> = {
  hotel: Icons.Hotel,
  lodging: Icons.Hotel,
  flight: Icons.Plane,
  activity: Icons.Activity,
  transfer: Icons.Transfer,
  transportation: Icons.Transfer,
  meal: Icons.More,
  car: Icons.Transfer,
  cruise: Icons.Activity,
  rail: Icons.Map,
  restaurant: Icons.More,
  tour: Icons.Map,
  concert: Icons.Activity,
  directions: Icons.Map,
  ferry: Icons.Transfer,
  map: Icons.Map,
  meeting: Icons.Users,
  note: Icons.FileText,
  parking: Icons.More,
  theater: Icons.Activity,
  other: Icons.More
};

const SERVICE_LABELS: Record<ServiceType, string> = {
  hotel: 'Hotel',
  lodging: 'Lodging',
  flight: 'Flight',
  activity: 'Activity',
  transfer: 'Transfer',
  transportation: 'Transportation',
  meal: 'Meal',
  car: 'Car Rental',
  cruise: 'Cruise',
  rail: 'Rail',
  restaurant: 'Restaurant',
  tour: 'Tour',
  concert: 'Concert',
  directions: 'Directions',
  ferry: 'Ferry',
  map: 'Map',
  meeting: 'Meeting',
  note: 'Note',
  parking: 'Parking',
  theater: 'Theater',
  other: 'Other'
};

type CategoryKey = 'hotel' | 'flight' | 'activity' | 'transfer' | 'meal' | 'other';

const mapCategory = (type: ServiceType): CategoryKey => {
  if (type === 'hotel' || type === 'lodging') return 'hotel';
  if (type === 'flight') return 'flight';
  if (['activity', 'tour', 'concert', 'theater', 'note', 'map'].includes(type)) return 'activity';
  if (['transfer', 'transportation', 'car', 'cruise', 'rail', 'directions', 'ferry', 'parking'].includes(type)) return 'transfer';
  if (type === 'meal' || type === 'restaurant') return 'meal';
  return 'other';
};

const EXPERIENCE_TYPES = ['activity', 'tour', 'concert', 'theater'];
const TRANSPORT_TYPES = ['transfer', 'transportation', 'car', 'cruise', 'directions', 'ferry', 'map', 'parking', 'rail'];
const DINING_TYPES = ['meal', 'restaurant'];

const createManualFormState = (adults: number, children: number): ManualFormState => ({
  title: '',
  description: '',
  time: '',
  location: '',
  vendor: '',
  imageUrls: [],
  base: 0,
  taxPercent: 10,
  markupPercent: 15,
  sellingAdult: 0,
  sellingChild: 0,
  adults,
  children,
  airline: '',
  flightNumber: '',
  fromLocation: '',
  toLocation: '',
  departureDate: '',
  departureTime: '',
  arrivalTime: '',
  cabinClass: '',
  terminal: '',
  baggage: '',
  pnr: '',
  propertyName: '',
  roomType: '',
  checkInDate: '',
  checkInTime: '',
  checkOutDate: '',
  checkOutTime: '',
  mealPlan: '',
  activityName: '',
  activityDate: '',
  duration: '',
  meetingPoint: '',
  inclusions: '',
  pickupLocation: '',
  dropLocation: '',
  pickupTime: '',
  vehicleType: '',
  transportNumber: '',
  venueName: '',
  mealType: '',
  cuisine: '',
  reservationTime: '',
  meetingTitle: '',
  hostName: '',
  attendees: '',
  noteTitle: '',
  noteText: ''
});

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Unable to read file: ${file.name}`));
    reader.readAsDataURL(file);
  });

const makeId = (prefix: string) => {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
};

const normalizeDayNumbers = (days: DayPlan[]) =>
  days
    .sort((a, b) => a.dayNumber - b.dayNumber)
    .map((d, idx) => ({ ...d, dayNumber: idx + 1, title: d.title || `Day ${idx + 1}` }));

const createBlankItinerary = (id: string): ItineraryDetail => {
  const today = new Date();
  const day = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + (n - 1));
    return d.toISOString().slice(0, 10);
  };
  const makeService = (type: ServiceType, title: string, description: string, base: number): ServiceItem => ({
    id: `svc-${type}-${Math.random().toString(36).slice(2)}`,
    type,
    title,
    description,
    cost: {
      base,
      taxPercent: 10,
      markupPercent: 15,
      sellingAdult: base * 1.3,
      sellingChild: base * 0.9,
      adults: 2,
      children: 0
    }
  });

  return {
    id,
    name: 'New Itinerary',
    destinations: ['Unassigned'],
    status: 'Draft',
    validUntil: `${new Date().getFullYear()}-12-31`,
    pax: { adults: 2, children: 0 },
    summary: {
      destinationNotes: 'Destination overview and key highlights.',
      flights: 'Round-trip flights (economy) from origin city.',
      hotelOptions: 'Option A: 4* city hotel · Option B: 5* beach resort',
      transfers: 'Private airport return transfer · Daily sightseeing transfers',
      sightseeing: 'Day tour, sunset point, local market walk',
      inclusions: 'Breakfast daily · Transfers · Guide fees · Taxes',
      exclusions: 'Flights (if not chosen) · Visa · Personal expenses',
      otherNotes: 'Customize inclusions as per traveler preference.',
      costCurrency: 'INR',
      baseCost: 120000,
      taxes: 12000,
      serviceFees: 5000,
      markup: 8000
    },
    days: Array.from({ length: 6 }).map((_, idx) => ({
      id: `day-${idx + 1}`,
      dayNumber: idx + 1,
      date: day(idx + 1),
      title: `Day ${idx + 1} - Sample plan`,
      services: [
        makeService(
          idx % 2 === 0 ? 'activity' : 'transfer',
          idx % 2 === 0 ? 'City highlights tour' : 'Private transfer',
          idx % 2 === 0 ? 'Half-day guided sightseeing with photo stops.' : 'Point to point transfer in AC vehicle.',
          90 + idx * 20
        )
      ]
    }))
  };
};

const mockItineraries: Record<string, ItineraryDetail> = {
  'ITY-2025-001': {
    id: 'ITY-2025-001',
    name: 'Bali 5D4N Highlights',
    destinations: ['Bali', 'Ubud'],
    status: 'Draft',
    validUntil: '2025-12-31',
    pax: { adults: 2, children: 1 },
    days: [
      {
        id: 'day-1',
        dayNumber: 1,
        date: '2025-03-15',
        title: 'Arrival in Bali',
        notes: 'Airport pickup and hotel check-in.',
        services: [
          {
            id: 'srv-1',
            type: 'transfer',
            title: 'Airport Pickup - Private SUV',
            time: '10:30 AM',
            location: 'DPS to Ubud',
            vendor: 'Bali Transfers Co.',
            cost: { base: 50, taxPercent: 10, markupPercent: 20, sellingAdult: 80, sellingChild: 60, adults: 2, children: 1 }
          },
          {
            id: 'srv-2',
            type: 'hotel',
            title: 'The Stones Hotel, Legian',
            description: 'Deluxe room with breakfast',
            time: 'Check-in 2:00 PM',
            location: 'Legian, Bali',
            vendor: 'Marriott',
            imageUrls: [
              'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1501117716987-c8e1ecb210af?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 200, taxPercent: 10, markupPercent: 15, sellingAdult: 260, sellingChild: 0, adults: 2, children: 1 }
          },
          {
            id: 'srv-2a',
            type: 'meal',
            title: 'Beachfront welcome dinner',
            time: '07:30 PM',
            location: 'Seminyak',
            description: 'Set menu with live music by the shore.',
            imageUrls: [
              'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 70, taxPercent: 8, markupPercent: 15, sellingAdult: 95, sellingChild: 50, adults: 2, children: 1 }
          }
        ]
      },
      {
        id: 'day-2',
        dayNumber: 2,
        date: '2025-03-16',
        title: 'Ubud sightseeing & activities',
        services: [
          {
            id: 'srv-3',
            type: 'activity',
            title: 'Ubud rice terraces & waterfalls tour',
            time: '09:00 AM - 5:00 PM',
            location: 'Ubud',
            vendor: 'Island Tours',
            imageUrls: [
              'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 120, taxPercent: 5, markupPercent: 20, sellingAdult: 180, sellingChild: 120, adults: 2, children: 1 }
          },
          {
            id: 'srv-3b',
            type: 'meal',
            title: 'Dinner at beach club',
            time: '07:30 PM',
            location: 'Seminyak',
            cost: { base: 60, taxPercent: 8, markupPercent: 15, sellingAdult: 85, sellingChild: 50, adults: 2, children: 1 }
          },
          {
            id: 'srv-3c',
            type: 'transfer',
            title: 'Private transfer to Ubud craft village',
            time: '01:30 PM',
            location: 'Ubud market loop',
            description: 'Air-conditioned van with driver/guide.',
            imageUrls: [
              'https://images.unsplash.com/photo-1502877828070-33d2f8a70b85?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 40, taxPercent: 8, markupPercent: 15, sellingAdult: 60, sellingChild: 40, adults: 2, children: 1 }
          },
          {
            id: 'srv-3d',
            type: 'activity',
            title: 'Balinese cooking class',
            time: '05:30 PM',
            location: 'Ubud village kitchen',
            imageUrls: [
              'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 75, taxPercent: 8, markupPercent: 15, sellingAdult: 105, sellingChild: 70, adults: 2, children: 1 }
          }
        ]
      },
      {
        id: 'day-3',
        dayNumber: 3,
        date: '2025-03-17',
        title: 'Water activities',
        services: [
          {
            id: 'srv-4',
            type: 'activity',
            title: 'Water sports package',
            description: 'Parasailing + Jet Ski + Banana boat',
            time: '10:00 AM - 1:00 PM',
            location: 'Nusa Dua',
            imageUrls: [
              'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 140, taxPercent: 8, markupPercent: 20, sellingAdult: 190, sellingChild: 110, adults: 2, children: 1 }
          },
          {
            id: 'srv-4b',
            type: 'meal',
            title: 'Seafood lunch on the beach',
            time: '02:00 PM',
            location: 'Jimbaran Bay',
            imageUrls: [
              'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 65, taxPercent: 8, markupPercent: 15, sellingAdult: 90, sellingChild: 50, adults: 2, children: 1 }
          },
          {
            id: 'srv-4c',
            type: 'activity',
            title: 'Beach club sunset access',
            time: '04:30 PM - 7:30 PM',
            location: 'Canggu',
            imageUrls: [
              'https://images.unsplash.com/photo-1493558103817-58b2924bce98?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 80, taxPercent: 8, markupPercent: 15, sellingAdult: 110, sellingChild: 70, adults: 2, children: 1 }
          }
        ]
      },
      {
        id: 'day-4',
        dayNumber: 4,
        date: '2025-03-18',
        title: 'Culture & temples',
        services: [
          {
            id: 'srv-5',
            type: 'activity',
            title: 'Tanah Lot sunset visit',
            time: '3:00 PM - 8:00 PM',
            location: 'Tanah Lot',
            imageUrls: [
              'https://images.unsplash.com/photo-1483683804023-6ccdb62f86ef?w=800&auto=format&fit=crop&q=70',
              'https://images.unsplash.com/photo-1523419400524-220eb43b3a88?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 90, taxPercent: 8, markupPercent: 20, sellingAdult: 130, sellingChild: 80, adults: 2, children: 1 }
          },
          {
            id: 'srv-5b',
            type: 'activity',
            title: 'Traditional Kecak dance show',
            time: '08:30 PM',
            location: 'Uluwatu',
            imageUrls: [
              'https://images.unsplash.com/photo-1505761671935-60b3a7427bad?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 55, taxPercent: 8, markupPercent: 15, sellingAdult: 75, sellingChild: 45, adults: 2, children: 1 }
          },
          {
            id: 'srv-5c',
            type: 'meal',
            title: 'Clifftop dinner',
            time: '09:30 PM',
            location: 'Uluwatu clifftop restaurant',
            imageUrls: [
              'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 80, taxPercent: 8, markupPercent: 15, sellingAdult: 110, sellingChild: 60, adults: 2, children: 1 }
          }
        ]
      },
      {
        id: 'day-5',
        dayNumber: 5,
        date: '2025-03-19',
        title: 'Relax & spa',
        services: [
          {
            id: 'srv-6',
            type: 'activity',
            title: 'Spa & wellness session',
            time: '11:00 AM',
            location: 'Ubud',
            imageUrls: [
              'https://images.unsplash.com/photo-1524594154901-7746d86b7c05?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 110, taxPercent: 10, markupPercent: 15, sellingAdult: 150, sellingChild: 0, adults: 2, children: 1 }
          },
          {
            id: 'srv-6b',
            type: 'activity',
            title: 'Poolside leisure time',
            time: '02:00 PM',
            location: 'Resort infinity pool',
            imageUrls: [
              'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 0, taxPercent: 0, markupPercent: 0, sellingAdult: 0, sellingChild: 0, adults: 2, children: 1 }
          },
          {
            id: 'srv-6c',
            type: 'meal',
            title: 'Chef’s tasting menu',
            time: '08:00 PM',
            location: 'Ubud fine-dine',
            imageUrls: [
              'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 95, taxPercent: 8, markupPercent: 15, sellingAdult: 130, sellingChild: 70, adults: 2, children: 1 }
          }
        ]
      },
      {
        id: 'day-6',
        dayNumber: 6,
        date: '2025-03-20',
        title: 'Checkout & departure',
        services: [
          {
            id: 'srv-7',
            type: 'hotel',
            title: 'Checkout from hotel',
            time: '11:00 AM',
            location: 'Legian, Bali',
            cost: { base: 50, taxPercent: 10, markupPercent: 10, sellingAdult: 60, sellingChild: 0, adults: 2, children: 1 }
          },
          {
            id: 'srv-8',
            type: 'transfer',
            title: 'Hotel to airport',
            time: '03:00 PM',
            location: 'Legian to DPS',
            imageUrls: [
              'https://images.unsplash.com/photo-1502877828070-33d2f8a70b85?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 45, taxPercent: 8, markupPercent: 20, sellingAdult: 70, sellingChild: 40, adults: 2, children: 1 }
          },
          {
            id: 'srv-8b',
            type: 'activity',
            title: 'Souvenir shopping stop',
            time: '01:00 PM',
            location: 'Kuta market',
            imageUrls: [
              'https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?w=800&auto=format&fit=crop&q=70'
            ],
            cost: { base: 0, taxPercent: 0, markupPercent: 0, sellingAdult: 0, sellingChild: 0, adults: 2, children: 1 }
          }
        ]
      }
    ]
  }
};

const mockApiResults = [
  { id: 'api-hotel-1', type: 'hotel' as ServiceType, title: 'Ubud Jungle Resort', details: '3 nights     Breakfast included', price: 180 },
  { id: 'api-flight-1', type: 'flight' as ServiceType, title: 'DPS     SIN, SQ947', details: '07:30     Economy', price: 320 },
  { id: 'api-activity-1', type: 'activity' as ServiceType, title: 'Sunset Tanah Lot Tour', details: '4 hours     Private guide', price: 90 }
];

const mockMasterResults = [
  { id: 'master-hotel-1', type: 'hotel' as ServiceType, title: 'Seminyak Beach Hotel', destination: 'Seminyak', price: 150 },
  { id: 'master-activity-1', type: 'activity' as ServiceType, title: 'Nusa Penida Day Trip', destination: 'Nusa Penida', price: 110 },
  { id: 'master-transfer-1', type: 'transfer' as ServiceType, title: 'Airport to Ubud Van', destination: 'Bali', price: 60 }
];

const defaultSummary: ItinerarySummary = {
  destinationNotes: '',
  flights: '',
  hotelOptions: '',
  transfers: '',
  sightseeing: '',
  inclusions: '',
  exclusions: '',
  otherNotes: '',
  costCurrency: 'INR',
  baseCost: 0,
  taxes: 0,
  serviceFees: 0,
  markup: 0
};

const getSummary = (itinerary: ItineraryDetail | null): ItinerarySummary => {
  return { ...defaultSummary, ...(itinerary?.summary || {}) };
};

interface ItineraryBuilderProps {
  initialItinerary?: ItineraryDetail | null;
  onItineraryChange?: (itinerary: ItineraryDetail) => void;
  onSave?: (itinerary: ItineraryDetail) => Promise<void> | void;
  mode?: 'proposal' | 'itinerary';
  headerMeta?: {
    enquiryCode?: string;
    quotationTitle?: string;
    quotationId?: string;
    status?: string;
  };
  onAttachExisting?: () => void;
}

const ItineraryBuilder: React.FC<ItineraryBuilderProps> = ({
  initialItinerary = null,
  onItineraryChange,
  onSave,
  mode = 'itinerary',
  headerMeta,
  onAttachExisting
}) => {
  const params = useParams<{ itineraryId?: string; proposalId?: string }>();
  const itineraryIdFromRoute = params.itineraryId || params.proposalId || '';
  const navigate = useNavigate();

  const computeInitialItinerary = () => {
    if (initialItinerary) return initialItinerary;
    if (itineraryIdFromRoute) {
      return createBlankItinerary(itineraryIdFromRoute);
    }
    return null;
  };

  const initialValue = computeInitialItinerary();

  const queryClient = useQueryClient();
  const [itinerary, setItinerary] = useState<ItineraryDetail | null>(initialValue);
  const [activeDayId, setActiveDayId] = useState(initialValue?.days[0]?.id || '');
  const [isPersisted, setIsPersisted] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDestination, setIsEditingDestination] = useState(false);

  useEffect(() => {
    if (itineraryIdFromRoute && !initialItinerary) {
      loadItineraryById(itineraryIdFromRoute).then((loaded) => {
        if (loaded) {
          setItinerary(loaded);
          setActiveDayId(loaded.days[0]?.id || '');
          setIsPersisted(true);
        } else {
          setIsPersisted(false);
        }
      });
    }
  }, [itineraryIdFromRoute, initialItinerary]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'api' | 'master' | 'ai' | 'details'>('api');
  const [drawerType, setDrawerType] = useState<ServiceType>('activity');
  const [drawerMasterCategory, setDrawerMasterCategory] = useState<MasterCategoryKey>('activities');
  const [expandedCostId, setExpandedCostId] = useState<string | null>(null);

  const [masterItems, setMasterItems] = useState<any[]>([]);
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterError, setMasterError] = useState<string | null>(null);
  const [masterSearchQuery, setMasterSearchQuery] = useState('');
  const [masterCategoryFilter, setMasterCategoryFilter] = useState<string>('all');
  const [masterSubCategoryFilter, setMasterSubCategoryFilter] = useState<string>('all');
  const galleryRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const manualImageInputRef = useRef<HTMLInputElement | null>(null);
  const [addDayOpen, setAddDayOpen] = useState(false);
  const [duplicateTarget, setDuplicateTarget] = useState<{ id: string; source: DayPlan } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DayPlan | null>(null);
  const [newDayTitle, setNewDayTitle] = useState('');
  // TEMPORARY: AI suggestions state - will be adapted for custom AI agent
  const [aiUserInput, setAiUserInput] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<AiSuggestion[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [newDayNotes, setNewDayNotes] = useState('');
  const [addPosition, setAddPosition] = useState<'end' | 'after'>('end');
  const [dupPosition, setDupPosition] = useState<'after' | 'end'>('after');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [hotelParams, setHotelParams] = useState<HotelSearchParams | null>(null);
  const [hotelPage, setHotelPage] = useState(1);
  const [hotelData, setHotelData] = useState<ApiSearchResponse<ApiHotelResult> | null>(null);
  const [hotelLoading, setHotelLoading] = useState(false);
  const [hotelError, setHotelError] = useState<string | null>(null);

  const [flightParams, setFlightParams] = useState<FlightSearchParams | null>(null);
  const [flightPage, setFlightPage] = useState(1);
  const [flightData, setFlightData] = useState<ApiSearchResponse<ApiFlightResult> | null>(null);
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);
  const [manualForm, setManualForm] = useState<ManualFormState>(() =>
    createManualFormState(initialValue?.pax.adults ?? 2, initialValue?.pax.children ?? 0)
  );

  const [activityParams, setActivityParams] = useState<ActivitySearchParams | null>(null);
  const [activityPage, setActivityPage] = useState(1);
  const [activityData, setActivityData] = useState<ApiSearchResponse<ApiActivityResult> | null>(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [hotelForm, setHotelForm] = useState({
    destination: '',
    checkIn: '',
    checkOut: '',
    adults: initialValue?.pax.adults ?? 2,
    children: initialValue?.pax.children ?? 0,
    rooms: 1
  });
  const [flightForm, setFlightForm] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    adults: initialValue?.pax.adults ?? 2,
    children: initialValue?.pax.children ?? 0,
    cabinClass: 'economy'
  });
  const [activityForm, setActivityForm] = useState({
    destination: '',
    date: '',
    category: 'Sightseeing',
    pax: (initialValue?.pax.adults ?? 2) + (initialValue?.pax.children ?? 0)
  });
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  useEffect(() => {
    if (initialItinerary) {
      setItinerary(initialItinerary);
      setActiveDayId(initialItinerary?.days[0]?.id || '');
      return;
    }
    if (!itineraryIdFromRoute) return;
    const next = createBlankItinerary(itineraryIdFromRoute);
    setItinerary(next);
    setActiveDayId(next.days[0]?.id || '');
  }, [initialItinerary, itineraryIdFromRoute]);

  useEffect(() => {
    if (itinerary && onItineraryChange) {
      onItineraryChange(itinerary);
    }
  }, [itinerary, onItineraryChange]);

  const resetManualForm = useCallback(() => {
    setManualForm(createManualFormState(itinerary?.pax.adults ?? 2, itinerary?.pax.children ?? 0));
  }, [itinerary?.pax.adults, itinerary?.pax.children]);

  const fetchHotels = useCallback(async () => {
    if (!hotelParams) return;
    setHotelLoading(true);
    setHotelError(null);
    try {
      const res = await searchHotels(hotelParams, hotelPage);
      setHotelData(res);
    } catch (err: any) {
      setHotelError(err?.message || 'Failed to search hotels');
    } finally {
      setHotelLoading(false);
    }
  }, [hotelParams, hotelPage]);

  const fetchFlights = useCallback(async () => {
    if (!flightParams) return;
    setFlightLoading(true);
    setFlightError(null);
    try {
      const res = await searchFlights(flightParams, flightPage);
      setFlightData(res);
    } catch (err: any) {
      setFlightError(err?.message || 'Failed to search flights');
    } finally {
      setFlightLoading(false);
    }
  }, [flightParams, flightPage]);

  const fetchActivities = useCallback(async () => {
    if (!activityParams) return;
    setActivityLoading(true);
    setActivityError(null);
    try {
      const res = await searchActivities(activityParams, activityPage);
      setActivityData(res);
    } catch (err: any) {
      setActivityError(err?.message || 'Failed to search activities');
    } finally {
      setActivityLoading(false);
    }
  }, [activityParams, activityPage]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  useEffect(() => {
    fetchFlights();
  }, [fetchFlights]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  useEffect(() => {
    if (drawerTab !== 'master') return;

    const loadMasterItems = async () => {
      setMasterLoading(true);
      setMasterError(null);

      try {
        const categoryKey = drawerMasterCategory;
        // For master list mode, only filter by master category. Avoid forcing type from the top-level drawerType
        // because master categories like destinations may not have detail.type=activity/hotel etc.
        const type = undefined;
        
        console.log('[ItineraryBuilder] Loading master items with params:', { categoryKey, type });
        
        const loaded = await listItineraryMasterItems({ categoryKey, type });
        
        console.log('[ItineraryBuilder] API response:', {
          itemCount: loaded?.length,
          loaded,
          itemsWithCategory: loaded?.map(item => ({
            id: item.id,
            name: item.name,
            categoryKey: (item as any).category?.key,
            categoryId: item.categoryId,
            category: (item as any).category
          }))
        });
        
        setMasterItems(loaded || []);
      } catch (error: any) {
        console.error('[ItineraryBuilder] Error loading master items:', error);
        setMasterError(error?.message || 'Failed to load master items');
        setMasterItems([]);
      } finally {
        setMasterLoading(false);
      }
    };

    loadMasterItems();
  }, [drawerTab, drawerType, drawerMasterCategory]);

  const scrollGallery = (serviceId: string, delta: number) => {
    const node = galleryRefs.current[serviceId];
    if (node) {
      node.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  const viewingAll = activeDayId === 'all';
  const activeDay = useMemo(() => (viewingAll ? null : itinerary?.days.find((d) => d.id === activeDayId)), [itinerary, activeDayId, viewingAll]);

  const uniqueMasterItems = useMemo(() => {
    const map = new Map<string, any>();
    masterItems.forEach((item) => {
      if (!map.has(item.id)) map.set(item.id, item);
    });
    return Array.from(map.values());
  }, [masterItems]);

  const uniqueCategories = useMemo(() => {
    const categories = new Set<string>();
    uniqueMasterItems.forEach((item) => {
      const cat = (item as any).category?.key;
      if (cat) categories.add(cat);
    });
    return Array.from(categories).sort();
  }, [uniqueMasterItems]);

  const getServiceTotal = (service: ServiceItem) => {
    const { sellingAdult, sellingChild, adults, children } = service.cost;
    return sellingAdult * adults + sellingChild * children;
  };

  const totals = useMemo(() => {
    if (!itinerary) return { total: 0, categories: {}, perPax: 0, perAdult: 0, perChild: 0 };
    const categories: Record<CategoryKey, number> = { hotel: 0, flight: 0, activity: 0, transfer: 0, meal: 0, other: 0 };
    let total = 0;
    itinerary.days.forEach((day) => {
      day.services.forEach((srv) => {
        const t = getServiceTotal(srv);
        total += t;
        const bucket = mapCategory(srv.type);
        categories[bucket] += t;
      });
    });
    const paxTotal = itinerary.pax.adults + itinerary.pax.children;
    const perPax = paxTotal ? total / paxTotal : 0;
    const perAdult = itinerary.pax.adults ? total / itinerary.pax.adults : 0;
    const perChild = itinerary.pax.children ? total / itinerary.pax.children : 0;
    return { total, categories, perPax, perAdult, perChild };
  }, [itinerary]);

  const addDay = (position: 'end' | 'after', title?: string, notes?: string) => {
    if (!itinerary) return;
    const baseTitle = title && title.trim().length ? title : `Day ${itinerary.days.length + 1} - New Day`;
    const newDay: DayPlan = {
      id: makeId('day'),
      dayNumber: itinerary.days.length + 1,
      date: new Date().toISOString().slice(0, 10),
      title: baseTitle,
      notes,
      services: []
    };
    let days = [...itinerary.days];
    if (position === 'after' && activeDayId && !viewingAll) {
      const idx = days.findIndex((d) => d.id === activeDayId);
      if (idx >= 0) {
        days.splice(idx + 1, 0, newDay);
      } else {
        days.push(newDay);
      }
    } else {
      days.push(newDay);
    }
    days = normalizeDayNumbers(days);
    setItinerary({ ...itinerary, days });
    setActiveDayId(newDay.id);
  };

  const addServiceToActiveDay = (service: ServiceItem) => {
    if (!itinerary || !activeDay) return;
    const newDays = itinerary.days.map((d) => (d.id === activeDay.id ? { ...d, services: [...d.services, service] } : d));
    setItinerary({ ...itinerary, days: newDays });
    setExpandedCostId(service.id);
  };

  const deleteDayService = (dayId: string, serviceId: string) => {
    if (!itinerary) return;
    const newDays = itinerary.days.map((d) =>
      d.id === dayId ? { ...d, services: d.services.filter((s) => s.id !== serviceId) } : d
    );
    setItinerary({ ...itinerary, days: newDays });
    if (expandedCostId === serviceId) setExpandedCostId(null);
  };

  const deleteDay = (dayId: string) => {
    if (!itinerary) return;
    const day = itinerary.days.find((d) => d.id === dayId);
    if (!day) return;
    setDeleteTarget(day);
  };

  const updateServiceCost = (dayId: string, serviceId: string, cost: Partial<CostBlock>) => {
    if (!itinerary) return;
    const newDays = itinerary.days.map((d) => {
      if (d.id !== dayId) return d;
      return {
        ...d,
        services: d.services.map((s) => (s.id === serviceId ? { ...s, cost: { ...s.cost, ...cost } } : s))
      };
    });
    setItinerary({ ...itinerary, days: newDays });
  };

  const addFromApi = (item: typeof mockApiResults[number]) => {
    const newService: ServiceItem = {
      id: `${item.id}-${Date.now()}`,
      type: item.type,
      title: item.title,
      description: item.details,
      cost: {
        base: item.price,
        taxPercent: 10,
        markupPercent: 15,
        sellingAdult: item.price * 1.3,
        sellingChild: item.price * 0.8,
        adults: itinerary?.pax.adults || 2,
        children: itinerary?.pax.children || 0
      }
    };
    addServiceToActiveDay(newService);
    setDrawerOpen(false);
    resetManualForm();
  };

  const getMasterRaw = (item: any) => {
    const fromDetails = item.details?.raw ? item.details.raw : item.details;
    const fromMetadata = item.metadata?.raw;
    return fromDetails || fromMetadata || {};
  };

  const getMasterCategory = (item: any) => (item as any).category?.key as MasterCategoryKey | undefined;

  const getMasterLocation = (item: any) => {
    const raw = getMasterRaw(item);
    return (
      raw.destination || raw.city || raw.location || raw.address || raw.hotelName || raw.name || (item as any).category?.key || ''
    );
  };

  const getMasterBasePrice = (item: any) => {
    const raw = getMasterRaw(item);
    return Number(
      item.details?.basePrice ?? raw.basePrice ?? raw.adultCost ?? raw.price ?? raw.cost ?? 0
    ) || 0;
  };

  const getMasterDescription = (item: any) => {
    const raw = getMasterRaw(item);
    return (
      item.shortDescription || item.description || raw.description || raw.details || raw.type || ''
    );
  };

  const getMasterSummary = (item: any) => {
    const raw = getMasterRaw(item);
    const cat = getMasterCategory(item);

    if (cat === 'hotels') {
      const parts = [raw.city, raw.address, raw.starRating ? `${raw.starRating}★` : null].filter(Boolean);
      return parts.join(' • ') || getMasterDescription(item);
    }
    if (cat === 'activities') {
      const parts = [raw.category, raw.duration, raw.type].filter(Boolean);
      return parts.join(' • ') || getMasterDescription(item);
    }
    if (cat === 'transferTypes') {
      const parts = [raw.vehicleType, raw.transferType, raw.passengerCapacity && `${raw.passengerCapacity} pax`].filter(Boolean);
      return parts.join(' • ') || getMasterDescription(item);
    }
    if (cat === 'mealPlans') {
      const parts = [raw.includes || raw.description, raw.usedWith].filter(Boolean);
      return parts.join(' • ') || getMasterDescription(item);
    }
    if (cat === 'amenities') {
      return raw.notes || getMasterDescription(item);
    }
    if (cat === 'supplierTiers') {
      return raw.description || getMasterDescription(item);
    }
    if (cat === 'proposalTemplates') {
      return raw.description || getMasterDescription(item);
    }

    return getMasterDescription(item);
  };

  const addFromMaster = (item: any) => {
    const category = getMasterCategory(item);
    const mappedType: ServiceType = category ? MASTER_CATEGORY_TO_SERVICE_TYPE[category] : (item.details?.type as ServiceType) || 'other';
    const basePrice = getMasterBasePrice(item);
    const location = getMasterLocation(item);
    const description = getMasterDescription(item);

    const newService: ServiceItem = {
      id: `${item.id}-${Date.now()}`,
      type: mappedType,
      title: item.name || item.title || getMasterRaw(item).name || 'Master item',
      description,
      location,
      cost: {
        base: basePrice,
        taxPercent: 8,
        markupPercent: 20,
        sellingAdult: basePrice * 1.25,
        sellingChild: basePrice * 0.8,
        adults: itinerary?.pax.adults || 2,
        children: itinerary?.pax.children || 0
      }
    };
    addServiceToActiveDay(newService);
    setDrawerOpen(false);
    resetManualForm();
  };

  const addFromAi = (item: AiSuggestion) => {
    const newService: ServiceItem = {
      id: `ai-${Date.now()}`,
      type: item.type.toLowerCase() as 'activity' | 'dining',
      title: item.title,
      description: item.description,
      time: item.time_string,
      cost: {
        base: 80,
        taxPercent: 8,
        markupPercent: 20,
        sellingAdult: 110,
        sellingChild: 80,
        adults: itinerary?.pax.adults || 2,
        children: itinerary?.pax.children || 0
      }
    };
    addServiceToActiveDay(newService);
    setDrawerOpen(false);
    setAiUserInput('');
    setAiSuggestions([]);
  };

  /**
   * TEMPORARY: Handle AI suggestions generation
   * TODO: Adapt for custom AI agent integration
   *
   * Currently calls backend API that uses Google Gemini
   * Includes fallback to mock data for development
   */
  const handleGenerateAiSuggestions = async () => {
    if (!aiUserInput.trim()) {
      setAiError('Please enter a description');
      return;
    }

    setAiLoading(true);
    setAiError(null);

    try {
      const activeDay = itinerary?.days.find(d => d.id === activeDayId);
      const dayNumber = activeDay ? itinerary.days.indexOf(activeDay) + 1 : 1;
      const itineraryContext = itinerary?.destinations?.[0] || itinerary?.name || 'A standard trip';

      const suggestions = await generateAiSuggestionsApi({
        userInput: aiUserInput,
        dayNumber,
        itineraryContext
      });

      setAiSuggestions(suggestions);

      // TEMPORARY: Show notification about demo data
      // TODO: Remove when custom AI agent is fully implemented
      if (suggestions.length > 0 && suggestions[0].title.includes('Beach') && aiUserInput.toLowerCase().includes('mountain')) {
        toast.success('AI suggestions generated! (Using demo data - configure Gemini API key for real AI)');
      } else {
        toast.success('AI suggestions generated successfully!');
      }
    } catch (error) {
      console.error('AI suggestions error:', error);
      setAiError('Failed to generate suggestions. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleManualImagesSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    try {
      const nextImages = await Promise.all(files.map((file) => readFileAsDataUrl(file)));
      setManualForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ...nextImages.filter(Boolean)] }));
    } catch (error) {
      console.error("[ManualEntry] Failed to read image attachments", error);
    } finally {
      event.target.value = '';
    }
  };

  const removeManualImage = (index: number) => {
    setManualForm((prev) => ({ ...prev, imageUrls: prev.imageUrls.filter((_, idx) => idx !== index) }));
  };

  const handleManualSave = () => {
    if (!drawerType) return;

    const normalize = (value?: string) => (value || '').trim();
    const joinFilled = (parts: Array<string | undefined>, separator = ' • ') =>
      parts
        .map((part) => normalize(part))
        .filter(Boolean)
        .join(separator);

    const sellingAdult = manualForm.sellingAdult || manualForm.base * 1.15;
    const sellingChild = manualForm.sellingChild || manualForm.base * 0.85;
    const cost: CostBlock = {
      base: manualForm.base,
      taxPercent: manualForm.taxPercent,
      markupPercent: manualForm.markupPercent,
      sellingAdult,
      sellingChild,
      adults: manualForm.adults,
      children: manualForm.children
    };

    const imageUrls = manualForm.imageUrls.filter(Boolean);

    let title = normalize(manualForm.title);
    let description = normalize(manualForm.description);
    let time = normalize(manualForm.time);
    let location = normalize(manualForm.location);
    let vendor = normalize(manualForm.vendor);

    if (drawerType === 'flight') {
      const flightTitle = joinFilled([manualForm.airline, manualForm.flightNumber], ' ');
      const departureStamp = joinFilled([manualForm.departureDate, manualForm.departureTime], ' ');
      title = title || flightTitle || 'Flight segment';
      vendor = vendor || normalize(manualForm.airline);
      location = location || joinFilled([manualForm.fromLocation, manualForm.toLocation], ' to ');
      time = time || joinFilled([departureStamp, manualForm.arrivalTime ? `Arr ${normalize(manualForm.arrivalTime)}` : undefined]);
      const flightMeta = joinFilled([
        manualForm.cabinClass ? `${normalize(manualForm.cabinClass)} class` : undefined,
        manualForm.terminal ? `Terminal ${normalize(manualForm.terminal)}` : undefined,
        manualForm.baggage ? `Baggage ${normalize(manualForm.baggage)}` : undefined,
        manualForm.pnr ? `PNR ${normalize(manualForm.pnr)}` : undefined
      ]);
      description = joinFilled([description, flightMeta]);
    } else if (drawerType === 'hotel' || drawerType === 'lodging') {
      title = title || normalize(manualForm.propertyName) || 'Hotel stay';
      const checkInStamp = joinFilled([manualForm.checkInDate, manualForm.checkInTime], ' ');
      const checkOutStamp = joinFilled([manualForm.checkOutDate, manualForm.checkOutTime], ' ');
      time =
        time ||
        joinFilled([
          checkInStamp ? `Check-in ${checkInStamp}` : undefined,
          checkOutStamp ? `Check-out ${checkOutStamp}` : undefined
        ]);
      const hotelMeta = joinFilled([
        manualForm.roomType ? `Room: ${normalize(manualForm.roomType)}` : undefined,
        manualForm.mealPlan ? `Meal plan: ${normalize(manualForm.mealPlan)}` : undefined
      ]);
      description = joinFilled([description, hotelMeta]);
    } else if (EXPERIENCE_TYPES.includes(drawerType)) {
      title = title || normalize(manualForm.activityName) || `${SERVICE_LABELS[drawerType]} experience`;
      time = joinFilled([manualForm.activityDate, manualForm.time], ' ') || time;
      location = location || normalize(manualForm.meetingPoint);
      const experienceMeta = joinFilled([
        manualForm.duration ? `Duration: ${normalize(manualForm.duration)}` : undefined,
        manualForm.inclusions ? `Includes: ${normalize(manualForm.inclusions)}` : undefined
      ]);
      description = joinFilled([description, experienceMeta]);
    } else if (TRANSPORT_TYPES.includes(drawerType)) {
      title = title || `${normalize(manualForm.vehicleType) || SERVICE_LABELS[drawerType]} transfer`;
      time = time || normalize(manualForm.pickupTime);
      location = location || joinFilled([manualForm.pickupLocation, manualForm.dropLocation], ' to ');
      const transportMeta = joinFilled([
        manualForm.vehicleType ? `Vehicle: ${normalize(manualForm.vehicleType)}` : undefined,
        manualForm.transportNumber ? `Ref: ${normalize(manualForm.transportNumber)}` : undefined
      ]);
      description = joinFilled([description, transportMeta]);
    } else if (DINING_TYPES.includes(drawerType)) {
      title = title || normalize(manualForm.venueName) || SERVICE_LABELS[drawerType];
      time = time || normalize(manualForm.reservationTime);
      const diningMeta = joinFilled([
        manualForm.mealType ? `Meal: ${normalize(manualForm.mealType)}` : undefined,
        manualForm.cuisine ? `Cuisine: ${normalize(manualForm.cuisine)}` : undefined
      ]);
      description = joinFilled([description, diningMeta]);
    } else if (drawerType === 'meeting') {
      title = title || normalize(manualForm.meetingTitle) || 'Meeting';
      const meetingMeta = joinFilled([
        manualForm.hostName ? `Host: ${normalize(manualForm.hostName)}` : undefined,
        manualForm.attendees ? `Attendees: ${normalize(manualForm.attendees)}` : undefined
      ]);
      description = joinFilled([description, meetingMeta]);
    } else if (drawerType === 'note') {
      title = title || normalize(manualForm.noteTitle) || 'Itinerary note';
      description = normalize(manualForm.noteText) || description;
    }

    const newService: ServiceItem = {
      id: makeId('svc'),
      type: drawerType,
      title: title || `${SERVICE_LABELS[drawerType]} service`,
      description: description || undefined,
      time: time || undefined,
      location: location || undefined,
      vendor: vendor || undefined,
      imageUrls: imageUrls.length ? imageUrls : undefined,
      cost
    };

    addServiceToActiveDay(newService);
    resetManualForm();
    setDrawerOpen(false);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    resetManualForm();
    setMasterSubCategoryFilter('all');
    setMasterCategoryFilter('all');
  };

  const buildCostFromBase = (base: number, adults: number, children: number): CostBlock => ({
    base,
    taxPercent: 10,
    markupPercent: 15,
    sellingAdult: base ? base * 1.15 : 0,
    sellingChild: base ? base * 0.85 : 0,
    adults,
    children
  });

  const addHotelResultToDay = (hotel: ApiHotelResult) => {
    const pax = itinerary?.pax || { adults: 2, children: 0 };
    const service: ServiceItem = {
      id: makeId('hotel'),
      type: 'hotel',
      title: hotel.name,
      description: hotel.description,
      location: hotel.location,
      vendor: hotel.provider,
      imageUrls: hotel.thumbnailUrl ? [hotel.thumbnailUrl] : undefined,
      cost: buildCostFromBase(hotel.basePrice, pax.adults, pax.children)
    };
    addServiceToActiveDay(service);
    setExpandedCostId(service.id);
  };

  const addFlightResultToDay = (flight: ApiFlightResult) => {
    const pax = itinerary?.pax || { adults: 2, children: 0 };
    const service: ServiceItem = {
      id: makeId('flight'),
      type: 'flight',
      title: `${flight.carrier} ${flight.flightNumber}`.trim(),
      description: `${flight.origin} → ${flight.destination} • ${flight.duration} • ${flight.stops ? `${flight.stops} stop(s)` : 'Non-stop'}`,
      time: `${flight.departureTime} - ${flight.arrivalTime}`,
      location: `${flight.origin} to ${flight.destination}`,
      vendor: flight.provider,
      cost: buildCostFromBase(flight.basePrice, pax.adults, pax.children)
    };
    addServiceToActiveDay(service);
    setExpandedCostId(service.id);
  };

  const addActivityResultToDay = (activity: ApiActivityResult) => {
    const pax = itinerary?.pax || { adults: 2, children: 0 };
    const service: ServiceItem = {
      id: makeId('activity'),
      type: 'activity',
      title: activity.title,
      description: activity.description,
      location: activity.location,
      vendor: activity.provider,
      cost: buildCostFromBase(activity.basePrice, pax.adults, pax.children)
    };
    addServiceToActiveDay(service);
    setExpandedCostId(service.id);
  };

  const handleHotelSearch = () => {
    if (!hotelForm.destination || !hotelForm.checkIn || !hotelForm.checkOut) {
      setHotelError('Please enter destination and dates to search hotels');
      return;
    }
    setHotelError(null);
    setHotelPage(1);
    setHotelParams({ ...hotelForm });
  };

  const handleFlightSearch = () => {
    if (!flightForm.origin || !flightForm.destination || !flightForm.departureDate) {
      setFlightError('Origin, destination, and departure date are required');
      return;
    }
    setFlightError(null);
    setFlightPage(1);
    setFlightParams({ ...flightForm });
  };

  const handleActivitySearch = () => {
    if (!activityForm.destination) {
      setActivityError('Destination is required to search activities');
      return;
    }
    setActivityError(null);
    setActivityPage(1);
    setActivityParams({ ...activityForm });
  };

  const saveItinerary = async () => {
    if (!itinerary || itinerary.days.length === 0) {
      alert('Add at least one day before saving.');
      return;
    }

    const payload = {
      title: itinerary.name,
      destination: itinerary.destinations?.[0] || '',
      startDate: itinerary.days?.[0]?.date ? new Date(itinerary.days[0].date).toISOString() : undefined,
      endDate: itinerary.validUntil ? new Date(itinerary.validUntil).toISOString() : undefined,
      numberOfPax: itinerary.pax?.adults ?? undefined,
      customerName: itinerary.pax ? `${itinerary.pax.adults} pax` : undefined,
      customerEmail: undefined,
      customerPhone: undefined,
      status: itinerary.status.toUpperCase(),
      totalCost: itinerary.summary?.baseCost ?? 0,
      currency: itinerary.summary?.costCurrency || 'USD',
      summary: itinerary.summary
        ? {
            destinationOverview: itinerary.summary.destinationNotes || undefined,
            sightseeingList: itinerary.summary.sightseeing || undefined,
            flightDetails: itinerary.summary.flights || undefined,
            hotelOptions: itinerary.summary.hotelOptions || undefined,
            transferOptions: itinerary.summary.transfers || undefined,
            inclusions: itinerary.summary.inclusions || undefined,
            exclusions: itinerary.summary.exclusions || undefined,
            notes: itinerary.summary.otherNotes || undefined,
            baseCost: itinerary.summary.baseCost ?? undefined,
            taxes: itinerary.summary.taxes ?? undefined,
            serviceFees: itinerary.summary.serviceFees ?? undefined,
            markup: itinerary.summary.markup ?? undefined,
            currency: itinerary.summary.costCurrency || undefined,
          }
        : undefined,
      days: itinerary.days.map((d) => ({
        id: d.id,
        dayNumber: d.dayNumber,
        date: d.date,
        title: d.title,
        description: d.notes || '',
        activities: d.services,
      })),
    };

    try {
      let saved;
      if (isPersisted) {
        saved = await updateItinerary(itinerary.id, payload);
      } else {
        saved = await createItinerary(payload);
      }

      if (saved && saved.id && saved.id !== itinerary.id) {
        navigate(`/admin/itineraries/${encodeURIComponent(saved.id)}`);
      }

      setIsPersisted(true);
      queryClient.invalidateQueries({ queryKey: ['itineraries', 'list'] });

      // still keep local cache for offline convenience
      const currentRows = (await loadItinerariesFromIndexedDb()) || [];
      const row: ItineraryRow = {
        id: saved?.id || itinerary.id,
        name: saved?.title || itinerary.name,
        destinations: itinerary.destinations,
        days: itinerary.days.length,
        nights: Math.max(0, itinerary.days.length - 1),
        validUntil: itinerary.validUntil,
        createdBy: 'Current User',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: itinerary.status,
      };
      const existingIndex = currentRows.findIndex((r) => r.id === row.id);
      if (existingIndex >= 0) {
        currentRows[existingIndex] = row;
      } else {
        currentRows.unshift(row);
      }
      await saveItinerariesToIndexedDb(currentRows);

      //alert('Itinerary saved successfully!');
      toast.success('Itinerary saved successfully!');
      if (onSave) {
        await onSave(itinerary);
      }
    } catch (error) {
      console.error('Failed to save itinerary:', error);
      //alert('Failed to save itinerary. Please try again.');
      toast.error('Failed to save itinerary.');
    }
  };

  const handlePreview = async () => {
    if (!itinerary?.id) {
      toast.error('Unable to generate PDF: itinerary id missing');
      return;
    }

    try {
      const blob = await adminApi.restGetBlob(`/itineraries/${encodeURIComponent(itinerary.id)}/pdf`);
      if (blob.type !== 'application/pdf') {
        const text = await blob.text();
        console.error('Unexpected PDF response type or body', blob.type, text);
        throw new Error('Unexpected PDF response');
      }

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `itinerary-${itinerary.id}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);

      toast.success('PDF generated and download started');
    } catch (error) {
      console.error('Failed to generate PDF', error);
      toast.error('Failed to generate PDF.');
    }
  };

  const handleApplyAiSuggestions = (payload: { mode: 'replace' | 'append' | 'new-itinerary'; suggestedDays: DayPlan[]; perDayMode: Record<number, 'replace' | 'append' | 'new'> }) => {
    console.log('AI suggestions applied', payload);
    if (!itinerary) return;
    if (payload.mode === 'new-itinerary') {
      setItinerary({ ...itinerary, days: payload.suggestedDays });
      setActiveDayId(payload.suggestedDays[0]?.id || '');
      return;
    }
    if (payload.mode === 'replace') {
      const normalized = normalizeDayNumbers(payload.suggestedDays);
      setItinerary({ ...itinerary, days: normalized });
      setActiveDayId(normalized[0]?.id || '');
      return;
    }
    // append
    const merged = normalizeDayNumbers([...itinerary.days, ...payload.suggestedDays]);
    setItinerary({ ...itinerary, days: merged });
  };

  const handleConfirmAddDay = () => {
    addDay(addPosition, newDayTitle, newDayNotes);
    setAddDayOpen(false);
    setNewDayNotes('');
  };

  const handleConfirmDuplicate = () => {
    if (!itinerary || !duplicateTarget) return;
    const source = duplicateTarget.source;
    const clone: DayPlan = {
      ...source,
      id: makeId('day'),
      title: newDayTitle && newDayTitle.trim().length ? newDayTitle : `${source.title} (Copy)`,
      services: source.services.map((s) => ({ ...s, id: makeId('srv') }))
    };
    let days = [...itinerary.days];
    if (dupPosition === 'after') {
      const idx = days.findIndex((d) => d.id === source.id);
      if (idx >= 0) {
        days.splice(idx + 1, 0, clone);
      } else {
        days.push(clone);
      }
    } else {
      days.push(clone);
    }
    days = normalizeDayNumbers(days);
    setItinerary({ ...itinerary, days });
    setActiveDayId(clone.id);
    setDuplicateTarget(null);
  };

  const handleConfirmDelete = () => {
    if (!itinerary || !deleteTarget) return;
    if (itinerary.days.length <= 1) {
      setDeleteTarget(null);
      return;
    }
    let days = itinerary.days.filter((d) => d.id !== deleteTarget.id);
    days = normalizeDayNumbers(days);
    const nextActive = days.find((d) => d.dayNumber === deleteTarget.dayNumber) || days[Math.max(0, days.length - 1)];
    setItinerary({ ...itinerary, days });
    setActiveDayId(nextActive?.id || '');
    setDeleteTarget(null);
  };

  const handleDayDragEnd = (event: DragEndEvent) => {
    if (!itinerary) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = itinerary.days.findIndex((d) => d.id === active.id);
    const newIndex = itinerary.days.findIndex((d) => d.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const moved = arrayMove(itinerary.days, oldIndex, newIndex) as DayPlan[];
    const normalized = normalizeDayNumbers(moved);
    setItinerary({ ...itinerary, days: normalized });
    setActiveDayId(active.id as string);
  };

  const handleServiceDragEnd = (event: DragEndEvent) => {
    if (!itinerary) return;
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    let sourceDayIndex = -1;
    let sourceServiceIndex = -1;
    itinerary.days.forEach((day, dIdx) => {
      const sIdx = day.services.findIndex((s) => s.id === activeId);
      if (sIdx !== -1) {
        sourceDayIndex = dIdx;
        sourceServiceIndex = sIdx;
      }
    });
    if (sourceDayIndex === -1 || sourceServiceIndex === -1) return;

    let targetDayIndex = sourceDayIndex;
    let targetServiceIndex = -1;
    if (overId.startsWith('day-container-')) {
      const dayId = overId.replace('day-container-', '');
      targetDayIndex = itinerary.days.findIndex((d) => d.id === dayId);
      targetServiceIndex = itinerary.days[targetDayIndex]?.services.length ?? 0;
    } else {
      itinerary.days.forEach((day, dIdx) => {
        const sIdx = day.services.findIndex((s) => s.id === overId);
        if (sIdx !== -1) {
          targetDayIndex = dIdx;
          targetServiceIndex = sIdx;
        }
      });
    }
    if (targetDayIndex === -1) return;
    if (targetServiceIndex === -1) {
      targetServiceIndex = itinerary.days[targetDayIndex].services.length;
    }

    const days = itinerary.days.map((d) => ({ ...d, services: [...d.services] }));
    const sourceDay = days[sourceDayIndex];
    const targetDay = days[targetDayIndex];
    const [moved] = sourceDay.services.splice(sourceServiceIndex, 1);

    const insertIndex = Math.min(Math.max(targetServiceIndex, 0), targetDay.services.length);
    targetDay.services.splice(insertIndex, 0, moved);

    const updated = { ...itinerary, days };
    setItinerary(updated);
    setActiveDayId(targetDay.id);
  };

  const updateSummary = (patch: Partial<ItinerarySummary>) => {
    if (!itinerary) return;
    const merged = { ...getSummary(itinerary), ...patch };
    const updated = { ...itinerary, summary: merged };
    setItinerary(updated);
  };

  if (!itinerary) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F7F7]">
        <div className={`${cardClass} p-8 text-center`}>
          <p className="text-lg font-semibold text-gray-900 mb-2">Itinerary not found</p>
          <p className="text-sm text-gray-600 mb-4">Please go back to the itineraries list.</p>
          <button onClick={() => navigate('/itineraries')} className="px-4 py-2 bg-primary-500 text-white rounded-lg font-semibold shadow-sm hover:bg-primary-600">
            Back to Itineraries
          </button>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF]">
        <div className="text-center">
          <Icons.Map className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">Loading itinerary...</h3>
          <p className="mt-1 text-sm text-gray-500">Please wait while we load your itinerary.</p>
        </div>
      </div>
    );
  }

  const headerLine = useMemo(() => {
    const parts: string[] = [];
    if (headerMeta?.enquiryCode) parts.push(`Enquiry ${headerMeta.enquiryCode}`);
    if (headerMeta?.quotationId) parts.push(`Quotation ID ${headerMeta.quotationId}`);
    //if (itinerary.destinations.length) parts.push(`Destinations: ${itinerary.destinations.join(', ')}`);
    return parts.join(' | ');
  }, [headerMeta, itinerary.destinations]);

  return (
    
    <div className="flex h-full bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF] overflow-hidden">
      <main className="flex-1 h-full overflow-y-auto p-6 space-y-4">
        {/* Header */}
        <div className={`${cardClass} px-5 py-4 space-y-3`}>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Icons.Home size={14} />
                 <Link to={"/admin/itineraries"}> <span className="flex items-center gap-1 font-medium hover:text-primary-600">Home</span></Link>
                <Icons.ChevronRight size={14} className="text-gray-400" />
                {headerMeta?.enquiryCode ? (
                  <>
                    <span>Enquiries</span>
                    <Icons.ChevronRight size={14} className="text-gray-400" />
                    <span className="text-gray-900 font-semibold">{headerMeta.enquiryCode}</span>
                  </>
                ) : (
                  <>
                    <Link to={"/admin/itineraries"}> <span className="font-bold text-primary-600">Itineraries</span></Link> 
                    <Icons.ChevronRight size={14} className="text-gray-400" />
                    <span className="text-gray-900 font-semibold">{itinerary.name}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 flex-wrap">
  {isEditingTitle ? (
    <input
      autoFocus
      className="text-xl font-bold text-gray-900 bg-transparent border-b-2 border-primary-500 outline-none w-[300px]"
      value={itinerary.name}
      onChange={(e) => setItinerary({ ...itinerary, name: e.target.value })}
      onBlur={() => setIsEditingTitle(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') setIsEditingTitle(false);
        if (e.key === 'Escape') setIsEditingTitle(false);
      }}
    />
  ) : (
    <h1 
      className="text-xl font-bold text-gray-900 cursor-pointer hover:text-primary-600 flex items-center gap-2 group transition-colors"
      onClick={() => setIsEditingTitle(true)}
      title="Click to edit name"
    >
      {headerMeta?.quotationTitle || itinerary.name}
      {/* Assuming Icons.Edit exists in your Icons file. If not, you can remove this next line */}
      <Icons.Edit size={16} className="opacity-0 group-hover:opacity-100 text-gray-400" />
    </h1>
  )}
  
  {(headerMeta?.status || itinerary.status) && (
    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-primary-700 border border-orange-100">
      {headerMeta?.status || itinerary.status}
    </span>
  )}
</div>

<div className="flex items-center gap-2 mt-1">
  <span className="text-sm text-gray-500">Destinations:</span>
  {isEditingDestination ? (
    <input
      autoFocus
      className="text-sm font-medium text-gray-900 bg-transparent border-b border-primary-500 outline-none w-[220px]"
      value={itinerary.destinations?.[0] ?? ''}
      onChange={(e) => setItinerary({ ...itinerary, destinations: [e.target.value] })}
      onBlur={() => setIsEditingDestination(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') setIsEditingDestination(false);
        if (e.key === 'Escape') setIsEditingDestination(false);
      }}
    />
  ) : (
    <span
      className="text-sm font-medium text-gray-700 cursor-pointer hover:text-primary-600"
      onClick={() => setIsEditingDestination(true)}
      title="Click to edit destination"
    >
      {itinerary.destinations?.[0] || 'Unassigned'}
    </span>
  )}
</div>

              {headerLine && <p className="text-sm text-gray-600">{headerLine}</p>}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handlePreview}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50"
              >
                Preview / PDF
              </button>
              <button
                onClick={() => setExportOpen(true)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
              >
                <Icons.Export size={14} /> Export / Share
              </button>
              <button
                onClick={() => setAiDrawerOpen(true)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
              >
                <Icons.Star size={14} /> AI Itinerary Generator
              </button>
              <button onClick={saveItinerary} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
                Save Proposal
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Duration', value: `${itinerary.days.length} Days / ${Math.max(itinerary.days.length - 1, 0)} Nights`, icon: Icons.Calendar },
              { label: 'Pax', value: `${itinerary.pax.adults} Adults, ${itinerary.pax.children} Children`, icon: Icons.Users },
              { label: 'Validity', value: `Valid until ${itinerary.validUntil}`, icon: Icons.Clock },
              { label: 'Status', value: headerMeta?.status || itinerary.status, icon: Icons.Flag }
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="  bg-gray-50 border border-gray-100 rounded-xl p-4 flex flex-col min-[400px]:flex-row  items-center min-[400px]:items-start  gap-2 min-[400px]:gap-3 text-center min-[400px]:text-left " >
                  {/* Icon */}
                  <span className="p-2 rounded-lg bg-white text-primary-600 border border-gray-200 shadow-sm">
                    <Icon size={16} />
                  </span>

                  {/* Text */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase">
                      {stat.label}
                    </p>
                    <p className="text-sm font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-4">
          {/* Left column */}
          <div className="space-y-4">
            {/* Day selector */}
            <div className={`${cardClass} p-4 flex items-center gap-3 flex-wrap`}>
              <div className="flex items-center gap-2 flex-wrap flex-1">
                <button
                  onClick={() => setActiveDayId('summary')}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold border transition-all ${activeDayId === 'summary'
                      ? 'bg-orange-50 text-primary-700 border-orange-200 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  Summary
                </button>
                <button
                  onClick={() => setActiveDayId('all')}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold border transition-all ${viewingAll ? 'bg-orange-50 text-primary-700 border-orange-200 shadow-sm' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  All Days
                </button>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDayDragEnd}>
                  <SortableContext items={itinerary.days.map((d) => d.id)} strategy={horizontalListSortingStrategy}>
                    {itinerary.days.map((day) => (
                      <SortableDay
                        key={day.id}
                        day={day}
                        isActive={activeDayId === day.id}
                        onSelect={() => setActiveDayId(day.id)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
                <button
                  onClick={() => {
                    setNewDayTitle(`Day ${itinerary.days.length + 1} - New Day`);
                    setAddPosition('end');
                    setNewDayNotes('');
                    setAddDayOpen(true);
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-semibold border border-dashed border-gray-300 text-gray-600 hover:border-primary-300 hover:text-primary-600"
                >
                  + Add Day
                </button>
              </div>
              {onAttachExisting && (
                <button
                  onClick={onAttachExisting}
                  className="ml-auto px-3 py-2 rounded-lg text-sm font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Attach existing itinerary
                </button>
              )}
            </div>

            {/* Day content with cross-day drag & drop */}
            <div className={`${cardClass} p-5 space-y-4`}>
              {(() => {
                if (activeDayId === 'summary') {
                  const summary = getSummary(itinerary);
                  const numberField = (field: keyof ItinerarySummary) => (e: React.ChangeEvent<HTMLInputElement>) =>
                    updateSummary({ [field]: Number(e.target.value) || 0 });
                  const textField =
                    (field: keyof ItinerarySummary) => (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) =>
                      updateSummary({ [field]: e.target.value });
                  const summaryRows: {
                    label: string;
                    field: keyof ItinerarySummary;
                    placeholder: string;
                    costField?: keyof ItinerarySummary;
                    spanFull?: boolean;
                    icon?: keyof typeof Icons;
                  }[] = [
                      { label: 'Destination overview', field: 'destinationNotes', placeholder: 'Describe the destination vibe, seasonality, and highlights...', spanFull: true, icon: 'MapPin' },
                      { label: 'Sightseeing list', field: 'sightseeing', placeholder: 'Outline the top sights, activities, and experiences...', spanFull: true, icon: 'Activity', costField: 'markup' },
                      { label: 'Flight details', field: 'flights', placeholder: 'Airline, sector, baggage, fare type, timings...', costField: 'baseCost', icon: 'Plane' },
                      { label: 'Hotel options', field: 'hotelOptions', placeholder: 'Property names, room category, meal plan, location...', costField: 'taxes', icon: 'Hotel' },
                      { label: 'Transfer options', field: 'transfers', placeholder: 'Arrival/Departure transfers, inter-city transport, vehicle type...', costField: 'serviceFees', icon: 'Transfer' },
                      { label: 'Inclusions', field: 'inclusions', placeholder: 'Meals, transfers, guides, tickets, insurance...', spanFull: true, icon: 'CheckCircle' },
                      { label: 'Exclusions', field: 'exclusions', placeholder: 'Visa, city tax, tips, optional tours, personal expenses...', spanFull: true, icon: 'Warning' },
                      { label: 'Notes', field: 'otherNotes', placeholder: 'Special instructions, payment milestones, upgrade ideas...', spanFull: true, icon: 'FileText' }
                    ];
                  return (
                    <div className="space-y-4">
                      <div className="grid lg:grid-cols-[7fr_3fr] gap-4">
                        <div className="space-y-3 lg:col-span-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap bg-white border border-slate-100 rounded-xl px-4 py-3 shadow-sm">
                            <div className="flex items-center gap-2 text-sm text-gray-700 font-semibold">
                              <span className="px-2 py-1 rounded-full bg-orange-50 text-primary-700 border border-orange-100 text-xs">Summary Mode</span>
                              Craft a polished overview before day-wise details.
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">Currency</span>
                              <select
                                value={summary.costCurrency}
                                onChange={(e) => updateSummary({ costCurrency: e.target.value })}
                                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm focus:border-primary-300 focus:ring-2 focus:ring-orange-100"
                              >
                                {['INR', 'USD', 'EUR', 'AED'].map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3">
                            {summaryRows.map((item) => {
                              const hasCost = Boolean(item.costField);
                              const IconComp = item.icon ? Icons[item.icon] : null;
                              return (
                                <div
                                  key={item.label}
                                  className="bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-5 space-y-3"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                      {IconComp && (
                                        <span className="p-3 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                                          <IconComp size={18} />
                                        </span>
                                      )}
                                      <div>
                                        <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                                        <p className="text-xs text-gray-500">Tell a story that sells the idea.</p>
                                      </div>
                                    </div>
                                    {hasCost && (
                                      <div className="flex items-center gap-2 text-xs text-gray-600">
                                        <span className="font-semibold text-gray-700">Est. Cost</span>
                                        <div className="relative">
                                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                            {summary.costCurrency === 'INR' ? '₹' : '$'}
                                          </span>
                                          <input
                                            type="number"
                                            min={0}
                                            step="100"
                                            value={summary[item.costField!] ?? 0}
                                            onChange={numberField(item.costField!)}
                                            className="w-28 rounded-lg border border-gray-200 bg-white px-7 py-2 text-sm text-right focus:border-primary-300 focus:ring-2 focus:ring-orange-100"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="bg-slate-50 rounded-lg border border-slate-100 shadow-inner">
                                    <textarea
                                      className="w-full bg-transparent px-3 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-200 rounded-lg min-h-[90px]"
                                      value={summary[item.field] as string}
                                      onChange={textField(item.field)}
                                      placeholder={item.placeholder}
                                      rows={item.spanFull ? 4 : 3}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }
                const daysToRender = viewingAll ? itinerary.days : activeDay ? [activeDay] : [];
                const renderServiceCard = (day: DayPlan, srv: ServiceItem, idx: number, readOnly: boolean) => {
                  const Icon = SERVICE_ICONS[srv.type];
                  const total = getServiceTotal(srv);
                  const expanded = expandedCostId === srv.id;
                  const last = idx === day.services.length - 1;
                  const singleImage = (srv as any).imageUrl as string | undefined;
                  const galleryImages = srv.imageUrls ?? (singleImage ? [singleImage] : []);

                  const cardBody = (
                    <div className="relative pl-10">
                      <div className="absolute left-4 top-0 bottom-0">
                        <div className="flex flex-col items-center h-full">
                          <span className="p-2 rounded-full bg-orange-50 text-primary-600 border border-orange-100 shadow-sm">
                            <Icon size={16} />
                          </span>
                          {!last && <span className="flex-1 w-px bg-gray-200 mt-1"></span>}
                        </div>
                      </div>
                      <div className="ml-2 border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                        <div className="flex justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded-full bg-orange-50 text-primary-700 text-[11px] font-semibold border border-orange-100">
                                {SERVICE_LABELS[srv.type]}
                              </span>
                              {srv.vendor && <span className="text-xs text-gray-500">{"\u2022 "}{srv.vendor}</span>}
                            </div>
                            <p className="text-sm font-bold text-gray-900">{srv.title}</p>
                            {srv.description && <p className="text-sm text-gray-600 mt-0.5">{srv.description}</p>}
                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
                              {srv.time && (
                                <span className="flex items-center gap-1">
                                  <Icons.Clock size={12} /> {srv.time}
                                </span>
                              )}
                              {srv.location && (
                                <span className="flex items-center gap-1">
                                  <Icons.Map size={12} /> {srv.location}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Total</p>
                            <p className="text-lg font-bold text-gray-900">${total.toFixed(2)}</p>
                            {!readOnly && (
                              <button
                                onClick={() => setExpandedCostId(expanded ? null : srv.id)}
                                className="text-xs text-primary-600 hover:underline mt-1"
                              >
                                {expanded ? 'Hide cost' : 'Edit cost'}
                              </button>
                            )}
                          </div>
                        </div>

                        {galleryImages.length > 0 && (
                          <div className="mt-3 relative">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold text-gray-600">Gallery</span>
                              {galleryImages.length > 5 && (
                                <div className="flex items-center gap-2 text-xs">
                                  <button
                                    onClick={() => scrollGallery(srv.id, -200)}
                                    className="p-1 rounded-md border border-gray-200 bg-white hover:bg-gray-50"
                                  >
                                    <Icons.ChevronLeft size={14} />
                                  </button>
                                  <button
                                    onClick={() => scrollGallery(srv.id, 200)}
                                    className="p-1 rounded-md border border-gray-200 bg-white hover:bg-gray-50"
                                  >
                                    <Icons.ChevronRight size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                            <div
                              ref={(node) => (galleryRefs.current[srv.id] = node)}
                              className="flex gap-3 overflow-x-auto pb-2"
                              style={{ scrollSnapType: 'x mandatory' }}
                            >
                              {galleryImages.map((url, idx) => (
                                <div
                                  key={idx}
                                  className="min-w-[120px] max-w-[120px] h-24 rounded-xl overflow-hidden border border-gray-100 bg-gray-50"
                                  style={{ scrollSnapAlign: 'start' }}
                                >
                                  <img src={url} alt={srv.title} className="w-full h-full object-cover" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {!expanded && (
                          <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-gray-600">
                            <div>Adult: ${srv.cost.sellingAdult.toFixed(2)}</div>
                            <div>Child: ${srv.cost.sellingChild.toFixed(2)}</div>
                            <div>Total: ${total.toFixed(2)}</div>
                          </div>
                        )}

                        {expanded && !readOnly && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100 space-y-2">
                            <div className="grid grid-cols-3 gap-3">
                              <label className="text-xs text-gray-600 font-semibold">
                                Base Cost
                                <input
                                  type="number"
                                  value={srv.cost.base}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { base: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Tax %
                                <input
                                  type="number"
                                  value={srv.cost.taxPercent}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { taxPercent: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Markup %
                                <input
                                  type="number"
                                  value={srv.cost.markupPercent}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { markupPercent: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Selling / Adult
                                <input
                                  type="number"
                                  value={srv.cost.sellingAdult}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { sellingAdult: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Selling / Child
                                <input
                                  type="number"
                                  value={srv.cost.sellingChild}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { sellingChild: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Adults
                                <input
                                  type="number"
                                  value={srv.cost.adults}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { adults: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <label className="text-xs text-gray-600 font-semibold">
                                Children
                                <input
                                  type="number"
                                  value={srv.cost.children}
                                  onChange={(e) => updateServiceCost(day.id, srv.id, { children: Number(e.target.value) })}
                                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                                />
                              </label>
                              <div className="text-xs text-gray-700 font-semibold flex items-end">Total: ${total.toFixed(2)}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );

                  if (readOnly) return cardBody;
                  return <SortableServiceCard key={srv.id} service={srv}>{cardBody}</SortableServiceCard>;
                };

                const renderDay = (day: DayPlan) => {
                  const readOnly = viewingAll;
                  return (
                    <div key={day.id} className="space-y-4">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Day {day.dayNumber}</p>
                          <h3 className="text-xl font-bold text-gray-900">{day.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{day.date}</p>
                        </div>
                        {!readOnly && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setDuplicateTarget({ id: day.id, source: day });
                                setDupPosition('after');
                                setNewDayTitle(`Day ${day.dayNumber + 1} - Copy of ${day.title}`);
                              }}
                              className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                              title="Duplicate day"
                            >
                              <Icons.Copy size={16} />
                            </button>
                            <button
                              onClick={() => deleteDay(day.id)}
                              className="p-2 rounded-lg bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                              title="Delete day"
                              disabled={itinerary.days.length <= 1}
                            >
                              <Icons.Delete size={16} />
                            </button>
                          </div>
                        )}
                      </div>

                      <DroppableDayArea dayId={day.id}>
                        {!readOnly ? (
                          <SortableContext items={day.services.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                            <div className="space-y-3">
                              {day.services.map((srv, idx) => renderServiceCard(day, srv, idx, readOnly))}
                            </div>
                          </SortableContext>
                        ) : (
                          <div className="space-y-3">
                            {day.services.map((srv, idx) => (
                              <React.Fragment key={srv.id}>{renderServiceCard(day, srv, idx, true)}</React.Fragment>
                            ))}
                          </div>
                        )}

                        {day.services.length === 0 && (
                          <div className="p-6 text-center text-gray-600 bg-gray-50 border border-gray-100 rounded-xl">
                            <p className="text-sm font-semibold text-gray-900 mb-2">No services added for this day.</p>
                            {!readOnly && (
                              <button
                                onClick={() => openAddServiceDrawer(day.id)}
                                className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
                              >
                                + Add Service
                              </button>
                            )}
                          </div>
                        )}
                      </DroppableDayArea>

                      {!readOnly && (
                        <div className="mt-4 border border-dashed border-gray-300 rounded-xl p-4 bg-gray-50 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">Add a new service</p>
                            <p className="text-xs text-gray-600">Hotels, flights, activities, transfers, meals and more.</p>
                          </div>
                          <button
                            onClick={() => openAddServiceDrawer(day.id)}
                            className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
                          >
                            + Add Service
                          </button>
                        </div>
                      )}
                    </div>
                  );
                };

                if (!daysToRender.length) {
                  return (
                    <div className="p-8 text-center text-gray-600">
                      <p className="text-lg font-semibold text-gray-900 mb-2">No days added yet</p>
                      <p className="text-sm text-gray-500 mb-4">Start by adding the first day of the itinerary.</p>
                      <button onClick={() => addDay('end')} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
                        + Add Day
                      </button>
                    </div>
                  );
                }

                return (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleServiceDragEnd}>
                    {daysToRender.map(renderDay)}
                  </DndContext>
                );
              })()}
            </div>

          </div>

          <ItineraryCostSummary itinerary={{ pax: itinerary.pax, days: itinerary.days, summary: itinerary.summary }} />
        </div>
      </main>

      {/* Add Day Modal */}
      {addDayOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Add New Day</h3>
                <p className="text-xs text-gray-500">Insert a new day into this itinerary</p>
              </div>
              <button onClick={() => setAddDayOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icons.Close size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-600">Position</p>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="radio" checked={addPosition === 'end'} onChange={() => setAddPosition('end')} className="text-primary-500" />
                    Add at the end
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="radio" checked={addPosition === 'after'} onChange={() => setAddPosition('after')} className="text-primary-500" />
                    Insert after current
                  </label>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600 font-semibold">Day title</label>
                <input
                  value={newDayTitle}
                  onChange={(e) => setNewDayTitle(e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="Day X - ..."
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 font-semibold">Notes (optional)</label>
                <textarea
                  value={newDayNotes}
                  onChange={(e) => setNewDayNotes(e.target.value)}
                  rows={3}
                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="Add quick notes for this day"
                />
              </div>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
              <button onClick={() => setAddDayOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleConfirmAddDay} className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600">
                Add Day
              </button>
            </div>
          </div>
        </div>
      )}

      <AIDayPlannerDrawer
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        itinerary={itinerary}
        onApplySuggestion={handleApplyAiSuggestions}
      />
      <ItineraryExportBuilder open={exportOpen} onClose={() => setExportOpen(false)} itinerary={itinerary} />

      {/* Duplicate Day Modal */}
      {duplicateTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Duplicate Day</h3>
                <p className="text-xs text-gray-500">Copy Day {duplicateTarget.source.dayNumber} — {duplicateTarget.source.title}</p>
              </div>
              <button onClick={() => setDuplicateTarget(null)} className="text-gray-400 hover:text-gray-600">
                <Icons.Close size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-600">Position</p>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="radio" checked={dupPosition === 'after'} onChange={() => setDupPosition('after')} className="text-primary-500" />
                    Insert after this day
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="radio" checked={dupPosition === 'end'} onChange={() => setDupPosition('end')} className="text-primary-500" />
                    Add at the end
                  </label>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600 font-semibold">New day title</label>
                <input
                  value={newDayTitle}
                  onChange={(e) => setNewDayTitle(e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="Day copy title"
                />
              </div>
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
              <button onClick={() => setDuplicateTarget(null)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleConfirmDuplicate} className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600">
                Duplicate Day
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Day Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Day</h3>
                <p className="text-xs text-gray-500">Delete Day {deleteTarget.dayNumber} — {deleteTarget.title}</p>
              </div>
              <button onClick={() => setDeleteTarget(null)} className="text-gray-400 hover:text-gray-600">
                <Icons.Close size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-sm text-gray-700">Are you sure you want to delete this day? All services in this day will be removed.</p>
              {itinerary.days.length <= 1 && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                  You must have at least one day in the itinerary. Delete is disabled.
                </p>
              )}
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-2 bg-gray-50">
              <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button
                disabled={itinerary.days.length <= 1}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                Delete Day
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add Service Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/30" onClick={handleCloseDrawer} />
          <div className="w-full md:w-[40vw] md:max-w-[40vw] bg-white h-full shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Add Service</p>
                <p className="text-lg font-bold text-gray-900">
                  Add Service to {activeDay ? `Day ${activeDay.dayNumber}` : itinerary.days[0] ? `Day ${itinerary.days[0].dayNumber}` : 'Day'}
                </p>
              </div>
              <button onClick={handleCloseDrawer} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
                <Icons.Close size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {(['api', 'master', 'ai', 'details'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setDrawerTab(tab)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${drawerTab === tab ? 'bg-orange-50 text-primary-700 border-orange-200' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                >
                  {tab === 'api'
                    ? 'From API'
                    : tab === 'master'
                    ? 'From Master'
                    : tab === 'ai'
                    ? 'From AI'
                    : 'Manual Entry'}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="text-xs text-gray-600 font-semibold mb-1 block">Service Type</label>
              <select
                value={drawerTab === 'master' ? drawerMasterCategory : drawerType}
                onChange={(e) => {
                  if (drawerTab === 'master') {
                    setDrawerMasterCategory(e.target.value as MasterCategoryKey);
                  } else {
                    setDrawerType(e.target.value as ServiceType);
                  }
                }}
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
              >
                {drawerTab === 'master'
                  ? MASTER_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))
                  : [
                      { value: 'activity', label: 'Activity' },
                      { value: 'flight', label: 'Flight' },
                      { value: 'hotel', label: 'Lodging / Hotel' },
                      { value: 'car', label: 'Car Rental' },
                      { value: 'concert', label: 'Concert' },
                      { value: 'cruise', label: 'Cruise' },
                      { value: 'directions', label: 'Directions' },
                      { value: 'ferry', label: 'Ferry' },
                      { value: 'map', label: 'Map' },
                      { value: 'meeting', label: 'Meeting' },
                      { value: 'note', label: 'Note' },
                      { value: 'parking', label: 'Parking' },
                      { value: 'rail', label: 'Rail' },
                      { value: 'restaurant', label: 'Restaurant' },
                      { value: 'theater', label: 'Theater' },
                      { value: 'tour', label: 'Tour' },
                      { value: 'transfer', label: 'Transfer / Transportation' },
                      { value: 'meal', label: 'Meal' },
                      { value: 'other', label: 'Other' }
                    ].map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
              </select>
            </div>

            {drawerTab === 'api' && (
              <div className="space-y-6">
                {drawerType === 'hotel' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Destination"
                        value={hotelForm.destination}
                        onChange={(e) => setHotelForm((p) => ({ ...p, destination: e.target.value }))}
                      />
                      <input
                        type="date"
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={hotelForm.checkIn}
                        onChange={(e) => setHotelForm((p) => ({ ...p, checkIn: e.target.value }))}
                      />
                      <input
                        type="date"
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={hotelForm.checkOut}
                        onChange={(e) => setHotelForm((p) => ({ ...p, checkOut: e.target.value }))}
                      />
                      <input
                        type="number"
                        min={1}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Adults"
                        value={hotelForm.adults}
                        onChange={(e) => setHotelForm((p) => ({ ...p, adults: Number(e.target.value) || 0 }))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Children"
                        value={hotelForm.children}
                        onChange={(e) => setHotelForm((p) => ({ ...p, children: Number(e.target.value) || 0 }))}
                      />
                      <input
                        type="number"
                        min={1}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Rooms"
                        value={hotelForm.rooms}
                        onChange={(e) => setHotelForm((p) => ({ ...p, rooms: Number(e.target.value) || 1 }))}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={handleHotelSearch}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
                        disabled={hotelLoading}
                      >
                        {hotelLoading ? 'Searching…' : 'Search Hotels'}
                      </button>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={() => {
                            setHotelForm({
                              destination: '',
                              checkIn: '',
                              checkOut: '',
                              adults: itinerary?.pax.adults ?? 2,
                              children: itinerary?.pax.children ?? 0,
                              rooms: 1
                            });
                            setHotelParams(null);
                            setHotelData(null);
                            setHotelError(null);
                          }}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => {
                            setHotelData({ results: mockHotelResults, page: 1, totalPages: 1, usedMock: true });
                            setHotelError(null);
                          }}
                          className="text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          Use mock data
                        </button>
                      </div>
                    </div>
                    {hotelError && (
                      <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg flex items-center justify-between">
                        <span>{hotelError}</span>
                        <button onClick={fetchHotels} className="underline text-xs">
                          Retry
                        </button>
                      </div>
                    )}
                    <div className="space-y-3">
                      {hotelLoading &&
                        Array.from({ length: 3 }).map((_, idx) => (
                          <div key={idx} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
                        ))}
                      {!hotelLoading &&
                        hotelData?.results?.map((hotel) => (
                          <div key={hotel.id} className="border border-gray-200 rounded-lg p-3 flex gap-3">
                            {hotel.thumbnailUrl && <img src={hotel.thumbnailUrl} className="w-16 h-16 rounded-lg object-cover" />}
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-900">{hotel.name}</p>
                              <p className="text-xs text-gray-600">{hotel.location}</p>
                              {hotel.starRating && <p className="text-xs text-amber-600">★ {hotel.starRating}</p>}
                              <p className="text-xs text-gray-500 mt-1">
                                From {hotel.currency} {hotel.basePrice} • {hotel.provider}
                              </p>
                            </div>
                            <button
                              onClick={() => addHotelResultToDay(hotel)}
                              className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 h-min"
                            >
                              Add to Day
                            </button>
                          </div>
                        ))}
                      {!hotelLoading && hotelData && hotelData.results.length === 0 && (
                        <p className="text-sm text-gray-600">No hotels found. Adjust filters and try again.</p>
                      )}
                    </div>
                    {hotelData?.totalPages && hotelData.totalPages > 1 && (
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={hotelPage <= 1}
                          onClick={() => setHotelPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        <span>
                          Page {hotelPage} of {hotelData.totalPages}
                        </span>
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={hotelPage >= hotelData.totalPages}
                          onClick={() => setHotelPage((p) => Math.min(hotelData.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {drawerType === 'flight' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Origin (city or IATA)"
                        value={flightForm.origin}
                        onChange={(e) => setFlightForm((p) => ({ ...p, origin: e.target.value }))}
                      />
                      <input
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Destination (city or IATA)"
                        value={flightForm.destination}
                        onChange={(e) => setFlightForm((p) => ({ ...p, destination: e.target.value }))}
                      />
                      <input
                        type="date"
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={flightForm.departureDate}
                        onChange={(e) => setFlightForm((p) => ({ ...p, departureDate: e.target.value }))}
                      />
                      <input
                        type="date"
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={flightForm.returnDate}
                        onChange={(e) => setFlightForm((p) => ({ ...p, returnDate: e.target.value }))}
                      />
                      <input
                        type="number"
                        min={1}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Adults"
                        value={flightForm.adults}
                        onChange={(e) => setFlightForm((p) => ({ ...p, adults: Number(e.target.value) || 0 }))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Children"
                        value={flightForm.children}
                        onChange={(e) => setFlightForm((p) => ({ ...p, children: Number(e.target.value) || 0 }))}
                      />
                      <select
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={flightForm.cabinClass}
                        onChange={(e) => setFlightForm((p) => ({ ...p, cabinClass: e.target.value }))}
                      >
                        <option value="economy">Economy</option>
                        <option value="premium">Premium</option>
                        <option value="business">Business</option>
                        <option value="first">First</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={handleFlightSearch}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
                        disabled={flightLoading}
                      >
                        {flightLoading ? 'Searching…' : 'Search Flights'}
                      </button>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={() => {
                            setFlightForm({
                              origin: '',
                              destination: '',
                              departureDate: '',
                              returnDate: '',
                              adults: itinerary?.pax.adults ?? 2,
                              children: itinerary?.pax.children ?? 0,
                              cabinClass: 'economy'
                            });
                            setFlightParams(null);
                            setFlightData(null);
                            setFlightError(null);
                          }}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => {
                            setFlightData({ results: mockFlightResults, page: 1, totalPages: 1, usedMock: true });
                            setFlightError(null);
                          }}
                          className="text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          Use mock data
                        </button>
                      </div>
                    </div>
                    {flightError && (
                      <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg flex items-center justify-between">
                        <span>{flightError}</span>
                        <button onClick={fetchFlights} className="underline text-xs">
                          Retry
                        </button>
                      </div>
                    )}
                    <div className="space-y-3">
                      {flightLoading &&
                        Array.from({ length: 3 }).map((_, idx) => <div key={idx} className="h-20 bg-gray-100 rounded-lg animate-pulse" />)}
                      {!flightLoading &&
                        flightData?.results?.map((flight) => (
                          <div key={flight.id} className="border border-gray-200 rounded-lg p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-gray-900">
                                  {flight.carrier} {flight.flightNumber}
                                </p>
                                <p className="text-xs text-gray-600">
                                  {flight.origin} → {flight.destination}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {flight.departureTime} - {flight.arrivalTime} • {flight.duration} •{' '}
                                  {flight.stops ? `${flight.stops} stop(s)` : 'Non-stop'}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {flight.currency} {flight.basePrice} • {flight.provider}
                                </p>
                              </div>
                              <button
                                onClick={() => addFlightResultToDay(flight)}
                                className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 h-min"
                              >
                                Add to Day
                              </button>
                            </div>
                          </div>
                        ))}
                      {!flightLoading && flightData && flightData.results.length === 0 && (
                        <p className="text-sm text-gray-600">No flights found. Adjust filters and try again.</p>
                      )}
                    </div>
                    {flightData?.totalPages && flightData.totalPages > 1 && (
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={flightPage <= 1}
                          onClick={() => setFlightPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        <span>
                          Page {flightPage} of {flightData.totalPages}
                        </span>
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={flightPage >= flightData.totalPages}
                          onClick={() => setFlightPage((p) => Math.min(flightData.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {drawerType === 'activity' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Destination"
                        value={activityForm.destination}
                        onChange={(e) => setActivityForm((p) => ({ ...p, destination: e.target.value }))}
                      />
                      <input
                        type="date"
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={activityForm.date}
                        onChange={(e) => setActivityForm((p) => ({ ...p, date: e.target.value }))}
                      />
                      <select
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        value={activityForm.category}
                        onChange={(e) => setActivityForm((p) => ({ ...p, category: e.target.value }))}
                      >
                        {['Sightseeing', 'Adventure', 'Cultural', 'Kids', 'Nightlife'].map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        placeholder="Pax"
                        value={activityForm.pax}
                        onChange={(e) => setActivityForm((p) => ({ ...p, pax: Number(e.target.value) || 0 }))}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={handleActivitySearch}
                        className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
                        disabled={activityLoading}
                      >
                        {activityLoading ? 'Searching…' : 'Search Activities'}
                      </button>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={() => {
                            setActivityForm({
                              destination: '',
                              date: '',
                              category: 'Sightseeing',
                              pax: (itinerary?.pax.adults ?? 2) + (itinerary?.pax.children ?? 0)
                            });
                            setActivityParams(null);
                            setActivityData(null);
                            setActivityError(null);
                          }}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => {
                            setActivityData({ results: mockActivityResults, page: 1, totalPages: 1, usedMock: true });
                            setActivityError(null);
                          }}
                          className="text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          Use mock data
                        </button>
                      </div>
                    </div>
                    {activityError && (
                      <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg flex items-center justify-between">
                        <span>{activityError}</span>
                        <button onClick={fetchActivities} className="underline text-xs">
                          Retry
                        </button>
                      </div>
                    )}
                    <div className="space-y-3">
                      {activityLoading &&
                        Array.from({ length: 3 }).map((_, idx) => <div key={idx} className="h-20 bg-gray-100 rounded-lg animate-pulse" />)}
                      {!activityLoading &&
                        activityData?.results?.map((activity) => (
                          <div key={activity.id} className="border border-gray-200 rounded-lg p-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-gray-900">{activity.title}</p>
                                <p className="text-xs text-gray-600">{activity.location}</p>
                                {activity.category && <p className="text-xs text-primary-600">{activity.category}</p>}
                                <p className="text-xs text-gray-500 mt-1">
                                  {activity.currency} {activity.basePrice} • {activity.provider}
                                </p>
                              </div>
                              <button
                                onClick={() => addActivityResultToDay(activity)}
                                className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 h-min"
                              >
                                Add to Day
                              </button>
                            </div>
                          </div>
                        ))}
                      {!activityLoading && activityData && activityData.results.length === 0 && (
                        <p className="text-sm text-gray-600">No activities found. Adjust filters and try again.</p>
                      )}
                    </div>
                    {activityData?.totalPages && activityData.totalPages > 1 && (
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={activityPage <= 1}
                          onClick={() => setActivityPage((p) => Math.max(1, p - 1))}
                        >
                          Prev
                        </button>
                        <span>
                          Page {activityPage} of {activityData.totalPages}
                        </span>
                        <button
                          className="px-2 py-1 border rounded-lg disabled:opacity-50"
                          disabled={activityPage >= activityData.totalPages}
                          onClick={() => setActivityPage((p) => Math.min(activityData.totalPages, p + 1))}
                        >
                          Next
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {!['hotel', 'flight', 'activity'].includes(drawerType) && (
                  <p className="text-sm text-gray-600">
                    API search is available for hotels, flights, and activities. For other service types, please use the Master or AI tabs.
                  </p>
                )}
              </div>
            )}

            {drawerTab === 'master' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                    placeholder="Search name/city/tag"
                    value={masterSearchQuery}
                    onChange={(e) => setMasterSearchQuery(e.target.value)}
                  />
                  <select
                    className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm"
                    value={masterCategoryFilter}
                    onChange={(e) => setMasterCategoryFilter(e.target.value)}
                  >
                    <option value="all">All {MASTER_CATEGORY_OPTIONS.find((opt) => opt.value === drawerMasterCategory)?.label || 'Options'}</option>
                    {MASTER_SUB_CATEGORY_OPTIONS[drawerMasterCategory as MasterCategoryKey]?.map((subcats) => (
                      <option key={subcats} value={subcats}>
                        {subcats}
                      </option>
                    ))}
                  </select>
                </div>
                {masterLoading && (
                  <div className="space-y-2">
                    <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
                    <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
                    <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
                  </div>
                )}
                {!masterLoading && masterError && (
                  <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">
                    {masterError}
                  </div>
                )}
                <div className="space-y-3">
                  {!masterLoading && !masterError && (() => {
                    const filtered = uniqueMasterItems.filter((r) => {
                      const searchLower = masterSearchQuery.toLowerCase();
                      const matchesSearch = !searchLower ||
                        (r.name || '').toLowerCase().includes(searchLower) ||
                        getMasterLocation(r).toLowerCase().includes(searchLower) ||
                        getMasterDescription(r).toLowerCase().includes(searchLower) ||
                        getMasterSummary(r).toLowerCase().includes(searchLower);
                      const matchesSubCategory = masterCategoryFilter === 'all' ||
                        (r.name || '').toLowerCase().includes(masterCategoryFilter.toLowerCase()) ||
                        getMasterDescription(r).toLowerCase().includes(masterCategoryFilter.toLowerCase()) ||
                        getMasterSummary(r).toLowerCase().includes(masterCategoryFilter.toLowerCase());
                      return matchesSearch && matchesSubCategory;
                    });
                    console.log('[ItineraryBuilder] Filtered result:', { 
                      totalItems: uniqueMasterItems.length,
                      filteredCount: filtered.length,
                      masterSearchQuery,
                      masterCategoryFilter,
                      masterSubCategoryFilter
                    });
                    return filtered;
                  })().map((item) => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{item.name || getMasterRaw(item).name || (item as any).category?.label || 'Master item'}</p>
                        <p className="text-xs text-gray-600">
                          {getMasterLocation(item)}
                          {getMasterSummary(item) ? ` · ${getMasterSummary(item)}` : ''}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Base: ${getMasterBasePrice(item)}</p>
                      </div>
                      <button
                        onClick={() => addFromMaster(item)}
                        className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600"
                      >
                        Add to Day
                      </button>
                    </div>
                  ))}
                  {!masterLoading && !masterError && masterItems.filter((r) => {
                    const categoryKey = (r as any).category?.key;
                    return categoryKey === drawerMasterCategory;
                  }).length === 0 && (
                    <p className="text-sm text-gray-600">No master items match your filters.</p>
                  )}
                </div>
              </div>
            )}

            {drawerTab === 'ai' && (
              <div className="space-y-4">
                {/* TEMPORARY: AI suggestions input and display
                    TODO: Adapt UI for custom AI agent integration */}
                <textarea
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  rows={3}
                  placeholder="Describe what you want to add for this day..."
                  value={aiUserInput}
                  onChange={(e) => setAiUserInput(e.target.value)}
                />
                <div className="flex flex-wrap gap-2 text-xs">
                  {/* TEMPORARY: Predefined suggestion chips
                      TODO: Make dynamic based on custom AI agent capabilities */}
                  {['Suggest a morning activity', 'Suggest a full-day sightseeing', 'Suggest a romantic dinner'].map((chip) => (
                    <span
                      key={chip}
                      className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200 cursor-pointer hover:bg-gray-200"
                      onClick={() => setAiUserInput(chip)}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <button
                  className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleGenerateAiSuggestions}
                  disabled={aiLoading || !aiUserInput.trim()}
                >
                  {aiLoading ? 'Generating...' : 'Generate Suggestions'}
                </button>
                {aiError && (
                  <p className="text-xs text-red-600">{aiError}</p>
                )}
                <div className="space-y-3">
                  {/* TEMPORARY: AI suggestions display
                      TODO: Adapt rendering for custom AI agent response format */}
                  {Array.isArray(aiSuggestions) && aiSuggestions.length > 0 && aiSuggestions.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                          <p className="text-xs text-gray-600">{item.description}</p>
                          <p className="text-xs text-gray-500 mt-1">{item.time_string}</p>
                          <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded mt-1">
                            {item.type}
                          </span>
                        </div>
                        <button
                          onClick={() => addFromAi(item)}
                          className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600 ml-2"
                        >
                          Add to Day
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {drawerTab === 'details' && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-900">Manual service entry</p>
                  <p className="text-xs text-gray-500">Enter details directly without running a search.</p>
                </div>

                {!drawerType && (
                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center">
                    <p className="text-sm font-semibold text-gray-800">Select activity</p>
                    <p className="text-xs text-gray-500 mt-1">Choose a service type to load relevant form fields.</p>
                  </div>
                )}

                {drawerType === 'flight' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Airline
                      <input
                        value={manualForm.airline}
                        onChange={(e) => setManualForm((p) => ({ ...p, airline: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="IndiGo / Emirates / Air India"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Flight Number
                      <input
                        value={manualForm.flightNumber}
                        onChange={(e) => setManualForm((p) => ({ ...p, flightNumber: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="6E 512"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      From
                      <input
                        value={manualForm.fromLocation}
                        onChange={(e) => setManualForm((p) => ({ ...p, fromLocation: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="DEL"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      To
                      <input
                        value={manualForm.toLocation}
                        onChange={(e) => setManualForm((p) => ({ ...p, toLocation: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="DPS"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Departure Date
                      <input
                        type="date"
                        value={manualForm.departureDate}
                        onChange={(e) => setManualForm((p) => ({ ...p, departureDate: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Departure Time
                      <input
                        value={manualForm.departureTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, departureTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="08:30 AM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Arrival Time
                      <input
                        value={manualForm.arrivalTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, arrivalTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="02:10 PM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Cabin Class
                      <select
                        value={manualForm.cabinClass}
                        onChange={(e) => setManualForm((p) => ({ ...p, cabinClass: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      >
                        <option value="">Select cabin class</option>
                        <option value="Economy">Economy</option>
                        <option value="Premium Economy">Premium Economy</option>
                        <option value="Business">Business</option>
                        <option value="First">First</option>
                      </select>
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Terminal
                      <input
                        value={manualForm.terminal}
                        onChange={(e) => setManualForm((p) => ({ ...p, terminal: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="T3"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      PNR
                      <input
                        value={manualForm.pnr}
                        onChange={(e) => setManualForm((p) => ({ ...p, pnr: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="ABC123"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Baggage
                      <input
                        value={manualForm.baggage}
                        onChange={(e) => setManualForm((p) => ({ ...p, baggage: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="20kg + 7kg"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Supplier / consolidator"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Custom title (optional)
                      <input
                        value={manualForm.title}
                        onChange={(e) => setManualForm((p) => ({ ...p, title: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Optional override title"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[72px]"
                        placeholder="Fare rules, stop info, special notes..."
                      />
                    </label>
                  </div>
                )}

                {(drawerType === 'hotel' || drawerType === 'lodging') && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Hotel Name
                      <input
                        value={manualForm.propertyName}
                        onChange={(e) => setManualForm((p) => ({ ...p, propertyName: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Property name"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Room Type
                      <input
                        value={manualForm.roomType}
                        onChange={(e) => setManualForm((p) => ({ ...p, roomType: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Deluxe / Suite / Villa"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Check-in Date
                      <input
                        type="date"
                        value={manualForm.checkInDate}
                        onChange={(e) => setManualForm((p) => ({ ...p, checkInDate: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Check-in Time
                      <input
                        value={manualForm.checkInTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, checkInTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="2:00 PM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Check-out Date
                      <input
                        type="date"
                        value={manualForm.checkOutDate}
                        onChange={(e) => setManualForm((p) => ({ ...p, checkOutDate: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Check-out Time
                      <input
                        value={manualForm.checkOutTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, checkOutTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="11:00 AM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Meal Plan
                      <input
                        value={manualForm.mealPlan}
                        onChange={(e) => setManualForm((p) => ({ ...p, mealPlan: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Breakfast / MAP / AP"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Supplier / DMC"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Location
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Address / area"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[72px]"
                        placeholder="Room inclusions, cancellation policy, child policy..."
                      />
                    </label>
                  </div>
                )}

                {EXPERIENCE_TYPES.includes(drawerType) && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Experience Title
                      <input
                        value={manualForm.activityName}
                        onChange={(e) => setManualForm((p) => ({ ...p, activityName: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder={`${SERVICE_LABELS[drawerType]} title`}
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Date
                      <input
                        type="date"
                        value={manualForm.activityDate}
                        onChange={(e) => setManualForm((p) => ({ ...p, activityDate: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Time
                      <input
                        value={manualForm.time}
                        onChange={(e) => setManualForm((p) => ({ ...p, time: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="10:00 AM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Duration
                      <input
                        value={manualForm.duration}
                        onChange={(e) => setManualForm((p) => ({ ...p, duration: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="3 hours"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Meeting Point
                      <input
                        value={manualForm.meetingPoint}
                        onChange={(e) => setManualForm((p) => ({ ...p, meetingPoint: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Hotel lobby / ticket gate"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Activity partner"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Location
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Venue / city"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Inclusions
                      <textarea
                        value={manualForm.inclusions}
                        onChange={(e) => setManualForm((p) => ({ ...p, inclusions: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Guide, tickets, transfers, meal, etc."
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Any additional details for this experience"
                      />
                    </label>
                  </div>
                )}

                {TRANSPORT_TYPES.includes(drawerType) && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Service Title
                      <input
                        value={manualForm.title}
                        onChange={(e) => setManualForm((p) => ({ ...p, title: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder={`${SERVICE_LABELS[drawerType]} service`}
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vehicle / Class
                      <input
                        value={manualForm.vehicleType}
                        onChange={(e) => setManualForm((p) => ({ ...p, vehicleType: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="SUV / Sedan / Coach / Premium"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Pickup Location
                      <input
                        value={manualForm.pickupLocation}
                        onChange={(e) => setManualForm((p) => ({ ...p, pickupLocation: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Airport / Hotel / Station"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Drop Location
                      <input
                        value={manualForm.dropLocation}
                        onChange={(e) => setManualForm((p) => ({ ...p, dropLocation: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Hotel / Venue"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Pickup Time
                      <input
                        value={manualForm.pickupTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, pickupTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="09:00 AM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Ref Number
                      <input
                        value={manualForm.transportNumber}
                        onChange={(e) => setManualForm((p) => ({ ...p, transportNumber: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Vehicle number / booking ref"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Transport partner"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Location (optional)
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Optional display location"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Driver details, stopovers, route notes..."
                      />
                    </label>
                  </div>
                )}

                {DINING_TYPES.includes(drawerType) && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Venue Name
                      <input
                        value={manualForm.venueName}
                        onChange={(e) => setManualForm((p) => ({ ...p, venueName: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Restaurant / dining venue"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Meal Type
                      <input
                        value={manualForm.mealType}
                        onChange={(e) => setManualForm((p) => ({ ...p, mealType: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Breakfast / Lunch / Dinner"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Cuisine
                      <input
                        value={manualForm.cuisine}
                        onChange={(e) => setManualForm((p) => ({ ...p, cuisine: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Indian / Thai / Continental"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Reservation Time
                      <input
                        value={manualForm.reservationTime}
                        onChange={(e) => setManualForm((p) => ({ ...p, reservationTime: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="07:30 PM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Location
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Area / address"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Restaurant partner"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Menu highlights, dietary notes, reservation policy..."
                      />
                    </label>
                  </div>
                )}

                {drawerType === 'meeting' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Meeting Title
                      <input
                        value={manualForm.meetingTitle}
                        onChange={(e) => setManualForm((p) => ({ ...p, meetingTitle: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Supplier briefing / visa meeting"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Host
                      <input
                        value={manualForm.hostName}
                        onChange={(e) => setManualForm((p) => ({ ...p, hostName: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Host name"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Time
                      <input
                        value={manualForm.time}
                        onChange={(e) => setManualForm((p) => ({ ...p, time: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="04:00 PM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Location
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Venue / online link"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Attendees
                      <input
                        value={manualForm.attendees}
                        onChange={(e) => setManualForm((p) => ({ ...p, attendees: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Comma separated names"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Notes
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Agenda and key points"
                      />
                    </label>
                  </div>
                )}

                {drawerType === 'note' && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Note Title
                      <input
                        value={manualForm.noteTitle}
                        onChange={(e) => setManualForm((p) => ({ ...p, noteTitle: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Important travel note"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Note Content
                      <textarea
                        value={manualForm.noteText}
                        onChange={(e) => setManualForm((p) => ({ ...p, noteText: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[90px]"
                        placeholder="Write the note that should appear in itinerary"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Time (optional)
                      <input
                        value={manualForm.time}
                        onChange={(e) => setManualForm((p) => ({ ...p, time: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Any timeline cue"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Location (optional)
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Where this note applies"
                      />
                    </label>
                  </div>
                )}

                {drawerType && !(
                  drawerType === 'flight' ||
                  drawerType === 'hotel' ||
                  drawerType === 'lodging' ||
                  EXPERIENCE_TYPES.includes(drawerType) ||
                  TRANSPORT_TYPES.includes(drawerType) ||
                  DINING_TYPES.includes(drawerType) ||
                  drawerType === 'meeting' ||
                  drawerType === 'note'
                ) && (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Title
                      <input
                        value={manualForm.title}
                        onChange={(e) => setManualForm((p) => ({ ...p, title: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Service title"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Vendor
                      <input
                        value={manualForm.vendor}
                        onChange={(e) => setManualForm((p) => ({ ...p, vendor: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Supplier / partner"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold col-span-2">
                      Description
                      <textarea
                        value={manualForm.description}
                        onChange={(e) => setManualForm((p) => ({ ...p, description: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400 min-h-[70px]"
                        placeholder="Brief description"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Time
                      <input
                        value={manualForm.time}
                        onChange={(e) => setManualForm((p) => ({ ...p, time: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="10:00 AM"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Location
                      <input
                        value={manualForm.location}
                        onChange={(e) => setManualForm((p) => ({ ...p, location: e.target.value }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="City or venue"
                      />
                    </label>
                  </div>
                )}

                {drawerType && (
                  <>
                <div className="rounded-xl border border-gray-200 p-3 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Service images</p>
                      <p className="text-xs text-gray-500">Attach relevant images for this service.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => manualImageInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-primary-600 hover:bg-gray-50"
                    >
                      <Icons.Plus size={14} />
                      Add image
                    </button>
                  </div>
                  <input
                    ref={manualImageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleManualImagesSelected}
                  />
                  {!manualForm.imageUrls.length && (
                    <div className="rounded-lg border border-dashed border-gray-300 px-3 py-4 text-center text-xs text-gray-500">
                      No images attached yet.
                    </div>
                  )}
                  {!!manualForm.imageUrls.length && (
                    <div className="grid grid-cols-4 gap-2">
                      {manualForm.imageUrls.map((url, idx) => (
                        <div key={`${idx}-${url.slice(0, 20)}`} className="relative h-20 rounded-lg overflow-hidden border border-gray-200 bg-white">
                          <img src={url} alt={`manual-preview-${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeManualImage(idx)}
                            className="absolute top-1 right-1 p-1 rounded-md bg-black/65 text-white hover:bg-black/80"
                            aria-label={`Remove image ${idx + 1}`}
                          >
                            <Icons.Close size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-gray-200 p-3 space-y-3">
                  <p className="text-sm font-semibold text-gray-900">Pricing and pax</p>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-gray-600 font-semibold">
                      Base Cost
                      <input
                        type="number"
                        value={manualForm.base}
                        onChange={(e) => setManualForm((p) => ({ ...p, base: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Base cost"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Tax %
                      <input
                        type="number"
                        value={manualForm.taxPercent}
                        onChange={(e) => setManualForm((p) => ({ ...p, taxPercent: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Tax %"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Markup %
                      <input
                        type="number"
                        value={manualForm.markupPercent}
                        onChange={(e) => setManualForm((p) => ({ ...p, markupPercent: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Markup %"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Selling / Adult
                      <input
                        type="number"
                        value={manualForm.sellingAdult}
                        onChange={(e) => setManualForm((p) => ({ ...p, sellingAdult: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Auto if empty"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Selling / Child
                      <input
                        type="number"
                        value={manualForm.sellingChild}
                        onChange={(e) => setManualForm((p) => ({ ...p, sellingChild: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                        placeholder="Auto if empty"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Adults
                      <input
                        type="number"
                        value={manualForm.adults}
                        onChange={(e) => setManualForm((p) => ({ ...p, adults: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                    <label className="text-xs text-gray-600 font-semibold">
                      Children
                      <input
                        type="number"
                        value={manualForm.children}
                        onChange={(e) => setManualForm((p) => ({ ...p, children: Number(e.target.value) || 0 }))}
                        className="w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button onClick={handleCloseDrawer} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                    Cancel
                  </button>
                  <button onClick={handleManualSave} className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600">
                    Add service
                  </button>
                </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
    
  );
};

const SortableDay: React.FC<{ day: DayPlan; isActive: boolean; onSelect: () => void }> = ({ day, isActive, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: day.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };
  return (
    <button
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`px-3 py-2 rounded-lg text-sm font-semibold border transition-all cursor-grab ${isActive ? 'bg-orange-50 text-primary-700 border-orange-200 shadow-sm' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
        }`}
      {...attributes}
      {...listeners}
    >
      Day {day.dayNumber}
    </button>
  );
};

const SortableServiceCard: React.FC<{ service: ServiceItem; children: React.ReactNode }> = ({ service, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: service.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1
  };
  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div
        className="absolute -left-4 top-3 text-gray-400 cursor-grab bg-white rounded-md border border-gray-200 shadow-sm p-1"
        {...attributes}
        {...listeners}
      >
        <Icons.Grip size={16} />
      </div>
      {children}
    </div>
  );
};

const DroppableDayArea: React.FC<{ dayId: string; children: React.ReactNode }> = ({ dayId, children }) => {
  const { setNodeRef, isOver } = useDroppable({ id: `day-container-${dayId}` });
  return (
    <div ref={setNodeRef} className={isOver ? 'ring-2 ring-primary-200 rounded-lg' : ''}>
      {children}
    </div>
  );
};

export default ItineraryBuilder;
export { ItineraryBuilder, createBlankItinerary };
export type { ItineraryDetail, DayPlan, ServiceItem, CostBlock };
