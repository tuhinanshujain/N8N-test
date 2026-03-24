export type OpsStatus = "not_started" | "in_progress" | "hold" | "completed";

export type OpsServiceStatus = "not_started" | "in_progress" | "booked" | "cancelled";
export type OpsServiceType = "flight" | "hotel" | "activity" | "transfer" | "meal" | "other";
export type OpsVendorInvoiceStatus = "unpaid" | "partially_paid" | "paid";
export type OpsVendorPaymentMethod = "bank_transfer" | "card" | "cash" | "upi" | "other";
export type OpsActivityType =
  | "note_added"
  | "service_booked"
  | "voucher_uploaded"
  | "invoice_created"
  | "payment_recorded"
  | "status_changed"
  | "system";

export type OpsVoucherStatus = "pending" | "uploaded" | "shared";

export interface OpsService {
  id: string;
  bookingId: string;
  dayNumber: number;
  date: string;
  type: OpsServiceType;
  title: string;
  location?: string;
  timeInfo?: string;
  paxSummary: string;
  supplierName?: string;
  supplierId?: string;
  serviceStatus: OpsServiceStatus;
  hasVoucher: boolean;
  hasVendorInvoice: boolean;
  hasVendorPaymentIssue: boolean;
  vendorInvoiceId?: string;
  voucherRef?: string;
  voucherIssuedBy?: string;
  voucherIssueDate?: string;
  voucherFileName?: string;
  voucherStatus?: "pending" | "uploaded" | "shared";
  bookingRef?: string;
  bookedCategory?: string;
  notes?: string;
  vendorCurrency?: string;
  vendorNetAmount?: number;
  vendorTaxAmount?: number;
  vendorTotalAmount?: number;
  voucherStatus?: OpsVoucherStatus;
  voucherFileName?: string | null;
  voucherUploadedAt?: string | null;
  voucherSharedAt?: string | null;
  voucherSharedNote?: string | null;
}

export interface OperationsItinerary {
  id: string; // legacy itinerary id
  proposalId: string;
  title: string;
  clientName: string;
  destination: string;
  travelStart: string;
  travelEnd: string;
  paxSummary: string;
  opsOwner: string;
  opsStatus: OpsStatus;
  totalServices: number;
  bookedServices: number;
  missingVouchers: number;
  overduePayments: number;
  lastUpdated: string;
}

export interface OperationsBooking extends OperationsItinerary {
  services: OpsService[];
  totalServices: number;
  bookedServices: number;
  missingVouchers: number;
  overduePayments: number;
}

export interface OpsSupplier {
  id: string;
  name: string;
  type: "airline" | "hotel" | "dmc" | "transport" | "restaurant" | "other";
  contactName?: string;
  email?: string;
  phone?: string;
}

export const mockOpsSuppliers: OpsSupplier[] = [
  { id: "sup-1", name: "Bali DMC Partners", type: "dmc", contactName: "Ravi Kumar", email: "ops@balidmc.com" },
  { id: "sup-2", name: "Garuda Indonesia", type: "airline", phone: "+62 21 1234 5678" },
  { id: "sup-3", name: "Sunrise Beach Resort Bali", type: "hotel", contactName: "Nyoman", phone: "+62 361 555 888" },
  { id: "sup-4", name: "Island Transfers Co.", type: "transport", contactName: "Komang", email: "bookings@islandtransfers.com" },
  { id: "sup-5", name: "Local Eats Restaurant Group", type: "restaurant", email: "hello@localeats.id" }
];

export interface OpsVendorInvoice {
  id: string;
  bookingId: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  invoiceDate: string;
  currency: string;
  netAmount: number;
  taxAmount?: number;
  totalAmount: number;
  dueDate?: string;
  status: OpsVendorInvoiceStatus;
  fileName?: string;
  serviceIds: string[];
}

export const mockOpsVendorInvoices: OpsVendorInvoice[] = [
  {
    id: "INV-001",
    bookingId: "PRO-2025-010",
    supplierId: "sup-2",
    supplierName: "Garuda Indonesia",
    invoiceNumber: "INV-GA-8891",
    invoiceDate: "2025-02-01",
    currency: "USD",
    netAmount: 320,
    taxAmount: 0,
    totalAmount: 320,
    dueDate: "2025-02-15",
    status: "unpaid",
    fileName: "ga-invoice.pdf",
    serviceIds: ["PRO-2025-010-S1"]
  }
];

export interface OpsVendorPayment {
  id: string;
  bookingId: string;
  invoiceId: string;
  supplierId: string;
  amount: number;
  currency: string;
  paymentDate: string;
  method: OpsVendorPaymentMethod;
  reference?: string;
  notes?: string;
}

export const mockOpsVendorPayments: OpsVendorPayment[] = [];

export interface OpsActivity {
  id: string;
  bookingId: string;
  timestamp: string;
  actorName: string;
  actorRole?: string;
  type: OpsActivityType;
  summary: string;
  details?: string;
  pinned?: boolean;
}

export interface OpsNote {
  id: string;
  bookingId: string;
  timestamp: string;
  authorName: string;
  authorRole?: string;
  text: string;
  pinned?: boolean;
}

export const mockOpsActivities: OpsActivity[] = [
  {
    id: "ACT-001",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-10T09:00:00Z",
    actorName: "Aman Sharma",
    actorRole: "Ops executive",
    type: "service_booked",
    summary: "Flights confirmed with Garuda Indonesia",
    details: "DPS-SUB-DPS round trip for Farhan family.",
    pinned: false
  },
  {
    id: "ACT-002",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-11T12:30:00Z",
    actorName: "Sarah Jenkins",
    actorRole: "Ops",
    type: "voucher_uploaded",
    summary: "Uploaded hotel vouchers for Ubud stay",
    details: "Sunrise Beach Resort Bali vouchers added for nights 1-3.",
    pinned: true
  },
  {
    id: "ACT-003",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-12T08:45:00Z",
    actorName: "Mike Ross",
    actorRole: "Finance",
    type: "invoice_created",
    summary: "Vendor invoice created for transfers",
    details: "Island Transfers Co. invoice INV-TR-778 added.",
    pinned: false
  },
  {
    id: "ACT-004",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-12T09:15:00Z",
    actorName: "Mike Ross",
    actorRole: "Finance",
    type: "payment_recorded",
    summary: "Payment recorded to Garuda Indonesia",
    details: "Advance of USD 200 captured against INV-GA-8891.",
    pinned: false
  }
];

export const mockOpsNotes: OpsNote[] = [
  {
    id: "NOTE-001",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-09T10:00:00Z",
    authorName: "Aman Sharma",
    authorRole: "Ops executive",
    text: "Client requested vegetarian meals for Day 3 and Day 4. Update services before issuing vouchers.",
    pinned: false
  },
  {
    id: "NOTE-002",
    bookingId: "PRO-2025-010",
    timestamp: "2025-02-10T15:30:00Z",
    authorName: "Sarah Jenkins",
    authorRole: "Ops",
    text: "Remind DMC to confirm sunrise tour slot and share voucher once confirmed.",
    pinned: false
  }
];

export const mockOperationsItineraries: OperationsItinerary[] = [
  {
    id: "ITY-2025-010",
    proposalId: "PRO-2025-010",
    title: "Bali 5D4N Highlights",
    clientName: "Farhan Rangrez",
    destination: "Bali, Ubud",
    travelStart: "2025-03-15",
    travelEnd: "2025-03-20",
    paxSummary: "2A + 1C",
    opsOwner: "Aman Sharma",
    opsStatus: "in_progress",
    totalServices: 12,
    bookedServices: 9,
    missingVouchers: 2,
    overduePayments: 1,
    lastUpdated: "2025-02-10T09:00:00Z"
  },
  {
    id: "ITY-2025-011",
    proposalId: "PRO-2025-011",
    title: "Tokyo Culture Escape",
    clientName: "Haruka Watanabe",
    destination: "Tokyo",
    travelStart: "2025-04-05",
    travelEnd: "2025-04-11",
    paxSummary: "2A",
    opsOwner: "Sarah Jenkins",
    opsStatus: "not_started",
    totalServices: 10,
    bookedServices: 3,
    missingVouchers: 0,
    overduePayments: 0,
    lastUpdated: "2025-02-08T12:00:00Z"
  },
  {
    id: "ITY-2025-012",
    proposalId: "PRO-2025-012",
    title: "Dubai City Break",
    clientName: "Ahmed Khan",
    destination: "Dubai",
    travelStart: "2025-03-25",
    travelEnd: "2025-03-30",
    paxSummary: "4A",
    opsOwner: "Mike Ross",
    opsStatus: "hold",
    totalServices: 8,
    bookedServices: 5,
    missingVouchers: 1,
    overduePayments: 0,
    lastUpdated: "2025-02-11T15:00:00Z"
  },
  {
    id: "ITY-2025-013",
    proposalId: "PRO-2025-013",
    title: "Swiss Alps Family Escape",
    clientName: "Patel Family",
    destination: "Zurich, Lucerne",
    travelStart: "2025-05-02",
    travelEnd: "2025-05-10",
    paxSummary: "2A + 2C",
    opsOwner: "Alex Morgan",
    opsStatus: "completed",
    totalServices: 14,
    bookedServices: 14,
    missingVouchers: 0,
    overduePayments: 0,
    lastUpdated: "2025-02-05T10:00:00Z"
  }
];

export const mockOperationsBookings: OperationsBooking[] = mockOperationsItineraries.map((itn, idx) => {
  const baseDestination = itn.destination.split(",")[0] || itn.destination;

  const services: OpsService[] = [
    {
      id: `${itn.proposalId}-S1`,
      bookingId: itn.proposalId,
      dayNumber: 1,
      date: itn.travelStart,
      type: "flight",
      title: `${baseDestination} flight arrival`,
      location: baseDestination,
      timeInfo: "10:30 - 12:15",
      paxSummary: itn.paxSummary,
      supplierId: "sup-2",
      supplierName: "Garuda Indonesia",
      serviceStatus: "booked",
      hasVoucher: true,
      hasVendorInvoice: true,
      hasVendorPaymentIssue: false,
      bookingRef: "PNR123",
      bookedCategory: "Economy",
      voucherRef: "VCH-ARR-001",
      voucherIssuedBy: "Airline",
      voucherIssueDate: itn.travelStart,
      voucherFileName: "arrival-voucher.pdf",
      voucherStatus: "uploaded",
      vendorInvoiceId: itn.proposalId === "PRO-2025-010" ? "INV-001" : undefined,
      vendorCurrency: "USD",
      vendorNetAmount: 320,
      vendorTaxAmount: 0,
      vendorTotalAmount: 320
    },
    {
      id: `${itn.proposalId}-S2`,
      bookingId: itn.proposalId,
      dayNumber: 2,
      date: itn.travelStart,
      type: "hotel",
      title: `${baseDestination} hotel stay`,
      location: baseDestination,
      timeInfo: "Check-in 14:00",
      paxSummary: itn.paxSummary,
      supplierId: "sup-3",
      supplierName: "Sunrise Beach Resort Bali",
      serviceStatus: "in_progress",
      hasVoucher: idx % 2 === 0,
      hasVendorInvoice: idx % 2 === 0,
      hasVendorPaymentIssue: itn.overduePayments > 0,
      bookingRef: idx % 2 === 0 ? "HCONF-8891" : "",
      bookedCategory: "Deluxe Room",
      voucherRef: idx % 2 === 0 ? "VCH-HOTEL-001" : "",
      voucherIssuedBy: idx % 2 === 0 ? "Hotel" : "",
      voucherIssueDate: idx % 2 === 0 ? itn.travelStart : "",
      voucherFileName: idx % 2 === 0 ? "hotel-voucher.pdf" : "",
      voucherStatus: idx % 2 === 0 ? "shared" : "pending",
      vendorInvoiceId: undefined,
      vendorCurrency: "USD",
      vendorNetAmount: 540,
      vendorTaxAmount: 54,
      vendorTotalAmount: 594
    },
    {
      id: `${itn.proposalId}-S3`,
      bookingId: itn.proposalId,
      dayNumber: 3,
      date: itn.travelStart,
      type: "transfer",
      title: "Airport to city transfer",
      location: baseDestination,
      timeInfo: "Private van",
      paxSummary: itn.paxSummary,
      supplierId: "sup-4",
      supplierName: "Island Transfers Co.",
      serviceStatus: idx % 2 === 0 ? "booked" : "not_started",
      hasVoucher: idx % 2 === 0,
      hasVendorInvoice: idx % 2 === 0,
      hasVendorPaymentIssue: false,
      bookingRef: idx % 2 === 0 ? "TR-5521" : "",
      bookedCategory: "Private Van",
      voucherRef: idx % 2 === 0 ? "VCH-TR-001" : "",
      voucherIssuedBy: idx % 2 === 0 ? "Transfers Co." : "",
      voucherIssueDate: idx % 2 === 0 ? itn.travelStart : "",
      voucherFileName: idx % 2 === 0 ? "transfer-voucher.pdf" : "",
      voucherStatus: idx % 2 === 0 ? "uploaded" : "pending",
      vendorInvoiceId: undefined,
      vendorCurrency: "USD",
      vendorNetAmount: 80,
      vendorTaxAmount: 0,
      vendorTotalAmount: 80
    },
    {
      id: `${itn.proposalId}-S4`,
      bookingId: itn.proposalId,
      dayNumber: 4,
      date: itn.travelEnd,
      type: "activity",
      title: "City experience",
      location: baseDestination,
      paxSummary: itn.paxSummary,
      supplierId: "sup-1",
      supplierName: "Bali DMC Partners",
      serviceStatus: "not_started",
      hasVoucher: false,
      hasVendorInvoice: false,
      hasVendorPaymentIssue: false,
      bookingRef: "",
      bookedCategory: "Private Tour",
      voucherRef: "",
      voucherIssuedBy: "",
      voucherIssueDate: "",
      voucherFileName: "",
      voucherStatus: "pending",
      vendorInvoiceId: undefined,
      vendorCurrency: "USD",
      vendorNetAmount: 150,
      vendorTaxAmount: 0,
      vendorTotalAmount: 150
    },
    {
      id: `${itn.proposalId}-S5`,
      bookingId: itn.proposalId,
      dayNumber: 5,
      date: itn.travelEnd,
      type: "meal",
      title: "Dinner reservation",
      location: baseDestination,
      paxSummary: itn.paxSummary,
      supplierId: "sup-5",
      supplierName: "Local Eats Restaurant Group",
      serviceStatus: "in_progress",
      hasVoucher: false,
      hasVendorInvoice: false,
      hasVendorPaymentIssue: idx % 3 === 0,
      bookingRef: "",
      bookedCategory: "Set Menu",
      voucherRef: "",
      voucherIssuedBy: "",
      voucherIssueDate: "",
      voucherFileName: "",
      voucherStatus: "pending",
      vendorInvoiceId: undefined,
      vendorCurrency: "USD",
      vendorNetAmount: 55,
      vendorTaxAmount: 0,
      vendorTotalAmount: 55
    }
  ];

  const totalServices = services.length;
  const bookedServices = services.filter((s) => s.serviceStatus === "booked").length;
  const missingVouchers = services.filter((s) => s.serviceStatus === "booked" && !s.hasVoucher).length;
  const overduePayments = services.filter((s) => s.hasVendorPaymentIssue).length || itn.overduePayments;

  return {
    ...itn,
    id: itn.proposalId,
    services,
    totalServices,
    bookedServices,
    missingVouchers,
    overduePayments
  };
});

export async function mockGetOperationsBooking(bookingId: string): Promise<OperationsBooking | null> {
  return mockOperationsBookings.find((b) => b.id === bookingId || b.proposalId === bookingId) ?? null;
}

export async function mockUpdateOpsService(
  bookingId: string,
  serviceId: string,
  updates: Partial<OpsService>
): Promise<OpsService | null> {
  const booking = mockOperationsBookings.find((b) => b.id === bookingId);
  if (!booking) return null;

  const idx = booking.services.findIndex((s) => s.id === serviceId);
  if (idx === -1) return null;

  const current = booking.services[idx];
  const updated: OpsService = {
    ...current,
    ...updates
  };

  booking.services[idx] = updated;
  booking.totalServices = booking.services.length;
  booking.bookedServices = booking.services.filter((s) => s.serviceStatus === "booked").length;
  booking.missingVouchers = booking.services.filter((s) => s.serviceStatus === "booked" && !s.hasVoucher).length;
  recomputeBookingPaymentStats(booking);

  return updated;
}

export async function mockUpdateOpsServiceVoucher(
  bookingId: string,
  serviceId: string,
  patch: Partial<
    Pick<OpsService, "voucherStatus" | "voucherFileName" | "voucherUploadedAt" | "voucherSharedAt" | "voucherSharedNote" | "hasVoucher">
  >
): Promise<void> {
  const booking = mockOperationsBookings.find((b) => b.id === bookingId);
  if (!booking) return;
  const idx = booking.services.findIndex((s) => s.id === serviceId);
  if (idx === -1) return;

  booking.services[idx] = {
    ...booking.services[idx],
    ...patch
  };
}

export async function mockUpsertVendorInvoice(
  bookingId: string,
  invoiceId: string | null,
  payload: Omit<OpsVendorInvoice, "id" | "bookingId" | "serviceIds" | "supplierName"> & {
    serviceIds: string[];
    supplierName: string;
  }
): Promise<OpsVendorInvoice | null> {
  const booking = mockOperationsBookings.find((b) => b.id === bookingId);
  if (!booking) return null;

  let invoice: OpsVendorInvoice;

  if (invoiceId) {
    const idx = mockOpsVendorInvoices.findIndex((inv) => inv.id === invoiceId && inv.bookingId === bookingId);
    if (idx === -1) return null;
    invoice = {
      ...mockOpsVendorInvoices[idx],
      ...payload,
      bookingId,
      supplierName: payload.supplierName,
      serviceIds: payload.serviceIds
    };
    mockOpsVendorInvoices[idx] = invoice;
  } else {
    invoice = {
      id: `INV-${Date.now()}`,
      bookingId,
      supplierId: payload.supplierId,
      supplierName: payload.supplierName,
      invoiceNumber: payload.invoiceNumber,
      invoiceDate: payload.invoiceDate,
      currency: payload.currency,
      netAmount: payload.netAmount,
      taxAmount: payload.taxAmount,
      totalAmount: payload.totalAmount,
      dueDate: payload.dueDate,
      status: payload.status,
      fileName: payload.fileName,
      serviceIds: payload.serviceIds
    };
    mockOpsVendorInvoices.push(invoice);
  }

  booking.services = booking.services.map((service) =>
    invoice.serviceIds.includes(service.id)
      ? {
          ...service,
          hasVendorInvoice: true,
          vendorInvoiceId: invoice.id
        }
      : service
  );

  booking.totalServices = booking.services.length;
  booking.bookedServices = booking.services.filter((s) => s.serviceStatus === "booked").length;
  booking.missingVouchers = booking.services.filter((s) => s.serviceStatus === "booked" && !s.hasVoucher).length;
  recomputeBookingPaymentStats(booking);

  return invoice;
}

export function recomputeBookingPaymentStats(booking: OperationsBooking) {
  booking.overduePayments = booking.services.filter((s) => s.hasVendorPaymentIssue).length;
}

export async function mockUpdateOpsVendorInvoice(
  bookingId: string,
  invoiceId: string,
  patch: Partial<OpsVendorInvoice>
): Promise<void> {
  const invoiceIdx = mockOpsVendorInvoices.findIndex((inv) => inv.id === invoiceId && inv.bookingId === bookingId);
  if (invoiceIdx === -1) return;
  mockOpsVendorInvoices[invoiceIdx] = { ...mockOpsVendorInvoices[invoiceIdx], ...patch };
}

export async function mockAddVendorPayment(
  bookingId: string,
  invoiceId: string,
  payload: {
    supplierId: string;
    amount: number;
    currency: string;
    paymentDate: string;
    method: OpsVendorPaymentMethod;
    reference?: string;
    notes?: string;
  }
): Promise<{ invoice: OpsVendorInvoice | null; payment: OpsVendorPayment | null }> {
  const booking = mockOperationsBookings.find((b) => b.id === bookingId);
  if (!booking) return { invoice: null, payment: null };

  const invoice = mockOpsVendorInvoices.find((inv) => inv.id === invoiceId && inv.bookingId === bookingId);
  if (!invoice) return { invoice: null, payment: null };

  const payment: OpsVendorPayment = {
    id: `PAY-${Date.now()}`,
    bookingId,
    invoiceId,
    supplierId: payload.supplierId,
    amount: payload.amount,
    currency: payload.currency,
    paymentDate: payload.paymentDate,
    method: payload.method,
    reference: payload.reference,
    notes: payload.notes
  };

  mockOpsVendorPayments.push(payment);

  const invoicePayments = mockOpsVendorPayments.filter((p) => p.invoiceId === invoiceId && p.bookingId === bookingId);
  const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0);

  let newStatus: OpsVendorInvoiceStatus = "unpaid";
  if (totalPaid <= 0) newStatus = "unpaid";
  else if (totalPaid < invoice.totalAmount) newStatus = "partially_paid";
  else newStatus = "paid";

  invoice.status = newStatus;

  booking.services = booking.services.map((service) =>
    invoice.serviceIds.includes(service.id)
      ? {
          ...service,
          hasVendorPaymentIssue: invoice.status !== "paid"
        }
      : service
  );

  recomputeBookingPaymentStats(booking);

  return { invoice, payment };
}

export async function mockGetOpsNotesAndActivities(bookingId: string): Promise<{
  notes: OpsNote[];
  activities: OpsActivity[];
}> {
  return {
    notes: mockOpsNotes
      .filter((n) => n.bookingId === bookingId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    activities: mockOpsActivities
      .filter((a) => a.bookingId === bookingId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  };
}

export async function mockAddOpsNote(input: {
  bookingId: string;
  authorName: string;
  authorRole?: string;
  text: string;
}): Promise<OpsNote> {
  const note: OpsNote = {
    id: `NOTE-${Date.now()}`,
    bookingId: input.bookingId,
    timestamp: new Date().toISOString(),
    authorName: input.authorName,
    authorRole: input.authorRole,
    text: input.text,
    pinned: false
  };
  mockOpsNotes.push(note);

  const activity: OpsActivity = {
    id: `ACT-${Date.now()}`,
    bookingId: input.bookingId,
    timestamp: note.timestamp,
    actorName: input.authorName,
    actorRole: input.authorRole,
    type: "note_added",
    summary: "New internal note added",
    details: note.text.slice(0, 200)
  };
  mockOpsActivities.push(activity);

  return note;
}

export async function mockUpdateOpsActivity(
  bookingId: string,
  activityId: string,
  patch: Partial<Pick<OpsActivity, "pinned">>
): Promise<void> {
  const idx = mockOpsActivities.findIndex((a) => a.id === activityId && a.bookingId === bookingId);
  if (idx === -1) return;
  mockOpsActivities[idx] = { ...mockOpsActivities[idx], ...patch };
}
