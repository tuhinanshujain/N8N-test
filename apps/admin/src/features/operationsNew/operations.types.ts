export type UrgencyLevel = 'High' | 'Normal' | 'Low';

export type KanbanStatus = 'Unassigned' | 'Processing' | 'Blocked' | 'Voucher Pending' | 'Ready';

export interface OpsAgent {
  id: string;
  name: string;
  avatar: string;
  activeTasks: number;
}

export interface OpsTask {
  id: string;
  bookingRef: string;
  client: string;
  destination: string;
  status: KanbanStatus;
  urgency: UrgencyLevel;
  assigneeId: string | null;
  travelDate: string;
  progress: number;
}

export interface OpsDashboardStats {
  totalActive: number;
  urgentDepartures: number;
  pendingVouchers: number;
  unassignedFiles: number;
  todaysDepartures: {
    name: string;
    destination: string;
    flightTime: string;
    status: string;
  }[];
  teamLoad: {
    name: string;
    tasksCount: number;
    avatar: string;
  }[];
}

export type PaymentStatus = 'Partial' | 'Settled' | 'Action Required';

export interface OpsBooking {
  id: string;
  clientName: string;
  paxCount: number;
  destination: string;
  travelStartDate: string;
  travelDuration: string;
  servicesTotal: number;
  servicesBooked: number;
  vouchersUploaded: number;
  supplierPaymentStatus: PaymentStatus;
  agentName: string;
}

export interface OpsTripDetail {
  id: string;
  clientName: string;
  paxInfo: string;
  destination: string;
  travelDates: string;
  urgency: UrgencyLevel;
  status: {
    fulfillment: number;
    vouchers: number;
    finance: 'Partial' | 'Settled' | 'Action Required';
  };
  agents: { sales: string; ops: string };
  pendingActions: string[];
  activity: { actor: string; action: string; time: string }[];
  preferences: string[];
}

export interface PendingServiceItem {
  id: string;
  name: string;
  supplier: string;
  expectedCost: number;
}

export interface TravelKitItem {
  id: string;
  title: string;
  type: 'pdf' | 'img';
  included: boolean;
  missing?: boolean;
}

export interface TravelKitPayload {
  includePricing: boolean;
  showBranding: boolean;
  addTips: boolean;
  items: TravelKitItem[];
}

export interface TravelKitWorkerResult {
  totalPages: number;
  includedCount: number;
  missingItems: string[];
  estimatedSizeMb: number;
  generationTimeMs: number;
}

export type OpsQueueFilterTab = 'All Active' | 'Departing This Week' | 'Action Required' | 'Completed';

export interface OpsQueueFiltersPayload {
  tab: OpsQueueFilterTab;
  search: string;
  agent: string;
  payment: PaymentStatus | 'all';
}

export interface OpsQueueWorkerRequest {
  requestId: number;
  bookings: OpsBooking[];
  filters: OpsQueueFiltersPayload;
}

export interface OpsQueueWorkerResult {
  requestId: number;
  filteredIds: string[];
  urgentCount: number;
  missingVouchers: number;
  fullyReady: number;
}

export interface OpsTaskBoardWorkerRequest {
  requestId: number;
  tasks: OpsTask[];
  search: string;
  urgencyFilter: UrgencyLevel | 'all';
}

export interface OpsTaskBoardWorkerResult {
  requestId: number;
  filteredIds: string[];
  statusGroups: Record<KanbanStatus, string[]>;
  agentGroups: Record<string, string[]>;
}
