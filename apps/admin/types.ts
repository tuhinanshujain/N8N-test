
export interface Costing {
  vendorBase: number;
  taxPercent: number;
  markupPercent: number;
  sellingPrice: number;
}

export interface ActivityItem {
  id: string;
  type: 'flight' | 'hotel' | 'activity' | 'transfer';
  title: string;
  description: string;
  time?: string;
  // Specific fields based on image
  from?: string;
  to?: string;
  departureTime?: string;
  arrivalTime?: string;
  vendor?: string;
  bookingRef?: string;
  // Hotel specific
  checkIn?: string;
  checkOut?: string;
  roomDetails?: string;
  
  costing: Costing;
}

export interface DayPlan {
  id: string;
  dayNumber: number;
  title: string;
  date: string;
  location: string;
  items: ActivityItem[];
}

export interface Itinerary {
  id: string;
  title: string;
  enquiryId: string;
  adults: number;
  children: number;
  days: DayPlan[];
}

export type EnquiryStatus = 'New' | 'Follow-Up' | 'Quotation Sent' | 'Pending' | 'Closed' | 'Lost' | 'In Progress' | 'Draft' | 'Converted';
export type LeadSource = 'Manual' | 'WhatsApp' | 'Facebook' | 'Website' | 'Referral' | 'API' | 'Instagram';
export type RequirementType = 'Flight' | 'Hotel' | 'Package' | 'Visa' | 'Insurance' | 'Transfer' | 'Car Rental';
export type TravelType = 'Leisure' | 'Business' | 'Honeymoon' | 'Group' | 'Corporate';

export interface Enquiry {
  id: string;
  title?: string; // e.g. Bali Family Trip
  clientName: string;
  companyName?: string;
  profileImage?: string;
  clientType?: string;
  preferredLanguage?: string;
  nationality?: string;
  alternatePhone?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressCountry?: string;
  addressPin?: string;
  phone: string;
  email: string;
  pax: {
    adults: number;
    children: number;
    infants: number;
  };
  requirements: RequirementType[];
  travelType?: TravelType;
  tripType?: string;
  flexibleDates?: boolean;
  assignedTo: {
    name: string;
    avatar?: string;
    id?: string;
  };
  status: EnquiryStatus;
  followUpDate: string;
  createdDate: string;
  createdAt?: string;
  source: LeadSource;
  destination: string;
  budget: string;
  budgetType?: string;
  budgetCurrency?: string;
  travelDate: string;
  travelDateStart?: string;
  travelDateEnd?: string;
  nights?: number;
  days?: number;
  preferredDestinations?: string[];
  preferredServices?: string[];
  hotelStarRating?: string;
  mealPlan?: string;
  roomType?: string;
  specialRequests?: string;
  visaAssistance?: boolean;
  leadSource?: string;
  referralAgent?: string;
  campaignName?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  priority?: string;
  marketingConsent?: boolean;
  tags?: string[];
  notes?: string;
  internalNotes?: string;
}

export interface Proposal {
  id: string;
  title: string;
  status: 'Draft' | 'Sent' | 'Viewed' | 'Accepted' | 'Declined' | 'Expired';
  value: number;
  currency: string;
  createdDate: string;
  validUntil: string;
  enquiryId?: string;
  itineraryId?: string;
  updatedAt?: string;
  lastSentAt?: string;
}

export interface Task {
  id: string;
  title: string;
  type: 'Call' | 'Email' | 'Meeting' | 'To-do' | 'To-Do' | 'WhatsApp';
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  assignedTo: string;
  direction?: 'Outgoing' | 'Incoming';
  outcome?: string;
  quickDate?: string;
  time?: string;
  timeFormat?: '12' | '24';
  notes?: string;
  rating?: 'None' | 'Hot' | 'Warm' | 'Cold';
  completed?: boolean;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  uploadDate: string;
}

export interface Communication {
  id: string;
  type: 'Email' | 'WhatsApp' | 'Call' | 'Note';
  direction: 'Inbound' | 'Outbound';
  content: string;
  timestamp: string;
  agentName: string;
}

export interface HistoryItem {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  location?: string;
  status: 'Active' | 'Churned' | 'Prospect';
  totalSpend?: string;
  tripsCount?: number;
  owner?: string;
}

export interface Payment {
  id: string;
  amount: number;
  currency: string;
  method: 'Card' | 'Wire' | 'Cash' | 'UPI';
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
  reference?: string;
}

export interface Invoice {
  id: string;
  clientName: string;
  title: string;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Draft';
  issueDate: string;
  dueDate: string;
  amount: number;
  itemsCount: number;
}

export interface TravelRecord {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  amount: number;
  rating?: number;
  status: 'Completed' | 'Upcoming';
  reference?: string;
}

// Itinerary services
export type ServiceType = 'hotel' | 'flight' | 'activity' | 'transfer' | 'destinations' | 'meal' | 'other';

export interface ServiceCost {
  baseCost: number;
  taxPercent: number;
  markupPercent: number;
  sellingAdult: number;
  sellingChild: number;
  adults: number;
  children: number;
  total: number;
}

export interface ServiceItem {
  id: string;
  type: ServiceType;
  title: string;
  description?: string;
  location?: string;
  time?: string;
  vendor?: string;
  cost: ServiceCost;
}
