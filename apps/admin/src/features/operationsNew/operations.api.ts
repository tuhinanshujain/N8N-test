import type {
  OpsAgent,
  OpsBooking,
  OpsDashboardStats,
  OpsTask,
  OpsTripDetail,
  PendingServiceItem,
  TravelKitItem,
  TravelKitPayload
} from './operations.types';

const MOCK_DASHBOARD_STATS: OpsDashboardStats = {
  totalActive: 42,
  urgentDepartures: 3,
  pendingVouchers: 12,
  unassignedFiles: 5,
  todaysDepartures: [
    { name: 'Rahul Sharma', destination: 'DEL → BOM (UK-991)', flightTime: '10:30 AM', status: 'Boarding Soon' },
    { name: 'Priya & Karan', destination: 'BOM → DXB (EK-501)', flightTime: '02:45 PM', status: 'Check-in Open' },
    { name: 'Acme Corp Group', destination: 'BLR → SIN (SQ-503)', flightTime: '06:15 PM', status: 'Docs Sent' }
  ],
  teamLoad: [
    { name: 'Ankit Ops', tasksCount: 18, avatar: 'AO' },
    { name: 'Shraddha Sr', tasksCount: 12, avatar: 'SS' },
    { name: 'Rahul Ops', tasksCount: 9, avatar: 'RO' },
    { name: 'Neha Ops', tasksCount: 7, avatar: 'NO' },
    { name: 'Aakash Ops', tasksCount: 5, avatar: 'AK' }
  ]
};

const MOCK_TEAM: OpsAgent[] = [
  { id: 'u1', name: 'Ankit Ops', avatar: 'A', activeTasks: 12 },
  { id: 'u2', name: 'Shraddha Sr', avatar: 'S', activeTasks: 8 },
  { id: 'u3', name: 'Rahul Ops', avatar: 'R', activeTasks: 10 },
  { id: 'u4', name: 'Neha Ops', avatar: 'N', activeTasks: 7 },
  { id: 'u5', name: 'Aakash Ops', avatar: 'AK', activeTasks: 5 }
];

const MOCK_KANBAN_TASKS: OpsTask[] = [
  {
    id: 't1',
    bookingRef: 'BKG-992',
    client: 'Rahul S',
    destination: 'Bali',
    status: 'Unassigned',
    urgency: 'High',
    assigneeId: null,
    travelDate: '2025-12-14',
    progress: 30
  },
  {
    id: 't2',
    bookingRef: 'BKG-995',
    client: 'Acme Corp',
    destination: 'Dubai',
    status: 'Processing',
    urgency: 'Normal',
    assigneeId: 'u1',
    travelDate: '2025-12-22',
    progress: 55
  },
  {
    id: 't3',
    bookingRef: 'BKG-1001',
    client: 'Sanya Mehta',
    destination: 'Maldives',
    status: 'Blocked',
    urgency: 'High',
    assigneeId: 'u2',
    travelDate: '2025-12-09',
    progress: 45
  },
  {
    id: 't4',
    bookingRef: 'BKG-1002',
    client: 'Jatin Kapoor',
    destination: 'Paris',
    status: 'Voucher Pending',
    urgency: 'Normal',
    assigneeId: 'u3',
    travelDate: '2026-01-05',
    progress: 88
  },
  {
    id: 't5',
    bookingRef: 'BKG-1003',
    client: 'Meera & Family',
    destination: 'Singapore',
    status: 'Ready',
    urgency: 'Low',
    assigneeId: 'u4',
    travelDate: '2025-12-28',
    progress: 100
  },
  {
    id: 't6',
    bookingRef: 'BKG-1004',
    client: 'Arjun Rao',
    destination: 'London',
    status: 'Processing',
    urgency: 'High',
    assigneeId: 'u1',
    travelDate: '2025-12-18',
    progress: 62
  },
  {
    id: 't7',
    bookingRef: 'BKG-1005',
    client: 'Global Summit',
    destination: 'Bangkok',
    status: 'Blocked',
    urgency: 'Normal',
    assigneeId: null,
    travelDate: '2025-12-12',
    progress: 20
  },
  {
    id: 't8',
    bookingRef: 'BKG-1006',
    client: 'Priya Sharma',
    destination: 'New York',
    status: 'Voucher Pending',
    urgency: 'Normal',
    assigneeId: 'u2',
    travelDate: '2026-01-10',
    progress: 79
  },
  {
    id: 't9',
    bookingRef: 'BKG-1007',
    client: 'Corporate Group',
    destination: 'Dubai',
    status: 'Processing',
    urgency: 'High',
    assigneeId: 'u5',
    travelDate: '2025-12-20',
    progress: 40
  },
  {
    id: 't10',
    bookingRef: 'BKG-1008',
    client: 'Vedanta Pvt',
    destination: 'Zurich',
    status: 'Ready',
    urgency: 'Low',
    assigneeId: 'u3',
    travelDate: '2025-12-30',
    progress: 96
  },
  {
    id: 't11',
    bookingRef: 'BKG-1009',
    client: 'Neeraj Jain',
    destination: 'Goa',
    status: 'Unassigned',
    urgency: 'Normal',
    assigneeId: null,
    travelDate: '2025-12-11',
    progress: 10
  },
  {
    id: 't12',
    bookingRef: 'BKG-1010',
    client: 'Acres Realty',
    destination: 'Bali',
    status: 'Processing',
    urgency: 'High',
    assigneeId: 'u4',
    travelDate: '2025-12-16',
    progress: 65
  },
  {
    id: 't13',
    bookingRef: 'BKG-1011',
    client: 'Sonia Weds',
    destination: 'Jaipur',
    status: 'Voucher Pending',
    urgency: 'Low',
    assigneeId: 'u5',
    travelDate: '2025-12-24',
    progress: 82
  },
  {
    id: 't14',
    bookingRef: 'BKG-1012',
    client: 'Akshay Patil',
    destination: 'Toronto',
    status: 'Blocked',
    urgency: 'High',
    assigneeId: 'u2',
    travelDate: '2025-12-13',
    progress: 35
  },
  {
    id: 't15',
    bookingRef: 'BKG-1013',
    client: 'Lara & Team',
    destination: 'Sydney',
    status: 'Ready',
    urgency: 'Normal',
    assigneeId: 'u1',
    travelDate: '2026-01-15',
    progress: 100
  }
];

const MOCK_OPS_BOOKINGS: OpsBooking[] = [
  {
    id: 'BKG-2025-881',
    clientName: 'Amit Verma',
    paxCount: 4,
    destination: 'Bali, Indonesia',
    travelStartDate: '2025-12-12',
    travelDuration: '5 Nights',
    servicesTotal: 10,
    servicesBooked: 8,
    vouchersUploaded: 5,
    supplierPaymentStatus: 'Partial',
    agentName: 'Rahul Sales'
  },
  {
    id: 'BKG-2025-882',
    clientName: 'Priya Sharma',
    paxCount: 2,
    destination: 'Dubai, UAE',
    travelStartDate: '2025-12-02',
    travelDuration: '4 Nights',
    servicesTotal: 9,
    servicesBooked: 9,
    vouchersUploaded: 9,
    supplierPaymentStatus: 'Settled',
    agentName: 'Neha Ops'
  },
  {
    id: 'BKG-2025-883',
    clientName: 'Corporate Group',
    paxCount: 16,
    destination: 'Singapore',
    travelStartDate: '2025-12-05',
    travelDuration: '3 Nights',
    servicesTotal: 12,
    servicesBooked: 7,
    vouchersUploaded: 4,
    supplierPaymentStatus: 'Action Required',
    agentName: 'Rahul Sales'
  },
  {
    id: 'BKG-2025-884',
    clientName: 'Meera & Family',
    paxCount: 5,
    destination: 'Paris, France',
    travelStartDate: '2025-12-15',
    travelDuration: '6 Nights',
    servicesTotal: 11,
    servicesBooked: 6,
    vouchersUploaded: 3,
    supplierPaymentStatus: 'Partial',
    agentName: 'Alex Ops'
  },
  {
    id: 'BKG-2025-885',
    clientName: 'Ankit Gupta',
    paxCount: 2,
    destination: 'New York, USA',
    travelStartDate: '2025-12-10',
    travelDuration: '7 Nights',
    servicesTotal: 14,
    servicesBooked: 14,
    vouchersUploaded: 14,
    supplierPaymentStatus: 'Settled',
    agentName: 'Neha Ops'
  },
  {
    id: 'BKG-2025-886',
    clientName: 'Riya Sen',
    paxCount: 3,
    destination: 'Maldives',
    travelStartDate: '2025-11-29',
    travelDuration: '4 Nights',
    servicesTotal: 8,
    servicesBooked: 5,
    vouchersUploaded: 2,
    supplierPaymentStatus: 'Action Required',
    agentName: 'Rahul Sales'
  },
  {
    id: 'BKG-2025-887',
    clientName: 'Jatin Kapoor',
    paxCount: 6,
    destination: 'Tokyo, Japan',
    travelStartDate: '2025-12-09',
    travelDuration: '5 Nights',
    servicesTotal: 10,
    servicesBooked: 10,
    vouchersUploaded: 8,
    supplierPaymentStatus: 'Partial',
    agentName: 'Alex Ops'
  },
  {
    id: 'BKG-2025-888',
    clientName: 'Sanya Mehta',
    paxCount: 2,
    destination: 'Cape Town, SA',
    travelStartDate: '2025-12-20',
    travelDuration: '6 Nights',
    servicesTotal: 9,
    servicesBooked: 4,
    vouchersUploaded: 1,
    supplierPaymentStatus: 'Action Required',
    agentName: 'Neha Ops'
  },
  {
    id: 'BKG-2025-889',
    clientName: 'Arjun Rao',
    paxCount: 2,
    destination: 'London, UK',
    travelStartDate: '2025-12-01',
    travelDuration: '5 Nights',
    servicesTotal: 7,
    servicesBooked: 7,
    vouchersUploaded: 7,
    supplierPaymentStatus: 'Settled',
    agentName: 'Rahul Sales'
  },
  {
    id: 'BKG-2025-890',
    clientName: 'Sneha Kulkarni',
    paxCount: 3,
    destination: 'Phuket, Thailand',
    travelStartDate: '2025-12-08',
    travelDuration: '5 Nights',
    servicesTotal: 10,
    servicesBooked: 6,
    vouchersUploaded: 4,
    supplierPaymentStatus: 'Partial',
    agentName: 'Alex Ops'
  }
];

const MOCK_TRIP_DETAILS: OpsTripDetail = {
  id: 'BKG-2025-881',
  clientName: 'Amit Verma',
  paxInfo: '2 Adults, 2 Kids (Ages 8, 5)',
  destination: 'Bali, Indonesia (5 Nights)',
  travelDates: '12 Dec - 17 Dec 2025',
  urgency: 'High',
  status: { fulfillment: 80, vouchers: 50, finance: 'Partial' },
  agents: { sales: 'Rahul', ops: 'Ankit' },
  pendingActions: [
    'Upload Voucher for Hotel Atlantis',
    'Confirm Cab for Day 1 (Airport ➝ Hotel)',
    'Share revised day plan with client'
  ],
  activity: [
    { actor: 'Ankit', action: 'booked Flight UK-991 (DEL → DPS)', time: '2h ago' },
    { actor: 'Rahul', action: 'shared hotel shortlist', time: '5h ago' },
    { actor: 'System', action: 'payment marked Partial', time: 'Yesterday' }
  ],
  preferences: ['Meal: Veg only', 'Room: High floor', 'Transfers: Child seat', 'Hotel: Near beach']
};

const MOCK_PENDING_SERVICES: PendingServiceItem[] = [
  { id: 's1', name: 'Hotel Atlantis - 2 Nights', supplier: 'Agoda', expectedCost: 25000 },
  { id: 's2', name: 'Airport Transfer', supplier: 'Local Cabs', expectedCost: 1200 },
  { id: 's3', name: 'Day Tour - City Highlights', supplier: 'Local Cabs', expectedCost: 3200 },
  { id: 's4', name: 'Resort Upgrade - Night 2', supplier: 'Agoda', expectedCost: 5200 }
];

const MOCK_KIT_ITEMS: TravelKitItem[] = [
  { id: 'k1', title: 'Cover Page (Branding)', type: 'pdf', included: true },
  { id: 'k2', title: 'Welcome Note (Personalized)', type: 'pdf', included: true },
  { id: 'k3', title: 'Day-wise Itinerary Summary', type: 'pdf', included: true },
  { id: 'k4', title: 'Flight Tickets (Grouped)', type: 'pdf', included: true },
  { id: 'k5', title: 'Hotel Vouchers - Atlantis', type: 'pdf', included: true },
  { id: 'k6', title: 'Emergency Contacts', type: 'pdf', included: true, missing: false },
  { id: 'k7', title: 'Tips & Guide', type: 'pdf', included: true, missing: false },
  { id: 'k8', title: 'Insurance Letter', type: 'pdf', included: false, missing: true }
];

export const operationsApi = {
  async getDashboardStats(): Promise<OpsDashboardStats> {
    return MOCK_DASHBOARD_STATS;
  },
  async getTaskBoard(): Promise<{ tasks: OpsTask[]; team: OpsAgent[] }> {
    return { tasks: MOCK_KANBAN_TASKS, team: MOCK_TEAM };
  },
  async getBookings(): Promise<OpsBooking[]> {
    return MOCK_OPS_BOOKINGS;
  },
  async getTripDetail(id: string): Promise<OpsTripDetail> {
    if (id === MOCK_TRIP_DETAILS.id) return MOCK_TRIP_DETAILS;
    return { ...MOCK_TRIP_DETAILS, id };
  },
  async getPendingServices(): Promise<PendingServiceItem[]> {
    return MOCK_PENDING_SERVICES;
  },
  async getTravelKitItems(): Promise<TravelKitItem[]> {
    return MOCK_KIT_ITEMS;
  },
  async submitSupplierInvoice(payload: {
    invoiceNumber: string;
    invoiceDate: string;
    billTotal: number;
    allocations: Record<string, number>;
  }): Promise<{ success: boolean }> {
    console.log('Mock submit supplier invoice', payload);
    return { success: true };
  },
  async submitTravelKit(payload: TravelKitPayload): Promise<{ success: boolean }> {
    console.log('Mock submit travel kit', payload);
    return { success: true };
  }
};
