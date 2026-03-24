// Global Types - Backend integration will be added here

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  uploadDate: string;
}

export interface HistoryItem {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details?: string;
}

export type ProposalStatus =
  | 'Draft'
  | 'Sent'
  | 'Viewed'
  | 'Accepted'
  | 'Declined'
  | 'Expired'
  | 'Changes Requested'
  | string;

export interface Proposal {
  id: string;
  title: string;
  status: ProposalStatus;
  value: number;
  currency: string;
  createdDate?: string;
  validUntil?: string;
  enquiryId?: string;
  itineraryId?: string;
  description?: string;
  updatedAt?: string;
}

export type ActivityType = 'hotel' | 'flight' | 'activity' | 'transfer' | 'other';

export interface ActivityCosting {
  vendorBase?: number;
  taxPercent?: number;
  markupPercent?: number;
  sellingPrice?: number;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  costing?: ActivityCosting;
}

export interface DayPlan {
  id: string;
  dayNumber: number;
  title: string;
  date: string;
  location?: string;
  items: ActivityItem[];
}

export interface Itinerary {
  id: string;
  title: string;
  enquiryId?: string;
  adults: number;
  children: number;
  days: DayPlan[];
  destination?: string;
  nights?: number;
  currency?: string;
  totalValue?: number;
}

export type ServiceType =
  | 'hotel'
  | 'lodging'
  | 'flight'
  | 'activity'
  | 'transfer'
  | 'transportation'
  | 'meal'
  | 'car'
  | 'cruise'
  | 'rail'
  | 'restaurant'
  | 'tour'
  | 'concert'
  | 'directions'
  | 'ferry'
  | 'map'
  | 'meeting'
  | 'note'
  | 'parking'
  | 'theater'
  | 'other';

export interface ServiceCost {
  base?: number;
  taxPercent?: number;
  markupPercent?: number;
  sellingAdult?: number;
  sellingChild?: number;
  adults?: number;
  children?: number;
}

export interface ServiceItem {
  id: string;
  type: ServiceType;
  title: string;
  description?: string;
  time?: string;
  location?: string;
  cost: ServiceCost;
}
