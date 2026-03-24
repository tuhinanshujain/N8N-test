import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Columns3,
  Download,
  Eye,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import clsx from "clsx";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import OperationsLayout from "../../operationsNew/components/OperationsLayout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../operationsNew/components/OpsPrimitives";
import type { OpsAgent, OpsBooking, OpsTask } from "../../operationsNew/operations.types";

type ReportPreset = "today" | "last7" | "thisMonth" | "lastMonth" | "custom";
type SavedView = "default" | "slaRisk" | "vendorDelays" | "teamOverload";
type SortDirection = "asc" | "desc";
type ReportsSubTab = "overview" | "bookingReports" | "taskTeam" | "vendorReconciliation" | "slaHandover";

type ReportBookingStatus = "Pending" | "In Progress" | "Completed";
type ReportSlaStatus = "On Track" | "At Risk" | "Breach";
type ReportPriority = "High" | "Medium" | "Low";
type ReconciliationStatus = "Reconciled" | "Mismatch" | "Pending";
type GroupByOption = "destination" | "stage" | "operator" | "source" | "priority";
type TeamLoadStatus = "Overloaded" | "Near Capacity" | "Balanced";

type DetailColumnKey =
  | "bookingRef"
  | "client"
  | "destination"
  | "travelDate"
  | "assignedTo"
  | "currentStage"
  | "bookingStatus"
  | "pendingTaskCount"
  | "overdueTaskCount"
  | "vendor"
  | "pendingSince"
  | "slaStatus"
  | "reconciliationStatus"
  | "lastActivity"
  | "priority"
  | "actions";

interface ReportsFilters {
  preset: ReportPreset;
  startDate: string;
  endDate: string;
  bookingType: string;
  destination: string;
  vendor: string;
  teamMember: string;
  stage: string;
  bookingStatus: string;
  reconciliationStatus: string;
  taskStatus: string;
  taskEscalation: string;
  priority: string;
  slaRisk: string;
  handoverStatus: string;
  escalationLevel: string;
  source: string;
  search: string;
}

interface ReportBookingRow extends OpsBooking {
  bookingType: string;
  source: string;
  vendor: string;
  assignedOperator: string;
  currentStage: string;
  bookingStatus: ReportBookingStatus;
  pendingSinceDays: number;
  tatHours: number;
  slaStatus: ReportSlaStatus;
  lastUpdate: string;
  priority: ReportPriority;
  pendingTaskCount: number;
  overdueTaskCount: number;
  reconciliationStatus: ReconciliationStatus;
}

interface TaskReportRow {
  id: string;
  taskName: string;
  bookingRef: string;
  owner: string;
  dueDate: string;
  status: string;
  statusKey: "pending" | "in progress" | "completed" | "overdue";
  delayDays: number;
  priority: ReportPriority;
  completionTime: string;
  escalated: boolean;
  category: string;
}

interface TeamWorkloadRow {
  name: string;
  assignedBookings: number;
  openTasks: number;
  overdueTasks: number;
  slaRiskBookings: number;
  avgHandlingHours: number;
  closuresCompleted: number;
  vendorFollowupsPending: number;
  utilization: number;
  loadStatus: TeamLoadStatus;
}

interface VendorReportRow {
  vendorName: string;
  totalLinkedBookings: number;
  pendingConfirmations: number;
  avgResponseHours: number;
  pendingVouchers: number;
  issueRatePercent: number;
  reconciliationMismatches: number;
  delayedFulfilments: number;
  escalationCount: number;
}

interface HandoverRow {
  id: string;
  bookingId: string;
  fromTeam: "Sales" | "Operations";
  toTeam: "Operations" | "Support";
  pendingSinceDays: number;
  owner: string;
  status: "Pending" | "In Progress" | "Delayed";
  delayDurationHours: number;
  escalationLevel: "L1" | "L2" | "L3";
}

interface KpiItem {
  key: string;
  label: string;
  value: number;
  valueLabel: string;
  trend: number;
  tone: "neutral" | "positive" | "warning" | "critical";
  sparkline: number[];
}

const PRIMARY = "#FF6A1A";

const SOURCE_OPTIONS = ["B2B", "B2C", "Marketplace", "Direct Lead", "Transferred Lead"];
const BOOKING_TYPE_OPTIONS = ["FIT", "Group", "Corporate"];
const REPORT_TARGET_BOOKINGS = 42;
const REPORT_TARGET_TASKS = 96;
const PRESET_LABELS: Record<ReportPreset, string> = {
  today: "Today",
  last7: "Last 7 days",
  thisMonth: "This Month",
  lastMonth: "Last Month",
  custom: "Custom Range",
};

const REPORT_SUB_TABS: Array<{ key: ReportsSubTab; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "bookingReports", label: "Booking Reports" },
  { key: "taskTeam", label: "Task & Team" },
  { key: "vendorReconciliation", label: "Vendor & Reconciliation" },
  { key: "slaHandover", label: "SLA & Handover" },
];

const STAGE_SEQUENCE = [
  "Pending Confirmation",
  "Vendor Response Pending",
  "Pending Voucher Issuance",
  "Payment Follow-up",
  "Closure",
];

const DESTINATION_VENDOR_MAP: Record<string, string> = {
  bali: "Bali DMC Partners",
  dubai: "Desert Gate DMC",
  singapore: "LionCity Ground Ops",
  paris: "EuroStay Partners",
  "new york": "US East Travel Alliance",
  maldives: "Island Luxe DMC",
  tokyo: "Nippon Experiences",
  "cape town": "Cape Horizon Travels",
  london: "Britannia City Connect",
  phuket: "Andaman Leisure Desk",
};

const FALLBACK_TEAM: OpsAgent[] = [
  { id: "u1", name: "Ankit Ops", avatar: "A", activeTasks: 12 },
  { id: "u2", name: "Shraddha Sr", avatar: "S", activeTasks: 8 },
  { id: "u3", name: "Rahul Ops", avatar: "R", activeTasks: 10 },
  { id: "u4", name: "Neha Ops", avatar: "N", activeTasks: 7 },
  { id: "u5", name: "Aakash Ops", avatar: "AK", activeTasks: 5 },
];

const FRONTEND_MOCK_BOOKINGS: OpsBooking[] = [
  {
    id: "BKG-OPS-4001",
    clientName: "Apex Holidays",
    paxCount: 4,
    destination: "Dubai, UAE",
    travelStartDate: "2026-03-27",
    travelDuration: "4 Nights",
    servicesTotal: 10,
    servicesBooked: 7,
    vouchersUploaded: 4,
    supplierPaymentStatus: "Partial",
    agentName: "Ankit Ops",
  },
  {
    id: "BKG-OPS-4002",
    clientName: "BlueOrbit Travels",
    paxCount: 8,
    destination: "Bali, Indonesia",
    travelStartDate: "2026-04-01",
    travelDuration: "5 Nights",
    servicesTotal: 12,
    servicesBooked: 9,
    vouchersUploaded: 6,
    supplierPaymentStatus: "Action Required",
    agentName: "Neha Ops",
  },
  {
    id: "BKG-OPS-4003",
    clientName: "Zenith Corporate",
    paxCount: 14,
    destination: "Singapore",
    travelStartDate: "2026-03-30",
    travelDuration: "3 Nights",
    servicesTotal: 11,
    servicesBooked: 8,
    vouchersUploaded: 5,
    supplierPaymentStatus: "Partial",
    agentName: "Rahul Ops",
  },
  {
    id: "BKG-OPS-4004",
    clientName: "Mitra Family",
    paxCount: 5,
    destination: "Paris, France",
    travelStartDate: "2026-04-06",
    travelDuration: "6 Nights",
    servicesTotal: 13,
    servicesBooked: 10,
    vouchersUploaded: 6,
    supplierPaymentStatus: "Settled",
    agentName: "Shraddha Sr",
  },
  {
    id: "BKG-OPS-4005",
    clientName: "Voyage Circle",
    paxCount: 3,
    destination: "Maldives",
    travelStartDate: "2026-03-25",
    travelDuration: "4 Nights",
    servicesTotal: 9,
    servicesBooked: 5,
    vouchersUploaded: 3,
    supplierPaymentStatus: "Action Required",
    agentName: "Aakash Ops",
  },
  {
    id: "BKG-OPS-4006",
    clientName: "WanderGrid",
    paxCount: 2,
    destination: "Tokyo, Japan",
    travelStartDate: "2026-04-08",
    travelDuration: "5 Nights",
    servicesTotal: 10,
    servicesBooked: 8,
    vouchersUploaded: 7,
    supplierPaymentStatus: "Settled",
    agentName: "Ankit Ops",
  },
  {
    id: "BKG-OPS-4007",
    clientName: "Skyline Group",
    paxCount: 16,
    destination: "London, UK",
    travelStartDate: "2026-04-04",
    travelDuration: "6 Nights",
    servicesTotal: 14,
    servicesBooked: 9,
    vouchersUploaded: 5,
    supplierPaymentStatus: "Partial",
    agentName: "Rahul Ops",
  },
  {
    id: "BKG-OPS-4008",
    clientName: "Elite Escapes",
    paxCount: 6,
    destination: "Phuket, Thailand",
    travelStartDate: "2026-03-29",
    travelDuration: "5 Nights",
    servicesTotal: 10,
    servicesBooked: 6,
    vouchersUploaded: 4,
    supplierPaymentStatus: "Action Required",
    agentName: "Neha Ops",
  },
  {
    id: "BKG-OPS-4009",
    clientName: "Nomad Works",
    paxCount: 4,
    destination: "Cape Town, SA",
    travelStartDate: "2026-04-02",
    travelDuration: "5 Nights",
    servicesTotal: 12,
    servicesBooked: 10,
    vouchersUploaded: 8,
    supplierPaymentStatus: "Partial",
    agentName: "Shraddha Sr",
  },
  {
    id: "BKG-OPS-4010",
    clientName: "Sunroute Journeys",
    paxCount: 2,
    destination: "Istanbul, Turkey",
    travelStartDate: "2026-04-09",
    travelDuration: "4 Nights",
    servicesTotal: 9,
    servicesBooked: 7,
    vouchersUploaded: 6,
    supplierPaymentStatus: "Settled",
    agentName: "Aakash Ops",
  },
];

const FRONTEND_MOCK_TASKS: OpsTask[] = [
  {
    id: "rt-seed-1",
    bookingRef: "BKG-OPS-4001",
    client: "Apex Holidays",
    destination: "Dubai",
    status: "Processing",
    urgency: "High",
    assigneeId: "u1",
    travelDate: "2026-03-27",
    progress: 46,
  },
  {
    id: "rt-seed-2",
    bookingRef: "BKG-OPS-4002",
    client: "BlueOrbit Travels",
    destination: "Bali",
    status: "Blocked",
    urgency: "High",
    assigneeId: "u4",
    travelDate: "2026-04-01",
    progress: 34,
  },
  {
    id: "rt-seed-3",
    bookingRef: "BKG-OPS-4003",
    client: "Zenith Corporate",
    destination: "Singapore",
    status: "Voucher Pending",
    urgency: "Normal",
    assigneeId: "u3",
    travelDate: "2026-03-30",
    progress: 78,
  },
  {
    id: "rt-seed-4",
    bookingRef: "BKG-OPS-4004",
    client: "Mitra Family",
    destination: "Paris",
    status: "Ready",
    urgency: "Low",
    assigneeId: "u2",
    travelDate: "2026-04-06",
    progress: 100,
  },
  {
    id: "rt-seed-5",
    bookingRef: "BKG-OPS-4005",
    client: "Voyage Circle",
    destination: "Maldives",
    status: "Unassigned",
    urgency: "Normal",
    assigneeId: null,
    travelDate: "2026-03-25",
    progress: 18,
  },
  {
    id: "rt-seed-6",
    bookingRef: "BKG-OPS-4006",
    client: "WanderGrid",
    destination: "Tokyo",
    status: "Processing",
    urgency: "Normal",
    assigneeId: "u1",
    travelDate: "2026-04-08",
    progress: 57,
  },
  {
    id: "rt-seed-7",
    bookingRef: "BKG-OPS-4007",
    client: "Skyline Group",
    destination: "London",
    status: "Blocked",
    urgency: "High",
    assigneeId: "u3",
    travelDate: "2026-04-04",
    progress: 29,
  },
  {
    id: "rt-seed-8",
    bookingRef: "BKG-OPS-4008",
    client: "Elite Escapes",
    destination: "Phuket",
    status: "Voucher Pending",
    urgency: "Normal",
    assigneeId: "u4",
    travelDate: "2026-03-29",
    progress: 81,
  },
  {
    id: "rt-seed-9",
    bookingRef: "BKG-OPS-4009",
    client: "Nomad Works",
    destination: "Cape Town",
    status: "Processing",
    urgency: "Low",
    assigneeId: "u2",
    travelDate: "2026-04-02",
    progress: 63,
  },
  {
    id: "rt-seed-10",
    bookingRef: "BKG-OPS-4010",
    client: "Sunroute Journeys",
    destination: "Istanbul",
    status: "Ready",
    urgency: "Low",
    assigneeId: "u5",
    travelDate: "2026-04-09",
    progress: 100,
  },
];

const REPORT_CLIENT_NAMES = [
  "Apex Holidays",
  "BlueOrbit Travels",
  "Zenith Corporate",
  "Mitra Family",
  "Voyage Circle",
  "WanderGrid",
  "Skyline Group",
  "Elite Escapes",
  "Nomad Works",
  "Sunroute Journeys",
  "Urban Trails",
  "Pioneer Vacations",
];

const REPORT_DESTINATIONS = [
  "Bali, Indonesia",
  "Dubai, UAE",
  "Singapore",
  "Paris, France",
  "Maldives",
  "Tokyo, Japan",
  "London, UK",
  "Phuket, Thailand",
  "Cape Town, SA",
  "Istanbul, Turkey",
  "Zurich, Switzerland",
  "Goa, India",
];

const REPORT_OPERATORS = ["Ankit Ops", "Shraddha Sr", "Rahul Ops", "Neha Ops", "Aakash Ops", "Alex Ops"];
const REPORT_PAYMENT_STATUSES: OpsBooking["supplierPaymentStatus"][] = ["Partial", "Settled", "Action Required"];
const REPORT_TASK_STATUSES: OpsTask["status"][] = ["Unassigned", "Processing", "Blocked", "Voucher Pending", "Ready"];
const REPORT_TASK_URGENCY: OpsTask["urgency"][] = ["High", "Normal", "Low"];

const DETAIL_COLUMNS: { key: DetailColumnKey; label: string; sortable: boolean }[] = [
  { key: "bookingRef", label: "Booking Ref", sortable: true },
  { key: "client", label: "Client", sortable: true },
  { key: "destination", label: "Destination", sortable: true },
  { key: "travelDate", label: "Travel Date", sortable: true },
  { key: "assignedTo", label: "Assigned To", sortable: true },
  { key: "currentStage", label: "Current Stage", sortable: true },
  { key: "bookingStatus", label: "Booking Status", sortable: true },
  { key: "pendingTaskCount", label: "Pending Task Count", sortable: true },
  { key: "overdueTaskCount", label: "Overdue Task Count", sortable: true },
  { key: "vendor", label: "Vendor", sortable: true },
  { key: "pendingSince", label: "Pending Since", sortable: true },
  { key: "slaStatus", label: "SLA Status", sortable: true },
  { key: "reconciliationStatus", label: "Reconciliation Status", sortable: true },
  { key: "lastActivity", label: "Last Activity", sortable: true },
  { key: "priority", label: "Priority", sortable: true },
  { key: "actions", label: "Actions", sortable: false },
];

const DEFAULT_VISIBLE_COLUMNS: Record<DetailColumnKey, boolean> = {
  bookingRef: true,
  client: true,
  destination: true,
  travelDate: true,
  assignedTo: true,
  currentStage: true,
  bookingStatus: true,
  pendingTaskCount: true,
  overdueTaskCount: true,
  vendor: true,
  pendingSince: true,
  slaStatus: true,
  reconciliationStatus: true,
  lastActivity: true,
  priority: true,
  actions: true,
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  "in progress": "bg-blue-50 text-blue-700 border border-blue-200",
  completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  overdue: "bg-red-50 text-red-700 border border-red-200",
  escalated: "bg-rose-50 text-rose-700 border border-rose-200",
  "at risk": "bg-orange-50 text-orange-700 border border-orange-200",
  reconciled: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  mismatch: "bg-red-50 text-red-700 border border-red-200",
  "on track": "bg-sky-50 text-sky-700 border border-sky-200",
  breach: "bg-red-50 text-red-700 border border-red-200",
};

const toInputDate = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getPresetRange = (preset: ReportPreset) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (preset === "today") {
    return { startDate: toInputDate(today), endDate: toInputDate(today) };
  }

  if (preset === "last7") {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { startDate: toInputDate(start), endDate: toInputDate(today) };
  }

  if (preset === "thisMonth") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { startDate: toInputDate(start), endDate: toInputDate(today) };
  }

  if (preset === "lastMonth") {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    return { startDate: toInputDate(start), endDate: toInputDate(end) };
  }

  return getPresetRange("last7");
};

const createDefaultFilters = (): ReportsFilters => {
  const range = getPresetRange("last7");
  return {
    preset: "last7",
    startDate: range.startDate,
    endDate: range.endDate,
    bookingType: "all",
    destination: "all",
    vendor: "all",
    teamMember: "all",
    stage: "all",
    bookingStatus: "all",
    reconciliationStatus: "all",
    taskStatus: "all",
    taskEscalation: "all",
    priority: "all",
    slaRisk: "all",
    handoverStatus: "all",
    escalationLevel: "all",
    source: "all",
    search: "",
  };
};

const shiftDate = (dateString: string, deltaDays: number) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  date.setDate(date.getDate() + deltaDays);
  return toInputDate(date);
};

const buildVisualMockBookings = (seedBookings: OpsBooking[]) => {
  const fallbackBaseDate = toInputDate(new Date());
  const seed =
    seedBookings.length > 0
      ? [...seedBookings]
      : [
          {
            id: "BKG-OPS-4001",
            clientName: "Apex Holidays",
            paxCount: 4,
            destination: "Dubai, UAE",
            travelStartDate: fallbackBaseDate,
            travelDuration: "4 Nights",
            servicesTotal: 10,
            servicesBooked: 7,
            vouchersUploaded: 4,
            supplierPaymentStatus: "Partial",
            agentName: "Ankit Ops",
          },
          {
            id: "BKG-OPS-4002",
            clientName: "BlueOrbit Travels",
            paxCount: 8,
            destination: "Bali, Indonesia",
            travelStartDate: shiftDate(fallbackBaseDate, 4),
            travelDuration: "5 Nights",
            servicesTotal: 12,
            servicesBooked: 9,
            vouchersUploaded: 5,
            supplierPaymentStatus: "Action Required",
            agentName: "Neha Ops",
          },
        ];

  if (seed.length >= REPORT_TARGET_BOOKINGS) return seed;

  const generated = [...seed];
  const paxBands = [2, 3, 4, 5, 6, 8, 12, 16];

  for (let i = 0; generated.length < REPORT_TARGET_BOOKINGS; i += 1) {
    const seq = generated.length + 1;
    const template = seed[i % seed.length];
    const servicesTotal = 8 + (seq % 8);
    const bookedDraft = servicesTotal - (seq % 5);
    const servicesBooked = seq % 7 === 0 ? servicesTotal : Math.max(2, Math.min(servicesTotal, bookedDraft));
    const vouchersUploaded = Math.max(0, Math.min(servicesBooked, servicesBooked - (seq % 4)));

    generated.push({
      id: `BKG-OPS-${String(4000 + seq).padStart(4, "0")}`,
      clientName: REPORT_CLIENT_NAMES[seq % REPORT_CLIENT_NAMES.length],
      paxCount: paxBands[seq % paxBands.length],
      destination: REPORT_DESTINATIONS[seq % REPORT_DESTINATIONS.length],
      travelStartDate: shiftDate(template.travelStartDate, (i % 45) - 10 + Math.floor(i / 4)),
      travelDuration: `${3 + (seq % 7)} Nights`,
      servicesTotal,
      servicesBooked,
      vouchersUploaded,
      supplierPaymentStatus: REPORT_PAYMENT_STATUSES[seq % REPORT_PAYMENT_STATUSES.length],
      agentName: REPORT_OPERATORS[seq % REPORT_OPERATORS.length],
    });
  }

  return generated;
};

const buildVisualMockTasks = (seedTasks: OpsTask[], bookings: OpsBooking[], team: OpsAgent[]) => {
  const fallbackDate = toInputDate(new Date());
  const bookingRef = bookings[0]?.id || "BKG-OPS-4001";
  const bookingDestination = (bookings[0]?.destination || "Dubai, UAE").split(",")[0];
  const bookingClient = bookings[0]?.clientName || "Apex Holidays";

  const seed =
    seedTasks.length > 0
      ? [...seedTasks]
      : [
          {
            id: "rt-1",
            bookingRef,
            client: bookingClient,
            destination: bookingDestination,
            status: "Processing",
            urgency: "High",
            assigneeId: team[0]?.id || null,
            travelDate: fallbackDate,
            progress: 45,
          },
        ];

  if (seed.length >= REPORT_TARGET_TASKS) return seed;

  const generated = [...seed];
  const teamIds = team.map((member) => member.id);

  for (let i = 0; generated.length < REPORT_TARGET_TASKS; i += 1) {
    const seq = generated.length + 1;
    const booking = bookings[seq % bookings.length];
    const status = REPORT_TASK_STATUSES[seq % REPORT_TASK_STATUSES.length];
    const urgency = REPORT_TASK_URGENCY[(seq + 1) % REPORT_TASK_URGENCY.length];
    const assigneeId = status === "Unassigned" ? null : teamIds.length ? teamIds[seq % teamIds.length] : null;
    const progress =
      status === "Ready"
        ? 100
        : status === "Voucher Pending"
        ? 76 + (seq % 18)
        : status === "Blocked"
        ? 20 + (seq % 20)
        : status === "Processing"
        ? 30 + (seq % 50)
        : 8 + (seq % 20);

    generated.push({
      id: `rt-${seq}`,
      bookingRef: booking?.id || `BKG-OPS-${String(4000 + seq).padStart(4, "0")}`,
      client: booking?.clientName || REPORT_CLIENT_NAMES[seq % REPORT_CLIENT_NAMES.length],
      destination: (booking?.destination || REPORT_DESTINATIONS[seq % REPORT_DESTINATIONS.length]).split(",")[0].trim(),
      status,
      urgency,
      assigneeId,
      travelDate: shiftDate(booking?.travelStartDate || fallbackDate, (seq % 18) - 6),
      progress: Math.min(100, progress),
    });
  }

  return generated;
};

const formatNumber = (value: number) => value.toLocaleString();

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

const daysUntil = (dateString: string) => {
  const target = new Date(dateString);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const average = (values: number[]) => {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const formatDelta = (delta: number) => {
  if (!Number.isFinite(delta) || delta === 0) return "0% vs previous period";
  const rounded = Math.abs(delta).toFixed(1);
  return `${delta > 0 ? "+" : "-"}${rounded}% vs previous period`;
};

const normalizeStatusKey = (label: string) => label.toLowerCase().trim();

const StatusPill = ({ label }: { label: string }) => (
  <Badge className={clsx("border", STATUS_STYLES[normalizeStatusKey(label)] || "bg-slate-100 text-slate-700 border-slate-200")}>
    {label}
  </Badge>
);

const Sparkline = ({ points, tone }: { points: number[]; tone: "neutral" | "positive" | "warning" | "critical" }) => {
  const barColor =
    tone === "critical" ? "bg-red-400" : tone === "warning" ? "bg-orange-400" : tone === "positive" ? "bg-emerald-400" : "bg-slate-400";
  const maxPoint = Math.max(...points, 1);

  return (
    <div className="flex h-6 items-end gap-0.5" aria-hidden>
      {points.map((point, index) => (
        <span
          key={`${point}-${index}`}
          className={clsx("w-1.5 rounded-sm", barColor)}
          style={{ height: `${Math.max(12, Math.round((point / maxPoint) * 100))}%` }}
        />
      ))}
    </div>
  );
};

const KpiCard = ({ item }: { item: KpiItem }) => (
  <Card className="border-slate-200 bg-white shadow-sm">
    <CardContent className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{item.label}</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{item.valueLabel}</div>
        </div>
        <Sparkline points={item.sparkline} tone={item.tone} />
      </div>
      <div className="mt-3 flex items-center gap-1 text-xs font-medium">
        {item.trend > 0 ? (
          <ArrowUp className={clsx("h-3.5 w-3.5", item.tone === "critical" ? "text-red-600" : "text-emerald-600")} />
        ) : item.trend < 0 ? (
          <ArrowDown className={clsx("h-3.5 w-3.5", item.tone === "critical" ? "text-emerald-600" : "text-red-600")} />
        ) : null}
        <span
          className={clsx(
            item.tone === "critical" && item.trend > 0 && "text-red-600",
            item.tone === "critical" && item.trend < 0 && "text-emerald-600",
            item.tone !== "critical" && item.trend > 0 && "text-emerald-600",
            item.tone !== "critical" && item.trend < 0 && "text-red-600",
            item.trend === 0 && "text-slate-500"
          )}
        >
          {formatDelta(item.trend)}
        </span>
      </div>
    </CardContent>
  </Card>
);

const EmptyState = ({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) => (
  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center">
    <div className="text-sm font-semibold text-slate-900">{title}</div>
    <div className="mt-1 text-xs text-slate-600">{message}</div>
    {actionLabel && onAction ? (
      <Button className="mt-4" size="sm" onClick={onAction}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);

const ReportsDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const team = useMemo(() => FALLBACK_TEAM, []);
  const bookings = useMemo(() => buildVisualMockBookings(FRONTEND_MOCK_BOOKINGS), []);
  const tasks = useMemo(() => buildVisualMockTasks(FRONTEND_MOCK_TASKS, bookings, team), [bookings, team]);
  const usingExpandedMockData =
    bookings.length > FRONTEND_MOCK_BOOKINGS.length || tasks.length > FRONTEND_MOCK_TASKS.length;

  const [draftFilters, setDraftFilters] = useState<ReportsFilters>(() => createDefaultFilters());
  const [filters, setFilters] = useState<ReportsFilters>(() => createDefaultFilters());
  const [activeSubTab, setActiveSubTab] = useState<ReportsSubTab>("overview");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [bookingGroupBy, setBookingGroupBy] = useState<GroupByOption>("destination");
  const [savedView, setSavedView] = useState<SavedView>("default");
  const [sortKey, setSortKey] = useState<DetailColumnKey>("pendingSince");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [visibleColumns, setVisibleColumns] = useState<Record<DetailColumnKey, boolean>>(DEFAULT_VISIBLE_COLUMNS);
  const [showColumnsMenu, setShowColumnsMenu] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const enrichedBookings = useMemo<ReportBookingRow[]>(() => {
    return bookings.map((booking, index) => {
      const destinationKey = booking.destination.split(",")[0].trim().toLowerCase();
      const vendor = DESTINATION_VENDOR_MAP[destinationKey] || `Global ${booking.destination.split(",")[0].trim()} Desk`;
      const source = SOURCE_OPTIONS[index % SOURCE_OPTIONS.length];
      const bookingType =
        booking.paxCount >= 10 ? "Group" : booking.clientName.toLowerCase().includes("corp") ? "Corporate" : "FIT";

      const pendingSinceDays =
        Math.max(1, booking.servicesTotal - booking.servicesBooked) +
        Math.max(0, booking.servicesBooked - booking.vouchersUploaded) +
        (index % 3);

      let currentStage = STAGE_SEQUENCE[index % STAGE_SEQUENCE.length];
      if (booking.servicesBooked < booking.servicesTotal * 0.5) currentStage = "Pending Confirmation";
      if (booking.vouchersUploaded < booking.servicesBooked && booking.servicesBooked >= booking.servicesTotal * 0.5) {
        currentStage = "Pending Voucher Issuance";
      }
      if (booking.supplierPaymentStatus === "Action Required") currentStage = "Payment Follow-up";
      if (booking.servicesBooked === booking.servicesTotal && booking.vouchersUploaded === booking.servicesTotal) {
        currentStage = "Closure";
      }

      const bookingStatus: ReportBookingStatus =
        currentStage === "Closure" ? "Completed" : booking.servicesBooked > 0 ? "In Progress" : "Pending";

      const overdueTaskCount =
        (booking.supplierPaymentStatus === "Action Required" ? 1 : 0) +
        (booking.vouchersUploaded < booking.servicesBooked ? 1 : 0) +
        (pendingSinceDays > 6 ? 1 : 0);
      const pendingTaskCount = Math.max(1, booking.servicesTotal - booking.servicesBooked + overdueTaskCount + (index % 2));

      const slaStatus: ReportSlaStatus =
        pendingSinceDays >= 8 || overdueTaskCount >= 2 ? "Breach" : pendingSinceDays >= 5 ? "At Risk" : "On Track";

      const travelCountdown = daysUntil(booking.travelStartDate);
      const priority: ReportPriority =
        travelCountdown <= 2 || slaStatus === "Breach" ? "High" : travelCountdown <= 7 || slaStatus === "At Risk" ? "Medium" : "Low";

      const reconciliationStatus: ReconciliationStatus =
        booking.supplierPaymentStatus === "Action Required"
          ? "Mismatch"
          : index % 4 === 0
          ? "Pending"
          : "Reconciled";

      const tatHours = pendingSinceDays * 4 + (booking.supplierPaymentStatus === "Action Required" ? 8 : 2);
      const lastUpdate = new Date(Date.now() - (index + pendingSinceDays) * 3600 * 1000 * 4).toISOString();

      return {
        ...booking,
        bookingType,
        source,
        vendor,
        assignedOperator: booking.agentName,
        currentStage,
        bookingStatus,
        pendingSinceDays,
        tatHours,
        slaStatus,
        lastUpdate,
        priority,
        pendingTaskCount,
        overdueTaskCount,
        reconciliationStatus,
      };
    });
  }, [bookings]);

  const teamMemberMap = useMemo(() => {
    const map = new Map<string, string>();
    team.forEach((member) => map.set(member.id, member.name));
    return map;
  }, [team]);

  const allTaskRows = useMemo<TaskReportRow[]>(() => {
    const categoryByStatus: Record<string, string> = {
      Unassigned: "Handover Intake",
      Processing: "Booking Processing",
      Blocked: "Vendor Follow-up",
      "Voucher Pending": "Voucher Issuance",
      Ready: "Closure Dispatch",
    };

    return tasks.map((task) => {
      const owner = task.assigneeId ? teamMemberMap.get(task.assigneeId) || "Unassigned" : "Unassigned";
      const delayDays = Math.max(0, -daysUntil(task.travelDate)) + (task.status === "Blocked" ? 2 : 0);
      const statusKey: TaskReportRow["statusKey"] =
        task.status === "Ready"
          ? "completed"
          : task.status === "Blocked"
          ? "overdue"
          : task.status === "Processing"
          ? "in progress"
          : "pending";

      const completionTime = statusKey === "completed" ? `${Math.max(8, Math.round((100 - task.progress) / 2 + 10))}h` : "--";
      const priority: ReportPriority = task.urgency === "High" ? "High" : task.urgency === "Low" ? "Low" : "Medium";

      return {
        id: task.id,
        taskName:
          task.status === "Blocked"
            ? `Resolve supplier block for ${task.destination}`
            : task.status === "Voucher Pending"
            ? `Issue vouchers for ${task.destination}`
            : task.status === "Ready"
            ? `Dispatch travel kit for ${task.destination}`
            : `Process booking execution for ${task.destination}`,
        bookingRef: task.bookingRef,
        owner,
        dueDate: task.travelDate,
        status: task.status,
        statusKey,
        delayDays,
        priority,
        completionTime,
        escalated: (task.urgency === "High" && task.status === "Blocked") || delayDays > 0,
        category: categoryByStatus[task.status] || "Ops Execution",
      };
    });
  }, [tasks, teamMemberMap]);

  const isDateInRange = (date: string, startDate: string, endDate: string) => {
    if (!startDate || !endDate) return true;
    const value = new Date(date).getTime();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    return value >= start && value <= end;
  };

  const filteredBookings = useMemo(() => {
    const search = filters.search.toLowerCase().trim();
    const useBookingFilters = activeSubTab === "bookingReports";
    const useVendorFilters = activeSubTab === "vendorReconciliation";
    const useSlaFilters = activeSubTab === "slaHandover";
    const useOverviewFilters = activeSubTab === "overview";

    return enrichedBookings.filter((booking) => {
      if (!isDateInRange(booking.travelStartDate, filters.startDate, filters.endDate)) return false;
      if ((useOverviewFilters || useBookingFilters) && filters.bookingType !== "all" && booking.bookingType !== filters.bookingType) return false;
      if ((useOverviewFilters || useBookingFilters || useVendorFilters) && filters.destination !== "all" && booking.destination !== filters.destination) return false;
      if ((useBookingFilters || useVendorFilters) && filters.vendor !== "all" && booking.vendor !== filters.vendor) return false;
      if ((useBookingFilters || useSlaFilters) && filters.teamMember !== "all" && booking.assignedOperator !== filters.teamMember) return false;
      if ((useBookingFilters || useVendorFilters || useSlaFilters) && filters.stage !== "all" && booking.currentStage !== filters.stage) return false;
      if ((useBookingFilters || useVendorFilters) && filters.bookingStatus !== "all" && normalizeStatusKey(booking.bookingStatus) !== filters.bookingStatus) return false;
      if ((useBookingFilters || useVendorFilters) && filters.reconciliationStatus !== "all" && normalizeStatusKey(booking.reconciliationStatus) !== filters.reconciliationStatus) return false;
      if ((useBookingFilters || useVendorFilters || useSlaFilters) && filters.priority !== "all" && normalizeStatusKey(booking.priority) !== filters.priority) return false;
      if ((useBookingFilters || useSlaFilters) && filters.slaRisk !== "all" && normalizeStatusKey(booking.slaStatus) !== filters.slaRisk) return false;
      if ((useOverviewFilters || useBookingFilters) && filters.source !== "all" && booking.source !== filters.source) return false;

      if (search) {
        const haystack = [
          booking.id,
          booking.clientName,
          booking.assignedOperator,
          booking.vendor,
          booking.destination,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    });
  }, [activeSubTab, enrichedBookings, filters]);

  const filteredTaskRows = useMemo(() => {
    const search = filters.search.toLowerCase().trim();
    const useTaskTeamFilters = activeSubTab === "taskTeam";

    return allTaskRows.filter((task) => {
      if (!isDateInRange(task.dueDate, filters.startDate, filters.endDate)) return false;
      if (useTaskTeamFilters && filters.taskStatus !== "all" && normalizeStatusKey(task.status) !== filters.taskStatus) return false;
      if (useTaskTeamFilters && filters.priority !== "all" && normalizeStatusKey(task.priority) !== filters.priority) return false;
      if (useTaskTeamFilters && filters.teamMember !== "all" && task.owner !== filters.teamMember) return false;
      if (useTaskTeamFilters && filters.taskEscalation === "yes" && !task.escalated) return false;
      if (useTaskTeamFilters && filters.taskEscalation === "no" && task.escalated) return false;

      if (search) {
        const haystack = [task.taskName, task.bookingRef, task.owner, task.category].join(" ").toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });
  }, [activeSubTab, allTaskRows, filters]);

  const vendorRows = useMemo<VendorReportRow[]>(() => {
    const grouped = new Map<string, ReportBookingRow[]>();

    filteredBookings.forEach((booking) => {
      const existing = grouped.get(booking.vendor) || [];
      existing.push(booking);
      grouped.set(booking.vendor, existing);
    });

    return Array.from(grouped.entries())
      .map(([vendorName, rows]) => {
        const pendingConfirmations = rows.filter(
          (row) => row.currentStage === "Pending Confirmation" || row.currentStage === "Vendor Response Pending"
        ).length;
        const pendingVouchers = rows.filter((row) => row.currentStage === "Pending Voucher Issuance").length;
        const reconciliationMismatches = rows.filter((row) => row.reconciliationStatus === "Mismatch").length;
        const delayedFulfilments = rows.filter((row) => row.slaStatus !== "On Track").length;
        const escalationCount = rows.filter((row) => row.priority === "High" || row.slaStatus === "Breach").length;
        const avgResponseHours = Math.round(average(rows.map((row) => row.pendingSinceDays * 4 + 6)));
        const issueRatePercent = Math.round(((reconciliationMismatches + delayedFulfilments) / Math.max(1, rows.length)) * 100);

        return {
          vendorName,
          totalLinkedBookings: rows.length,
          pendingConfirmations,
          avgResponseHours,
          pendingVouchers,
          issueRatePercent,
          reconciliationMismatches,
          delayedFulfilments,
          escalationCount,
        };
      })
      .sort((a, b) => b.totalLinkedBookings - a.totalLinkedBookings);
  }, [filteredBookings]);

  const handoverRows = useMemo<HandoverRow[]>(() => {
    const useHandoverFilters = activeSubTab === "slaHandover";
    const rows = filteredBookings.map((booking, index) => {
      const fromTeam: HandoverRow["fromTeam"] = index % 2 === 0 ? "Sales" : "Operations";
      const toTeam: HandoverRow["toTeam"] = fromTeam === "Sales" ? "Operations" : "Support";
      const pendingSinceDays = Math.max(1, booking.pendingSinceDays - (index % 2));
      const status: HandoverRow["status"] =
        pendingSinceDays >= 5 ? "Delayed" : pendingSinceDays >= 3 ? "Pending" : "In Progress";
      const escalationLevel: HandoverRow["escalationLevel"] =
        pendingSinceDays >= 8 ? "L3" : pendingSinceDays >= 5 ? "L2" : "L1";

      return {
        id: `HO-${1800 + index}`,
        bookingId: booking.id,
        fromTeam,
        toTeam,
        pendingSinceDays,
        owner: index % 5 === 0 ? "Unassigned" : booking.assignedOperator,
        status,
        delayDurationHours: pendingSinceDays * 6,
        escalationLevel,
      };
    });

    return rows.filter((row) => {
      if (useHandoverFilters && filters.handoverStatus !== "all" && normalizeStatusKey(row.status) !== filters.handoverStatus) return false;
      if (useHandoverFilters && filters.escalationLevel !== "all" && normalizeStatusKey(row.escalationLevel) !== filters.escalationLevel) return false;
      return true;
    });
  }, [activeSubTab, filteredBookings, filters.escalationLevel, filters.handoverStatus]);

  const teamWorkloadRows = useMemo<TeamWorkloadRow[]>(() => {
    const names = new Set<string>();
    filteredBookings.forEach((row) => names.add(row.assignedOperator));
    filteredTaskRows.forEach((row) => names.add(row.owner));

    const rows = Array.from(names).map((name) => {
      const assignedBookings = filteredBookings.filter((row) => row.assignedOperator === name).length;
      const openTasks = filteredTaskRows.filter((row) => row.owner === name && row.statusKey !== "completed").length;
      const overdueTasks = filteredTaskRows.filter((row) => row.owner === name && row.delayDays > 0).length;
      const slaRiskBookings = filteredBookings.filter(
        (row) => row.assignedOperator === name && row.slaStatus !== "On Track"
      ).length;
      const avgHandlingHours = average(
        filteredBookings.filter((row) => row.assignedOperator === name).map((row) => row.tatHours)
      );
      const closuresCompleted = filteredBookings.filter(
        (row) => row.assignedOperator === name && row.bookingStatus === "Completed"
      ).length;
      const vendorFollowupsPending = filteredBookings.filter(
        (row) => row.assignedOperator === name && row.currentStage === "Vendor Response Pending"
      ).length;

      const utilizationRaw = openTasks * 8 + assignedBookings * 6 + overdueTasks * 10;
      const utilization = clamp(Math.round((utilizationRaw / 180) * 100), 0, 180);
      const loadStatus: TeamLoadStatus =
        utilization > 120 ? "Overloaded" : utilization >= 85 ? "Near Capacity" : "Balanced";

      return {
        name,
        assignedBookings,
        openTasks,
        overdueTasks,
        slaRiskBookings,
        avgHandlingHours,
        closuresCompleted,
        vendorFollowupsPending,
        utilization,
        loadStatus,
      };
    });

    return rows.sort((a, b) => b.utilization - a.utilization);
  }, [filteredBookings, filteredTaskRows]);

  const kpis = useMemo<KpiItem[]>(() => {
    const totalActive = filteredBookings.length;
    const pendingConfirmations = filteredBookings.filter((row) => row.currentStage === "Pending Confirmation").length;
    const pendingVoucher = filteredBookings.filter((row) => row.currentStage === "Pending Voucher Issuance").length;
    const overdueTasks = filteredTaskRows.filter((row) => row.statusKey === "overdue" || row.delayDays > 0).length;
    const slaRisk = filteredBookings.filter((row) => row.slaStatus !== "On Track").length;
    const vendorPending = filteredBookings.filter((row) => row.currentStage === "Vendor Response Pending").length;
    const handoverPending = handoverRows.filter((row) => row.status === "Pending" || row.status === "Delayed").length;
    const closedCases = filteredBookings.filter((row) => row.bookingStatus === "Completed").length;
    const avgProcessing = average(filteredBookings.map((row) => row.tatHours));
    const reconExceptions = filteredBookings.filter((row) => row.reconciliationStatus === "Mismatch").length;

    const values = [
      { key: "totalActive", label: "Total Active Bookings", value: totalActive, tone: "neutral" as const },
      { key: "pendingConfirmations", label: "Pending Confirmations", value: pendingConfirmations, tone: "warning" as const },
      { key: "pendingVoucher", label: "Pending Voucher Issuance", value: pendingVoucher, tone: "warning" as const },
      { key: "overdueTasks", label: "Overdue Tasks", value: overdueTasks, tone: "critical" as const },
      { key: "slaRisk", label: "SLA Risk Bookings", value: slaRisk, tone: "critical" as const },
      { key: "vendorPending", label: "Vendor Response Pending", value: vendorPending, tone: "warning" as const },
      { key: "handoverPending", label: "Handover Pending", value: handoverPending, tone: "warning" as const },
      { key: "closedCases", label: "Closed / Completed Cases", value: closedCases, tone: "positive" as const },
      { key: "avgProcessing", label: "Avg Processing Time", value: Math.round(avgProcessing * 10) / 10, tone: "neutral" as const },
      { key: "reconExceptions", label: "Reconciliation Exceptions", value: reconExceptions, tone: "critical" as const },
    ];

    return values.map((entry, index) => {
      const previous = Math.max(1, Math.round((entry.value as number) * (0.82 + (index % 4) * 0.05)));
      const trend = ((entry.value - previous) / previous) * 100;
      const sparkline = [
        Math.max(4, Math.round(entry.value * 0.7) + (index % 3)),
        Math.max(4, Math.round(entry.value * 0.75) + (index % 4)),
        Math.max(4, Math.round(entry.value * 0.8)),
        Math.max(4, Math.round(entry.value * 0.85)),
        Math.max(4, Math.round(entry.value * 0.9) + (index % 2)),
        Math.max(4, Math.round(entry.value * 0.95)),
        Math.max(4, Math.round(entry.value)),
      ];

      return {
        ...entry,
        trend,
        sparkline,
        valueLabel: entry.key === "avgProcessing" ? `${entry.value}h` : formatNumber(entry.value),
      };
    });
  }, [filteredBookings, filteredTaskRows, handoverRows]);

  const trendLabels = useMemo(() => {
    const base = new Date();
    return Array.from({ length: 8 }).map((_, index) => {
      const date = new Date(base);
      date.setDate(base.getDate() - (7 - index));
      return date.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
    });
  }, []);

  const overviewTrendData = useMemo(() => {
    const bookingCount = Math.max(1, filteredBookings.length);
    const taskCount = Math.max(1, filteredTaskRows.length);

    return trendLabels.map((label, index) => {
      const momentum = 0.72 + index * 0.06;
      const bookingsValue = Math.max(0, Math.round(bookingCount * momentum + (index % 3 === 0 ? 2 : -1)));
      const workloadValue = Math.max(0, Math.round(taskCount * momentum + (index % 2 === 0 ? 1 : -2)));
      const onTime = Math.max(0, Math.round(workloadValue * 0.72));
      const overdue = Math.max(0, Math.round(workloadValue * 0.18) + (index % 3));
      const slaRisk = Math.max(0, Math.round(bookingsValue * 0.24) + (index % 2));
      const vendorPending = Math.max(0, Math.round(bookingsValue * 0.18) + (index % 2));
      const handoverPending = Math.max(0, Math.round(bookingsValue * 0.12) + (index % 3));
      const closures = Math.max(0, Math.round(bookingsValue * 0.32));
      const taskCompleted = Math.max(0, Math.round(workloadValue * 0.58));

      return {
        label,
        bookings: bookingsValue,
        workload: workloadValue,
        onTime,
        overdue,
        slaRisk,
        vendorPending,
        handoverPending,
        closures,
        taskCompleted,
      };
    });
  }, [filteredBookings.length, filteredTaskRows.length, trendLabels]);

  const bookingStatusDistribution = useMemo(() => {
    const pending = filteredBookings.filter((row) => row.bookingStatus === "Pending").length;
    const inProgress = filteredBookings.filter((row) => row.bookingStatus === "In Progress").length;
    const completed = filteredBookings.filter((row) => row.bookingStatus === "Completed").length;

    return [
      { name: "Pending", value: pending, color: "#F59E0B" },
      { name: "In Progress", value: inProgress, color: "#3B82F6" },
      { name: "Completed", value: completed, color: "#22C55E" },
    ];
  }, [filteredBookings]);

  const pendingStageBreakdown = useMemo(() => {
    return [
      { name: "Pending Confirmation", value: filteredBookings.filter((row) => row.currentStage === "Pending Confirmation").length },
      {
        name: "Vendor Response",
        value: filteredBookings.filter((row) => row.currentStage === "Vendor Response Pending").length,
      },
      {
        name: "Voucher Issuance",
        value: filteredBookings.filter((row) => row.currentStage === "Pending Voucher Issuance").length,
      },
      { name: "Payment Follow-up", value: filteredBookings.filter((row) => row.currentStage === "Payment Follow-up").length },
      { name: "Closure", value: filteredBookings.filter((row) => row.currentStage === "Closure").length },
    ];
  }, [filteredBookings]);

  const bookingGroupSummary = useMemo(() => {
    const grouped = new Map<string, number>();

    filteredBookings.forEach((booking) => {
      let key = booking.destination;
      if (bookingGroupBy === "stage") key = booking.currentStage;
      if (bookingGroupBy === "operator") key = booking.assignedOperator;
      if (bookingGroupBy === "source") key = booking.source;
      if (bookingGroupBy === "priority") key = booking.priority;

      grouped.set(key, (grouped.get(key) || 0) + 1);
    });

    return Array.from(grouped.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [filteredBookings, bookingGroupBy]);

  const taskCategorySummary = useMemo(() => {
    const grouped = new Map<string, number>();
    filteredTaskRows.forEach((row) => grouped.set(row.category, (grouped.get(row.category) || 0) + 1));
    return Array.from(grouped.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredTaskRows]);

  const stageTatData = useMemo(() => {
    return STAGE_SEQUENCE.map((stage, index) => {
      const rows = filteredBookings.filter((booking) => booking.currentStage === stage);
      const avgHours = Math.round(average(rows.map((booking) => booking.tatHours + index * 2)) || 0);
      return {
        stage,
        avgHours,
      };
    });
  }, [filteredBookings]);

  const slaDonutData = useMemo(() => {
    const compliant = filteredBookings.filter((booking) => booking.slaStatus === "On Track").length;
    const nearBreach = filteredBookings.filter((booking) => booking.slaStatus === "At Risk").length;
    const breach = filteredBookings.filter((booking) => booking.slaStatus === "Breach").length;

    return [
      { name: "Compliant", value: compliant, color: "#22C55E" },
      { name: "Near Breach", value: nearBreach, color: "#F97316" },
      { name: "Breach", value: breach, color: "#EF4444" },
    ];
  }, [filteredBookings]);

  const stageHeatmapData = useMemo(() => {
    const priorities: ReportPriority[] = ["High", "Medium", "Low"];

    return STAGE_SEQUENCE.map((stage) => {
      const stageRows = filteredBookings.filter((booking) => booking.currentStage === stage);
      const cells = priorities.map((priority) => {
        const value = stageRows.filter((booking) => booking.priority === priority).length;
        return { priority, value };
      });
      return { stage, cells };
    });
  }, [filteredBookings]);

  const bottleneckInsights = useMemo(() => {
    const delayedStage = stageTatData.reduce((max, item) => (item.avgHours > max.avgHours ? item : max), {
      stage: "Pending Confirmation",
      avgHours: 0,
    });

    const overloadedOperator =
      teamWorkloadRows.length > 0
        ? teamWorkloadRows.reduce((max, item) => (item.utilization > max.utilization ? item : max), teamWorkloadRows[0])
        : null;

    const topVendorPending =
      vendorRows.length > 0
        ? vendorRows.reduce((max, item) =>
            item.pendingConfirmations > max.pendingConfirmations ? item : max
          , vendorRows[0])
        : null;

    const destinationMap = new Map<string, number>();
    filteredBookings.forEach((booking) => {
      destinationMap.set(booking.destination, (destinationMap.get(booking.destination) || 0) + 1);
    });
    const topDestination = Array.from(destinationMap.entries()).sort((a, b) => b[1] - a[1])[0];

    const topTaskBacklog = taskCategorySummary[0];
    const reconDelayCount = filteredBookings.filter((booking) => booking.reconciliationStatus === "Mismatch").length;
    const holdReasonCount = filteredTaskRows.filter((task) => task.status === "Blocked").length;
    const likelyBreachSoon = filteredBookings.filter(
      (booking) => booking.slaStatus === "At Risk" && booking.pendingSinceDays >= 4
    ).length;

    return [
      {
        severity: "High",
        icon: ShieldAlert,
        title: `Most delayed stage: ${delayedStage.stage}`,
        detail: `Average stage turnaround ${delayedStage.avgHours}h.`,
        cta: "View Cases",
      },
      overloadedOperator
        ? {
            severity: overloadedOperator.loadStatus === "Overloaded" ? "High" : "Medium",
            icon: Users,
            title: `Most overloaded operator: ${overloadedOperator.name}`,
            detail: `${overloadedOperator.utilization}% utilization with ${overloadedOperator.openTasks} open tasks.`,
            cta: "Assign",
          }
        : {
            severity: "Low",
            icon: Users,
            title: "Team workload is balanced",
            detail: "No operator currently over threshold.",
            cta: "View Team",
          },
      topVendorPending
        ? {
            severity: "High",
            icon: AlertTriangle,
            title: `Vendor with highest pending response: ${topVendorPending.vendorName}`,
            detail: `${topVendorPending.pendingConfirmations} pending confirmations and ${topVendorPending.escalationCount} escalations.`,
            cta: "Escalate",
          }
        : {
            severity: "Low",
            icon: CheckCircle2,
            title: "Vendor response queues are clear",
            detail: "No vendors currently pending confirmation.",
            cta: "View Vendors",
          },
      {
        severity: "Medium",
        icon: Clock3,
        title: `Destination with highest ops volume: ${topDestination?.[0] || "--"}`,
        detail: `${topDestination?.[1] || 0} active bookings in execution.`,
        cta: "View Cases",
      },
      {
        severity: "Medium",
        icon: AlertTriangle,
        title: `Task type with most backlog: ${topTaskBacklog?.category || "--"}`,
        detail: `${topTaskBacklog?.count || 0} pending tasks in queue.`,
        cta: "Open Queue",
      },
      {
        severity: reconDelayCount > 0 ? "High" : "Low",
        icon: ShieldAlert,
        title: "Reconciliation issues affecting closure",
        detail: `${reconDelayCount} mismatch cases delaying closure timelines.`,
        cta: "View Exceptions",
      },
      {
        severity: holdReasonCount > 0 ? "Medium" : "Low",
        icon: AlertTriangle,
        title: "Common operational hold reason",
        detail: `${holdReasonCount} tasks currently blocked by supplier dependencies.`,
        cta: "Review Blockers",
      },
      {
        severity: likelyBreachSoon > 0 ? "High" : "Low",
        icon: ShieldAlert,
        title: "Bookings likely to breach SLA soon",
        detail: `${likelyBreachSoon} bookings near breach in the next execution window.`,
        cta: "Escalate",
      },
    ];
  }, [filteredBookings, filteredTaskRows, vendorRows, teamWorkloadRows, stageTatData, taskCategorySummary]);

  const detailRows = filteredBookings;

  const sortedDetailRows = useMemo(() => {
    const rows = [...detailRows];

    const getSortValue = (row: ReportBookingRow, key: DetailColumnKey) => {
      if (key === "bookingRef") return row.id;
      if (key === "client") return row.clientName;
      if (key === "destination") return row.destination;
      if (key === "travelDate") return new Date(row.travelStartDate).getTime();
      if (key === "assignedTo") return row.assignedOperator;
      if (key === "currentStage") return row.currentStage;
      if (key === "bookingStatus") return row.bookingStatus;
      if (key === "pendingTaskCount") return row.pendingTaskCount;
      if (key === "overdueTaskCount") return row.overdueTaskCount;
      if (key === "vendor") return row.vendor;
      if (key === "pendingSince") return row.pendingSinceDays;
      if (key === "slaStatus") return row.slaStatus;
      if (key === "reconciliationStatus") return row.reconciliationStatus;
      if (key === "lastActivity") return new Date(row.lastUpdate).getTime();
      if (key === "priority") return row.priority;
      return row.id;
    };

    rows.sort((a, b) => {
      const left = getSortValue(a, sortKey);
      const right = getSortValue(b, sortKey);

      if (typeof left === "number" && typeof right === "number") {
        return sortDirection === "asc" ? left - right : right - left;
      }

      const leftString = String(left).toLowerCase();
      const rightString = String(right).toLowerCase();

      if (leftString < rightString) return sortDirection === "asc" ? -1 : 1;
      if (leftString > rightString) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [detailRows, sortDirection, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sortedDetailRows.length / pageSize));

  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedDetailRows.slice(start, start + pageSize);
  }, [page, pageSize, sortedDetailRows]);

  useEffect(() => {
    setPage(1);
    setSelectedRows([]);
  }, [filters, pageSize, sortDirection, sortKey]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const destinationOptions = useMemo(() => Array.from(new Set(enrichedBookings.map((row) => row.destination))), [enrichedBookings]);
  const vendorOptions = useMemo(() => Array.from(new Set(enrichedBookings.map((row) => row.vendor))), [enrichedBookings]);
  const teamMemberOptions = useMemo(() => {
    const members = new Set<string>();
    enrichedBookings.forEach((row) => members.add(row.assignedOperator));
    allTaskRows.forEach((row) => members.add(row.owner));
    return Array.from(members).sort((a, b) => a.localeCompare(b));
  }, [allTaskRows, enrichedBookings]);

  const activeFilterChips = useMemo(() => {
    const chips: string[] = [];
    const isOverview = activeSubTab === "overview";
    const isBooking = activeSubTab === "bookingReports";
    const isTaskTeam = activeSubTab === "taskTeam";
    const isVendor = activeSubTab === "vendorReconciliation";
    const isSlaHandover = activeSubTab === "slaHandover";

    if (filters.preset !== "last7") chips.push(PRESET_LABELS[filters.preset]);
    if ((isOverview || isBooking) && filters.bookingType !== "all") chips.push(`Type: ${filters.bookingType}`);
    if ((isOverview || isBooking || isVendor) && filters.destination !== "all") chips.push(`Destination: ${filters.destination}`);
    if ((isOverview || isBooking || isVendor) && filters.vendor !== "all") chips.push(`Vendor: ${filters.vendor}`);
    if ((isBooking || isTaskTeam || isSlaHandover) && filters.teamMember !== "all") chips.push(`Team: ${filters.teamMember}`);
    if ((isBooking || isVendor) && filters.stage !== "all") chips.push(`Stage: ${filters.stage}`);
    if ((isBooking || isVendor) && filters.bookingStatus !== "all") chips.push(`Booking: ${filters.bookingStatus}`);
    if ((isBooking || isVendor) && filters.reconciliationStatus !== "all") chips.push(`Reconciliation: ${filters.reconciliationStatus}`);
    if (isTaskTeam && filters.taskStatus !== "all") chips.push(`Task: ${filters.taskStatus}`);
    if (isTaskTeam && filters.taskEscalation !== "all") chips.push(`Task Escalation: ${filters.taskEscalation === "yes" ? "Escalated" : "Not Escalated"}`);
    if (!isOverview && filters.priority !== "all") chips.push(`Priority: ${filters.priority}`);
    if ((isBooking || isSlaHandover) && filters.slaRisk !== "all") chips.push(`SLA: ${filters.slaRisk}`);
    if (isSlaHandover && filters.handoverStatus !== "all") chips.push(`Handover: ${filters.handoverStatus}`);
    if (isSlaHandover && filters.escalationLevel !== "all") chips.push(`Escalation: ${filters.escalationLevel.toUpperCase()}`);
    if ((isOverview || isBooking) && filters.source !== "all") chips.push(`Source: ${filters.source}`);
    if (filters.search.trim()) chips.push(`Search: ${filters.search.trim()}`);
    return chips;
  }, [activeSubTab, filters]);

  const applyPresetToDraft = (preset: ReportPreset) => {
    setDraftFilters((previous) => {
      if (preset === "custom") return { ...previous, preset };
      const range = getPresetRange(preset);
      return { ...previous, preset, startDate: range.startDate, endDate: range.endDate };
    });
  };

  const activeSubTabLabel = useMemo(
    () => REPORT_SUB_TABS.find((tab) => tab.key === activeSubTab)?.label || "Overview",
    [activeSubTab]
  );

  const exportableRowCount = useMemo(() => {
    if (activeSubTab === "bookingReports") return sortedDetailRows.length;
    if (activeSubTab === "taskTeam") return filteredTaskRows.length;
    if (activeSubTab === "vendorReconciliation") return vendorRows.length;
    if (activeSubTab === "slaHandover") return handoverRows.length;
    return filteredBookings.length;
  }, [activeSubTab, filteredBookings.length, filteredTaskRows.length, handoverRows.length, sortedDetailRows.length, vendorRows.length]);

  const applyFilters = () => {
    setFilters(draftFilters);
    setShowExportMenu(false);
    setFiltersDrawerOpen(false);
    setExportMessage("");
  };

  const resetFilters = () => {
    const defaults = createDefaultFilters();
    setDraftFilters(defaults);
    setFilters(defaults);
    setSavedView("default");
    setShowExportMenu(false);
    setFiltersDrawerOpen(false);
    setExportMessage("");
  };

  const clearDraftFilters = () => {
    setDraftFilters(createDefaultFilters());
  };

  const openFiltersDrawer = () => {
    setDraftFilters(filters);
    setShowExportMenu(false);
    setFiltersDrawerOpen(true);
  };

  const closeFiltersDrawer = () => {
    setDraftFilters(filters);
    setFiltersDrawerOpen(false);
  };

  const triggerExport = (format: "PDF" | "Excel" | "CSV") => {
    setExportMessage(
      `${format} export prepared for ${activeSubTabLabel} (${exportableRowCount} rows, ${activeFilterChips.length || 0} filters).`
    );
    setShowExportMenu(false);
  };

  const applySavedView = (view: SavedView) => {
    const base = createDefaultFilters();
    let next: ReportsFilters = base;

    if (view === "slaRisk") {
      next = { ...base, slaRisk: "at risk", bookingStatus: "in progress", priority: "high" };
    }

    if (view === "vendorDelays") {
      next = { ...base, taskStatus: "blocked", bookingStatus: "in progress" };
    }

    if (view === "teamOverload") {
      next = { ...base, priority: "high", taskStatus: "processing" };
    }

    setSavedView(view);
    setDraftFilters(next);
    setFilters(next);
  };

  const handleSort = (key: DetailColumnKey) => {
    if (sortKey === key) {
      setSortDirection((previous) => (previous === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDirection("asc");
  };

  const toggleRowSelection = (bookingId: string) => {
    setSelectedRows((previous) =>
      previous.includes(bookingId) ? previous.filter((id) => id !== bookingId) : [...previous, bookingId]
    );
  };

  const pageSelectionState = useMemo(() => {
    const ids = paginatedRows.map((row) => row.id);
    const selected = ids.filter((id) => selectedRows.includes(id));
    return {
      total: ids.length,
      selected: selected.length,
      allSelected: ids.length > 0 && selected.length === ids.length,
    };
  }, [paginatedRows, selectedRows]);

  const togglePageSelection = () => {
    const ids = paginatedRows.map((row) => row.id);
    if (pageSelectionState.allSelected) {
      setSelectedRows((previous) => previous.filter((id) => !ids.includes(id)));
      return;
    }
    setSelectedRows((previous) => Array.from(new Set([...previous, ...ids])));
  };

  const toggleColumn = (key: DetailColumnKey) => {
    setVisibleColumns((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const tableExportCount = selectedRows.length || sortedDetailRows.length;

  return (
    <OperationsLayout subtitle="View operational performance, workload, bottlenecks, and delivery efficiency in one place.">
      <div className="space-y-5 pb-8">
        <Card className="sticky top-0 z-20 border-slate-200 bg-white shadow-sm">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900">Operations Reports</div>
                <div className="text-xs text-slate-500">
                  Analyze booking execution, task discipline, supplier performance, team workload, and SLA health.
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Period: {PRESET_LABELS[filters.preset]} • {formatDate(filters.startDate)} to {formatDate(filters.endDate)}
                </div>
                {usingExpandedMockData ? (
                  <div className="mt-1 text-[11px] text-blue-600">
                    Mock dataset expanded for visual reporting density.
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={openFiltersDrawer}>
                  <SlidersHorizontal className="h-4 w-4" />
                  {activeSubTab === "overview"
                    ? "Overview Filters"
                    : activeSubTab === "bookingReports"
                    ? "Booking Filters"
                    : activeSubTab === "taskTeam"
                    ? "Task & Team Filters"
                    : activeSubTab === "vendorReconciliation"
                    ? "Vendor Filters"
                    : "SLA Filters"}
                  {activeFilterChips.length ? (
                    <span className="rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      {activeFilterChips.length}
                    </span>
                  ) : null}
                </Button>

                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4" />
                  Reset
                </Button>

                <div className="relative">
                  <Button variant="outline" onClick={() => setShowExportMenu((previous) => !previous)}>
                    <Download className="h-4 w-4" />
                    Export
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  {showExportMenu ? (
                    <div className="absolute right-0 z-30 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        onClick={() => triggerExport("PDF")}
                      >
                        Export PDF
                      </button>
                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        onClick={() => triggerExport("Excel")}
                      >
                        Export Excel
                      </button>
                      <button
                        type="button"
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                        onClick={() => triggerExport("CSV")}
                      >
                        Export CSV
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
              {REPORT_SUB_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveSubTab(tab.key)}
                  className={clsx(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                    activeSubTab === tab.key
                      ? "bg-white text-orange-600 shadow-sm ring-1 ring-orange-200"
                      : "text-slate-600 hover:bg-white"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600">
                View: {activeSubTabLabel}
              </span>
              {activeFilterChips.length ? (
                activeFilterChips.map((chip) => (
                  <span key={chip} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
                    {chip}
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">No filters applied</span>
              )}
              <span className="ml-auto">Last refreshed: {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>

            {exportMessage ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{exportMessage}</div>
            ) : null}
          </CardContent>
        </Card>

        {activeSubTab === "overview" ? (
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              kpis.find((item) => item.key === "totalActive"),
              kpis.find((item) => item.key === "overdueTasks"),
              kpis.find((item) => item.key === "vendorPending"),
              kpis.find((item) => item.key === "handoverPending"),
              kpis.find((item) => item.key === "slaRisk"),
              kpis.find((item) => item.key === "reconExceptions"),
              kpis.find((item) => item.key === "pendingConfirmations"),
              kpis.find((item) => item.key === "closedCases"),
            ]
              .filter(Boolean)
              .map((item) => (
                <KpiCard key={item!.key} item={item!} />
              ))}
          </section>
        ) : null}

        {activeSubTab === "overview" ? (
        <section className="grid gap-4 xl:grid-cols-12">
          <div className="xl:col-span-9 space-y-4">
            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">Operations Performance Overview</CardTitle>
                <div className="text-xs text-slate-500">
                  Booking volume, workload pressure, execution trends, pending stages, and closure movement over time.
                </div>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <ChartCard title="Booking Volume Trend" subtitle="Bookings in active operations">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="bookings" stroke={PRIMARY} strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Operational Workload" subtitle="Open tasks by day">
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="workload" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Booking Status Distribution" subtitle="Pending vs progress vs completion">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={bookingStatusDistribution} dataKey="value" innerRadius={40} outerRadius={70}>
                        {bookingStatusDistribution.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Task Completion Trend" subtitle="Completed task throughput">
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="taskCompleted" stroke="#22C55E" fill="#DCFCE7" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="SLA Risk Trend" subtitle="At-risk + breach pattern">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="slaRisk" stroke="#F97316" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Supplier Issue Trend" subtitle="Pending response and mismatch pressure">
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="vendorPending" stroke="#F97316" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="handoverPending" stroke="#0EA5E9" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-3 space-y-4">
            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">Operational Insights &amp; Recommended Actions</CardTitle>
                <div className="text-xs text-slate-500">Actionable intelligence across SLA, vendor, team, and execution bottlenecks.</div>
              </CardHeader>
              <CardContent className="space-y-2">
                {bottleneckInsights.slice(0, 6).map((insight) => (
                  <div key={insight.title} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                    <div className="flex items-start gap-2">
                      <insight.icon
                        className={clsx(
                          "mt-0.5 h-4 w-4",
                          insight.severity === "High" && "text-red-500",
                          insight.severity === "Medium" && "text-orange-500",
                          insight.severity === "Low" && "text-emerald-500"
                        )}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900">{insight.title}</div>
                        <div className="mt-1 text-[11px] text-slate-600">{insight.detail}</div>
                        <button type="button" className="mt-2 text-[11px] font-semibold text-orange-600 hover:text-orange-700">
                          {insight.cta}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">SLA Compliance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={190}>
                  <PieChart>
                    <Pie data={slaDonutData} dataKey="value" innerRadius={52} outerRadius={75}>
                      {slaDonutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 space-y-1.5 text-xs">
                  {slaDonutData.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-slate-600">{entry.name}</span>
                      </div>
                      <span className="font-semibold text-slate-900">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">Quick Shortcuts</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Button variant="outline" size="sm" onClick={() => setActiveSubTab("bookingReports")}>View booking reports</Button>
                <Button variant="outline" size="sm" onClick={() => setActiveSubTab("taskTeam")}>View team workload</Button>
                <Button variant="outline" size="sm" onClick={() => setActiveSubTab("vendorReconciliation")}>View supplier issues</Button>
                <Button variant="outline" size="sm" onClick={() => setActiveSubTab("slaHandover")}>View SLA bottlenecks</Button>
                <Button variant="outline" size="sm" onClick={() => triggerExport("PDF")}>Export summary</Button>
              </CardContent>
            </Card>
          </div>
        </section>
        ) : null}

        {activeSubTab !== "overview" ? (
        <section className="space-y-4">
          {activeSubTab === "bookingReports" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-sm">A. Booking Operations Report</CardTitle>
                <div className="text-xs text-slate-500">Execution visibility by booking stage, ownership, aging, and SLA exposure.</div>
              </div>
              <div className="w-full sm:w-52">
                <Select value={bookingGroupBy} onChange={(event) => setBookingGroupBy(event.target.value as GroupByOption)}>
                  <option value="destination">Group by destination</option>
                  <option value="stage">Group by booking stage</option>
                  <option value="operator">Group by operator</option>
                  <option value="source">Group by source</option>
                  <option value="priority">Group by priority</option>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
                <MiniMetric label="Active bookings" value={filteredBookings.length} />
                <MiniMetric label="Pending confirmation" value={filteredBookings.filter((row) => row.currentStage === "Pending Confirmation").length} tone="warning" />
                <MiniMetric label="Vendor response pending" value={filteredBookings.filter((row) => row.currentStage === "Vendor Response Pending").length} tone="warning" />
                <MiniMetric label="Pending voucher issuance" value={filteredBookings.filter((row) => row.currentStage === "Pending Voucher Issuance").length} tone="warning" />
                <MiniMetric label="High priority bookings" value={filteredBookings.filter((row) => row.priority === "High").length} tone="danger" />
                <MiniMetric label="SLA exposed bookings" value={filteredBookings.filter((row) => row.slaStatus !== "On Track").length} tone="danger" />
              </div>

              <div className="grid gap-2 md:grid-cols-5">
                {bookingGroupSummary.length ? (
                  bookingGroupSummary.map((item) => (
                    <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                      <div className="truncate text-xs text-slate-500">{item.label}</div>
                      <div className="text-lg font-semibold text-slate-900">{item.count}</div>
                    </div>
                  ))
                ) : (
                  <div className="md:col-span-5">
                    <EmptyState
                      title="No report data in selected period"
                      message="No operational booking records were found. Try widening date range or clearing destination/vendor filters."
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <ChartCard title="Booking Stage Distribution" subtitle="Current execution status">
                  <ResponsiveContainer width="100%" height={190}>
                    <PieChart>
                      <Pie data={bookingStatusDistribution} dataKey="value" innerRadius={42} outerRadius={74}>
                        {bookingStatusDistribution.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Pending Stage Breakdown" subtitle="Where execution is getting held">
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={pendingStageBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-12} textAnchor="end" height={48} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill={PRIMARY} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              {filteredBookings.length ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="min-w-full text-xs">
                    <TableHeader className="bg-slate-50 text-slate-600">
                      <TableRow>
                        <TableHead className="px-3 py-2 text-left font-medium">Booking ID</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Client / Agency</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Destination</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Travel Dates</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Assigned Operator</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Current Stage</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Booking Status</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Pending Since</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">TAT</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">SLA Risk</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Last Update</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Priority</TableHead>
                        <TableHead className="px-3 py-2 text-right font-medium">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.slice(0, 8).map((row) => (
                        <TableRow key={row.id} className="border-t border-slate-100 hover:bg-slate-50/80">
                          <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.id}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.clientName}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.destination}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{formatDate(row.travelStartDate)}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.assignedOperator}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.currentStage === "Closure" ? "Completed" : row.currentStage} />
                          </TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.bookingStatus} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.pendingSinceDays} days</TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.tatHours}h</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.slaStatus} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{formatDateTime(row.lastUpdate)}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.priority === "High" ? "At Risk" : row.priority} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-right">
                            <button
                              type="button"
                              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                              onClick={() => navigate(`/admin/operations/bookings/${row.id}`)}
                            >
                              View booking
                            </button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : null}
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "taskTeam" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">B. Task Performance Report</CardTitle>
              <div className="text-xs text-slate-500">Task closure discipline, delay patterns, and escalation pressure by owner/category.</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                <MiniMetric label="Total tasks" value={filteredTaskRows.length} />
                <MiniMetric label="Completed" value={filteredTaskRows.filter((row) => row.statusKey === "completed").length} />
                <MiniMetric label="Pending" value={filteredTaskRows.filter((row) => row.statusKey === "pending" || row.statusKey === "in progress").length} />
                <MiniMetric label="Overdue" value={filteredTaskRows.filter((row) => row.statusKey === "overdue" || row.delayDays > 0).length} tone="danger" />
                <MiniMetric
                  label="Avg closure time"
                  value={`${Math.round(average(filteredTaskRows.filter((row) => row.statusKey === "completed").map((row) => Number(row.completionTime.replace("h", ""))) || [0]))}h`}
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">Top pending task types</div>
                  <div className="mt-2 space-y-2">
                    {taskCategorySummary.slice(0, 5).map((item) => (
                      <div key={item.category} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">{item.category}</span>
                        <span className="font-semibold text-slate-900">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">Tasks by urgency</div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <MiniStatBadge
                      label="High"
                      value={filteredTaskRows.filter((row) => row.priority === "High").length}
                      className="bg-red-50 text-red-700 border-red-200"
                    />
                    <MiniStatBadge
                      label="Medium"
                      value={filteredTaskRows.filter((row) => row.priority === "Medium").length}
                      className="bg-orange-50 text-orange-700 border-orange-200"
                    />
                    <MiniStatBadge
                      label="Low"
                      value={filteredTaskRows.filter((row) => row.priority === "Low").length}
                      className="bg-emerald-50 text-emerald-700 border-emerald-200"
                    />
                  </div>
                </div>
              </div>

              {filteredTaskRows.length ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="min-w-full text-xs">
                    <TableHeader className="bg-slate-50 text-slate-600">
                      <TableRow>
                        <TableHead className="px-3 py-2 text-left font-medium">Task Name</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Booking Ref</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Owner</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Due Date</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Status</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Delay Days</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Priority</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Completion Time</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Escalation</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTaskRows.slice(0, 10).map((row) => (
                        <TableRow key={row.id} className="border-t border-slate-100 hover:bg-slate-50/80">
                          <TableCell className="px-3 py-2 font-medium text-slate-900">{row.taskName}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.bookingRef}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.owner}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{formatDate(row.dueDate)}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.statusKey === "overdue" ? "Overdue" : row.status} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.delayDays}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.priority} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.completionTime}</TableCell>
                          <TableCell className="px-3 py-2">{row.escalated ? <StatusPill label="Escalated" /> : <span className="text-slate-500">No</span>}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <EmptyState
                  title="No matching results for filters"
                  message="No operational tasks match the current search, owner, status, and priority criteria."
                />
              )}
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "taskTeam" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">C. Team Workload Report</CardTitle>
              <div className="text-xs text-slate-500">Utilization, overload risk, closure capacity, and redistribution opportunities.</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">Workload comparison</div>
                  <div className="mt-3 space-y-2">
                    {teamWorkloadRows.slice(0, 6).map((row) => (
                      <div key={row.name}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-slate-700">{row.name}</span>
                          <span className="font-semibold text-slate-900">{row.utilization}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200">
                          <div
                            className={clsx(
                              "h-2 rounded-full",
                              row.loadStatus === "Overloaded" && "bg-red-500",
                              row.loadStatus === "Near Capacity" && "bg-orange-500",
                              row.loadStatus === "Balanced" && "bg-emerald-500"
                            )}
                            style={{ width: `${Math.min(100, row.utilization)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-700">Overloaded vs balanced distribution</div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <MiniStatBadge
                      label="Overloaded"
                      value={teamWorkloadRows.filter((row) => row.loadStatus === "Overloaded").length}
                      className="bg-red-50 text-red-700 border-red-200"
                    />
                    <MiniStatBadge
                      label="Near"
                      value={teamWorkloadRows.filter((row) => row.loadStatus === "Near Capacity").length}
                      className="bg-orange-50 text-orange-700 border-orange-200"
                    />
                    <MiniStatBadge
                      label="Balanced"
                      value={teamWorkloadRows.filter((row) => row.loadStatus === "Balanced").length}
                      className="bg-emerald-50 text-emerald-700 border-emerald-200"
                    />
                  </div>
                </div>
              </div>

              {teamWorkloadRows.length ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="min-w-full text-xs">
                    <TableHeader className="bg-slate-50 text-slate-600">
                      <TableRow>
                        <TableHead className="px-3 py-2 text-left font-medium">Operator</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Assigned Bookings</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Open Tasks</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Overdue Tasks</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">SLA Risk Bookings</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Avg Handling Time</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Closures</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Vendor Follow-ups</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Utilization</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teamWorkloadRows.map((row) => (
                        <TableRow key={row.name} className="border-t border-slate-100 hover:bg-slate-50/80">
                          <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.name}</TableCell>
                          <TableCell className="px-3 py-2">{row.assignedBookings}</TableCell>
                          <TableCell className="px-3 py-2">{row.openTasks}</TableCell>
                          <TableCell className="px-3 py-2">{row.overdueTasks}</TableCell>
                          <TableCell className="px-3 py-2">{row.slaRiskBookings}</TableCell>
                          <TableCell className="px-3 py-2">{Math.round(row.avgHandlingHours)}h</TableCell>
                          <TableCell className="px-3 py-2">{row.closuresCompleted}</TableCell>
                          <TableCell className="px-3 py-2">{row.vendorFollowupsPending}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.loadStatus} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <EmptyState
                  title="No team workload records"
                  message="No operators match the current date/filter scope."
                />
              )}
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "vendorReconciliation" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">D. Vendor Operations Report</CardTitle>
              <div className="text-xs text-slate-500">Vendor response speed, confirmation backlog, mismatches, and escalation pressure.</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
                <MiniMetric label="Vendors with open issues" value={vendorRows.filter((row) => row.issueRatePercent > 0).length} />
                <MiniMetric label="Pending confirmations" value={vendorRows.reduce((sum, row) => sum + row.pendingConfirmations, 0)} tone="warning" />
                <MiniMetric label="Highest mismatch vendors" value={vendorRows.filter((row) => row.reconciliationMismatches > 0).length} tone="danger" />
                <MiniMetric label="Reconciliation exceptions" value={vendorRows.reduce((sum, row) => sum + row.reconciliationMismatches, 0)} tone="danger" />
                <MiniMetric label="Pending vouchers / proofs" value={vendorRows.reduce((sum, row) => sum + row.pendingVouchers, 0)} tone="warning" />
                <MiniMetric label="Escalated supplier cases" value={vendorRows.reduce((sum, row) => sum + row.escalationCount, 0)} tone="danger" />
              </div>

              {vendorRows.length ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <ChartCard title="Vendor Comparison" subtitle="Most-used vendors by linked bookings">
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={vendorRows.slice(0, 6)} layout="vertical" margin={{ left: 5, right: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis type="number" tick={{ fontSize: 10 }} />
                          <YAxis dataKey="vendorName" type="category" tick={{ fontSize: 10 }} width={110} />
                          <Tooltip />
                          <Bar dataKey="totalLinkedBookings" fill="#0EA5E9" radius={[4, 4, 4, 4]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Highest Mismatch Vendors" subtitle="Reconciliation mismatch counts">
                      <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={vendorRows.slice(0, 6)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="vendorName" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                          <YAxis tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Bar dataKey="reconciliationMismatches" fill="#EF4444" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <Table className="min-w-full text-xs">
                      <TableHeader className="bg-slate-50 text-slate-600">
                        <TableRow>
                          <TableHead className="px-3 py-2 text-left font-medium">Vendor</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Total Linked Bookings</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Pending Confirmations</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Avg Response</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Pending Vouchers</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Issue Rate</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Recon Mismatch</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Delayed Fulfilments</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Escalation Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {vendorRows.map((row) => (
                          <TableRow key={row.vendorName} className="border-t border-slate-100 hover:bg-slate-50/80">
                            <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.vendorName}</TableCell>
                            <TableCell className="px-3 py-2">{row.totalLinkedBookings}</TableCell>
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.pendingConfirmations > 0 ? "Pending" : "Completed"} />
                            </TableCell>
                            <TableCell className="px-3 py-2">{row.avgResponseHours}h</TableCell>
                            <TableCell className="px-3 py-2">{row.pendingVouchers}</TableCell>
                            <TableCell className="px-3 py-2">{row.issueRatePercent}%</TableCell>
                            <TableCell className="px-3 py-2">
                              {row.reconciliationMismatches > 0 ? <StatusPill label="Mismatch" /> : <StatusPill label="Reconciled" />}
                            </TableCell>
                            <TableCell className="px-3 py-2">{row.delayedFulfilments}</TableCell>
                            <TableCell className="px-3 py-2">
                              {row.escalationCount > 0 ? <StatusPill label="Escalated" /> : <span className="text-slate-500">0</span>}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              ) : (
                <EmptyState
                  title="No vendor operations data"
                  message="Vendor reporting is empty for this period. Expand timeframe or include pending cases."
                />
              )}
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "slaHandover" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">E. Handover &amp; Escalation Report</CardTitle>
              <div className="text-xs text-slate-500">Cross-team transition control for Sales→Ops and Ops→Support handovers.</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-7">
                <MiniMetric
                  label="Sales → Ops pending"
                  value={handoverRows.filter((row) => row.fromTeam === "Sales" && row.status !== "In Progress").length}
                />
                <MiniMetric
                  label="Ops → Support pending"
                  value={handoverRows.filter((row) => row.toTeam === "Support" && row.status !== "In Progress").length}
                />
                <MiniMetric label="Open escalations" value={handoverRows.filter((row) => row.escalationLevel !== "L1").length} tone="danger" />
                <MiniMetric label="Delayed handovers" value={handoverRows.filter((row) => row.status === "Delayed").length} tone="danger" />
                <MiniMetric
                  label="Avg acceptance"
                  value={`${Math.round(average(handoverRows.map((row) => row.delayDurationHours)) || 0)}h`}
                />
                <MiniMetric label="Cases without owner" value={handoverRows.filter((row) => row.owner === "Unassigned").length} tone="warning" />
                <MiniMetric
                  label="Unack assignments"
                  value={handoverRows.filter((row) => row.status === "Pending").length}
                  tone="warning"
                />
              </div>

              {handoverRows.length ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="min-w-full text-xs">
                    <TableHeader className="bg-slate-50 text-slate-600">
                      <TableRow>
                        <TableHead className="px-3 py-2 text-left font-medium">Handover ID</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Booking ID</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">From Team</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">To Team</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Pending Since</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Assigned Owner</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Status</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Delay Duration</TableHead>
                        <TableHead className="px-3 py-2 text-left font-medium">Escalation Level</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {handoverRows.slice(0, 10).map((row) => (
                        <TableRow key={row.id} className="border-t border-slate-100 hover:bg-slate-50/80">
                          <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.id}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.bookingId}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.fromTeam}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-700">{row.toTeam}</TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.pendingSinceDays} days</TableCell>
                          <TableCell className="px-3 py-2">{row.owner === "Unassigned" ? <StatusPill label="Pending" /> : row.owner}</TableCell>
                          <TableCell className="px-3 py-2">
                            <StatusPill label={row.status === "Delayed" ? "Overdue" : row.status} />
                          </TableCell>
                          <TableCell className="px-3 py-2 text-slate-600">{row.delayDurationHours}h</TableCell>
                          <TableCell className="px-3 py-2">
                            {row.escalationLevel === "L1" ? <span className="text-slate-500">L1</span> : <StatusPill label="Escalated" />}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <EmptyState
                  title="No handovers in selected scope"
                  message="No Sales/Ops/Support transitions are pending for this filter combination."
                />
              )}
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "slaHandover" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">F. Turnaround Time / SLA Report</CardTitle>
              <div className="text-xs text-slate-500">Cycle-time and compliance health across confirmation, vouchering, and closure stages.</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-8">
                <MiniMetric label="Avg booking processing" value={`${Math.round(average(filteredBookings.map((row) => row.tatHours)) || 0)}h`} />
                <MiniMetric
                  label="Avg confirmation time"
                  value={`${Math.round(average(filteredBookings.filter((row) => row.currentStage === "Pending Confirmation").map((row) => row.tatHours)) || 0)}h`}
                />
                <MiniMetric
                  label="Avg voucher issuance"
                  value={`${Math.round(average(filteredBookings.filter((row) => row.currentStage === "Pending Voucher Issuance").map((row) => row.tatHours)) || 0)}h`}
                />
                <MiniMetric
                  label="Avg closure time"
                  value={`${Math.round(average(filteredBookings.filter((row) => row.currentStage === "Closure").map((row) => row.tatHours)) || 0)}h`}
                />
                <MiniMetric label="SLA breaches" value={filteredBookings.filter((row) => row.slaStatus === "Breach").length} tone="danger" />
                <MiniMetric
                  label="SLA breach %"
                  value={`${Math.round((filteredBookings.filter((row) => row.slaStatus === "Breach").length / Math.max(1, filteredBookings.length)) * 100)}%`}
                  tone="danger"
                />
                <MiniMetric label="Near-breach" value={filteredBookings.filter((row) => row.slaStatus === "At Risk").length} tone="warning" />
                <MiniMetric
                  label="Worst stage"
                  value={stageTatData.sort((a, b) => b.avgHours - a.avgHours)[0]?.stage || "--"}
                  tone="warning"
                />
              </div>

              <div className="grid gap-4 xl:grid-cols-3">
                <ChartCard title="Stage-wise TAT" subtitle="Average hours per stage">
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={stageTatData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="stage" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="avgHours" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Time-to-close trend" subtitle="Closure movement over period">
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={overviewTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="closures" stroke="#22C55E" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Stage bottleneck heatmap" subtitle="Stage load by priority">
                  <div className="space-y-2">
                    {stageHeatmapData.map((row) => (
                      <div key={row.stage} className="grid grid-cols-[130px_1fr] items-center gap-2">
                        <div className="text-[11px] font-medium text-slate-600">{row.stage}</div>
                        <div className="grid grid-cols-3 gap-1">
                          {row.cells.map((cell) => {
                            const intensity = clamp(cell.value * 22, 8, 100);
                            return (
                              <div
                                key={`${row.stage}-${cell.priority}`}
                                className="rounded-md border border-slate-200 px-2 py-1 text-center text-[10px] font-semibold"
                                style={{
                                  background: `rgba(255, 106, 26, ${intensity / 120})`,
                                  color: intensity > 48 ? "#7C2D12" : "#475569",
                                }}
                              >
                                {cell.priority}: {cell.value}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </ChartCard>
              </div>
            </CardContent>
          </Card>
          ) : null}

          {activeSubTab === "slaHandover" ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">G. Operational Bottleneck Insights</CardTitle>
              <div className="text-xs text-slate-500">Auto-detected blockers and intervention cues for immediate operational action.</div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {bottleneckInsights.map((insight) => (
                  <div key={insight.title} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <insight.icon
                          className={clsx(
                            "mt-0.5 h-4 w-4",
                            insight.severity === "High" && "text-red-500",
                            insight.severity === "Medium" && "text-orange-500",
                            insight.severity === "Low" && "text-emerald-500"
                          )}
                        />
                        <div>
                          <div className="text-[11px] font-semibold text-slate-900">{insight.title}</div>
                          <div className="mt-1 text-[11px] text-slate-600">{insight.detail}</div>
                        </div>
                      </div>
                    </div>
                    <button type="button" className="mt-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                      {insight.cta}
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          ) : null}
        </section>
        ) : null}

        {activeSubTab === "bookingReports" ? (
        <section>
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <CardTitle className="text-sm">Detailed Operational Report</CardTitle>
                  <div className="text-xs text-slate-500">Sortable operational data grid with saved views, column controls, drilldowns, and bulk export.</div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Select value={savedView} onChange={(event) => applySavedView(event.target.value as SavedView)} className="w-44">
                    <option value="default">Saved View: Default</option>
                    <option value="slaRisk">Saved View: SLA Risk</option>
                    <option value="vendorDelays">Saved View: Vendor Delays</option>
                    <option value="teamOverload">Saved View: Team Overload</option>
                  </Select>

                  <div className="relative">
                    <Button variant="outline" onClick={() => setShowColumnsMenu((previous) => !previous)}>
                      <Columns3 className="h-4 w-4" />
                      Columns
                    </Button>
                    {showColumnsMenu ? (
                      <div className="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                        <div className="mb-2 text-xs font-semibold text-slate-600">Hide / show columns</div>
                        <div className="max-h-64 space-y-1 overflow-auto">
                          {DETAIL_COLUMNS.map((column) => (
                            <label key={column.key} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-slate-50">
                              <input
                                type="checkbox"
                                checked={visibleColumns[column.key]}
                                onChange={() => toggleColumn(column.key)}
                              />
                              <span>{column.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeFilterChips.length ? (
                  activeFilterChips.map((chip) => (
                    <span key={chip} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
                      {chip}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500">No filter chips active</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={togglePageSelection}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 text-slate-700"
                >
                  {pageSelectionState.allSelected ? "Clear page" : "Select page"}
                </button>
                <span className="text-slate-500">
                  {selectedRows.length ? `${selectedRows.length} rows selected` : "No rows selected"}
                </span>
                <button
                  type="button"
                  onClick={() => setExportMessage(`Bulk CSV export prepared for ${tableExportCount} rows from Detailed Operational Report.`)}
                  className="rounded-md border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-700"
                >
                  Bulk export ({tableExportCount})
                </button>
                <span className="ml-auto flex items-center gap-2">
                  <label className="text-slate-500">Rows</label>
                  <Select value={String(pageSize)} onChange={(event) => setPageSize(Number(event.target.value))} className="h-8 w-20">
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </Select>
                </span>
              </div>
            </CardHeader>

            <CardContent>
              {sortedDetailRows.length ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="min-w-[1500px] text-xs">
                    <TableHeader className="sticky top-0 z-10 bg-slate-50 text-slate-600">
                      <TableRow>
                        <TableHead className="w-10 px-2 py-2 text-left">
                          <input type="checkbox" checked={pageSelectionState.allSelected} onChange={togglePageSelection} />
                        </TableHead>
                        {DETAIL_COLUMNS.filter((column) => visibleColumns[column.key]).map((column) => (
                          <TableHead key={column.key} className="px-3 py-2 text-left font-medium">
                            <button
                              type="button"
                              className={clsx(
                                "inline-flex items-center gap-1",
                                column.sortable ? "text-slate-700 hover:text-slate-900" : "text-slate-500"
                              )}
                              onClick={() => (column.sortable ? handleSort(column.key) : undefined)}
                            >
                              <span>{column.label}</span>
                              {column.sortable ? (
                                sortKey === column.key ? (
                                  sortDirection === "asc" ? (
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  )
                                ) : (
                                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                                )
                              ) : null}
                            </button>
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedRows.map((row) => (
                        <TableRow
                          key={row.id}
                          className="cursor-pointer border-t border-slate-100 hover:bg-slate-50/80"
                          onClick={() => navigate(`/admin/operations/bookings/${row.id}`)}
                        >
                          <TableCell
                            className="px-2 py-2"
                            onClick={(event) => {
                              event.stopPropagation();
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={selectedRows.includes(row.id)}
                              onChange={() => toggleRowSelection(row.id)}
                            />
                          </TableCell>

                          {visibleColumns.bookingRef ? <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.id}</TableCell> : null}
                          {visibleColumns.client ? <TableCell className="px-3 py-2 text-slate-700">{row.clientName}</TableCell> : null}
                          {visibleColumns.destination ? <TableCell className="px-3 py-2 text-slate-700">{row.destination}</TableCell> : null}
                          {visibleColumns.travelDate ? <TableCell className="px-3 py-2 text-slate-600">{formatDate(row.travelStartDate)}</TableCell> : null}
                          {visibleColumns.assignedTo ? <TableCell className="px-3 py-2 text-slate-700">{row.assignedOperator}</TableCell> : null}
                          {visibleColumns.currentStage ? (
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.currentStage === "Closure" ? "Completed" : row.currentStage} />
                            </TableCell>
                          ) : null}
                          {visibleColumns.bookingStatus ? (
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.bookingStatus} />
                            </TableCell>
                          ) : null}
                          {visibleColumns.pendingTaskCount ? <TableCell className="px-3 py-2">{row.pendingTaskCount}</TableCell> : null}
                          {visibleColumns.overdueTaskCount ? <TableCell className="px-3 py-2">{row.overdueTaskCount}</TableCell> : null}
                          {visibleColumns.vendor ? <TableCell className="px-3 py-2 text-slate-700">{row.vendor}</TableCell> : null}
                          {visibleColumns.pendingSince ? <TableCell className="px-3 py-2 text-slate-600">{row.pendingSinceDays} days</TableCell> : null}
                          {visibleColumns.slaStatus ? (
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.slaStatus} />
                            </TableCell>
                          ) : null}
                          {visibleColumns.reconciliationStatus ? (
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.reconciliationStatus} />
                            </TableCell>
                          ) : null}
                          {visibleColumns.lastActivity ? <TableCell className="px-3 py-2 text-slate-600">{formatDateTime(row.lastUpdate)}</TableCell> : null}
                          {visibleColumns.priority ? (
                            <TableCell className="px-3 py-2">
                              <StatusPill label={row.priority === "High" ? "At Risk" : row.priority} />
                            </TableCell>
                          ) : null}
                          {visibleColumns.actions ? (
                            <TableCell
                              className="px-3 py-2"
                              onClick={(event) => {
                                event.stopPropagation();
                              }}
                            >
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
                                onClick={() => navigate(`/admin/operations/bookings/${row.id}`)}
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Open
                              </button>
                            </TableCell>
                          ) : null}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <EmptyState
                  title="No matching results for filters"
                  message="No bookings matched your selected destination/vendor/status/priority scope."
                  actionLabel="Reset filters"
                  onAction={resetFilters}
                />
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-slate-500">
                  Page {page} of {totalPages} • {sortedDetailRows.length} total rows
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-50"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page <= 1}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 disabled:opacity-50"
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
        ) : null}

        <ReportsFiltersDrawer
          open={filtersDrawerOpen}
          activeSubTab={activeSubTab}
          value={draftFilters}
          onChange={setDraftFilters}
          onClose={closeFiltersDrawer}
          onApply={applyFilters}
          onClear={clearDraftFilters}
          onPresetChange={applyPresetToDraft}
          destinationOptions={destinationOptions}
          vendorOptions={vendorOptions}
          teamMemberOptions={teamMemberOptions}
        />

        {enrichedBookings.length === 0 ? (
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardContent className="p-8">
              <EmptyState
                title="No report data in selected period"
                message="Operations did not record booking execution activity in this timeframe. Try This Month or include completed files."
              />
            </CardContent>
          </Card>
        ) : null}
      </div>
    </OperationsLayout>
  );
};

function ReportsFiltersDrawer({
  open,
  activeSubTab,
  value,
  onChange,
  onClose,
  onApply,
  onClear,
  onPresetChange,
  destinationOptions,
  vendorOptions,
  teamMemberOptions,
}: {
  open: boolean;
  activeSubTab: ReportsSubTab;
  value: ReportsFilters;
  onChange: (next: ReportsFilters) => void;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
  onPresetChange: (preset: ReportPreset) => void;
  destinationOptions: string[];
  vendorOptions: string[];
  teamMemberOptions: string[];
}) {
  if (!open) return null;

  const isOverviewTab = activeSubTab === "overview";
  const isBookingTab = activeSubTab === "bookingReports";
  const isTaskTeamTab = activeSubTab === "taskTeam";
  const isVendorTab = activeSubTab === "vendorReconciliation";
  const isSlaTab = activeSubTab === "slaHandover";

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="h-full w-full max-w-md border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">Reports Filters</div>
              <div className="text-[11px] text-slate-500">
                {isOverviewTab
                  ? "Light summary filters for executive operations snapshot."
                  : isBookingTab
                  ? "Booking execution filters for stage, owner, priority, and source."
                  : isTaskTeamTab
                  ? "Task and team productivity filters for workload and escalation review."
                  : isVendorTab
                  ? "Supplier-focused filters for confirmations, mismatches, and reconciliation."
                  : "SLA and handover governance filters for delays, escalations, and ownership."}
              </div>
            </div>
            <button
              type="button"
              className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Report Period</label>
              <div className="flex flex-wrap gap-2">
                {(["today", "last7", "thisMonth", "lastMonth", "custom"] as ReportPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onPresetChange(preset)}
                    className={clsx(
                      "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
                      value.preset === preset
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {PRESET_LABELS[preset]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Date Range</label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="date"
                  value={value.startDate}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      startDate: event.target.value,
                      preset: "custom",
                    })
                  }
                />
                <Input
                  type="date"
                  value={value.endDate}
                  onChange={(event) =>
                    onChange({
                      ...value,
                      endDate: event.target.value,
                      preset: "custom",
                    })
                  }
                />
              </div>
            </div>

            {isOverviewTab || isBookingTab ? (
              <FilterSelect
                label="Booking Type"
                value={value.bookingType}
                onChange={(nextValue) => onChange({ ...value, bookingType: nextValue })}
                options={["all", ...BOOKING_TYPE_OPTIONS]}
              />
            ) : null}

            {isOverviewTab || isBookingTab || isVendorTab ? (
              <FilterSelect
                label="Destination"
                value={value.destination}
                onChange={(nextValue) => onChange({ ...value, destination: nextValue })}
                options={["all", ...destinationOptions]}
              />
            ) : null}

            {isBookingTab || isVendorTab ? (
              <FilterSelect
                label="Vendor"
                value={value.vendor}
                onChange={(nextValue) => onChange({ ...value, vendor: nextValue })}
                options={["all", ...vendorOptions]}
              />
            ) : null}

            {isBookingTab || isTaskTeamTab || isSlaTab ? (
              <FilterSelect
                label="Assigned Team"
                value={value.teamMember}
                onChange={(nextValue) => onChange({ ...value, teamMember: nextValue })}
                options={["all", ...teamMemberOptions]}
              />
            ) : null}

            {isBookingTab || isVendorTab || isSlaTab ? (
              <FilterSelect
                label="Stage"
                value={value.stage}
                onChange={(nextValue) => onChange({ ...value, stage: nextValue })}
                options={["all", ...STAGE_SEQUENCE]}
              />
            ) : null}

            {isBookingTab || isVendorTab ? (
              <FilterSelect
                label="Booking Status"
                value={value.bookingStatus}
                onChange={(nextValue) => onChange({ ...value, bookingStatus: nextValue })}
                options={["all", "pending", "in progress", "completed"]}
              />
            ) : null}

            {isBookingTab || isVendorTab ? (
              <FilterSelect
                label="Reconciliation Status"
                value={value.reconciliationStatus}
                onChange={(nextValue) => onChange({ ...value, reconciliationStatus: nextValue })}
                options={["all", "reconciled", "mismatch", "pending"]}
              />
            ) : null}

            {isTaskTeamTab ? (
              <FilterSelect
                label="Task Status"
                value={value.taskStatus}
                onChange={(nextValue) => onChange({ ...value, taskStatus: nextValue })}
                options={["all", "unassigned", "processing", "blocked", "voucher pending", "ready"]}
              />
            ) : null}

            {isTaskTeamTab ? (
              <FilterSelect
                label="Task Escalation"
                value={value.taskEscalation}
                onChange={(nextValue) => onChange({ ...value, taskEscalation: nextValue })}
                options={["all", "yes", "no"]}
              />
            ) : null}

            {!isOverviewTab ? (
              <FilterSelect
                label="Priority"
                value={value.priority}
                onChange={(nextValue) => onChange({ ...value, priority: nextValue })}
                options={["all", "high", "medium", "low"]}
              />
            ) : null}

            {isBookingTab || isSlaTab ? (
              <FilterSelect
                label="SLA Risk"
                value={value.slaRisk}
                onChange={(nextValue) => onChange({ ...value, slaRisk: nextValue })}
                options={["all", "on track", "at risk", "breach"]}
              />
            ) : null}

            {isSlaTab ? (
              <FilterSelect
                label="Handover Status"
                value={value.handoverStatus}
                onChange={(nextValue) => onChange({ ...value, handoverStatus: nextValue })}
                options={["all", "in progress", "pending", "delayed"]}
              />
            ) : null}

            {isSlaTab ? (
              <FilterSelect
                label="Escalation Level"
                value={value.escalationLevel}
                onChange={(nextValue) => onChange({ ...value, escalationLevel: nextValue })}
                options={["all", "l1", "l2", "l3"]}
              />
            ) : null}

            {isOverviewTab || isBookingTab ? (
              <FilterSelect
                label="Source"
                value={value.source}
                onChange={(nextValue) => onChange({ ...value, source: nextValue })}
                options={["all", ...SOURCE_OPTIONS]}
              />
            ) : null}

            <div className="space-y-1">
              <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {isTaskTeamTab
                  ? "Search by task / booking / owner"
                  : isVendorTab
                  ? "Search by vendor / booking / destination"
                  : isSlaTab
                  ? "Search by booking / owner / handover"
                  : "Search by booking / client / operator / vendor"}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  value={value.search}
                  onChange={(event) => onChange({ ...value, search: event.target.value })}
                  className="pl-8"
                  placeholder={
                    isTaskTeamTab
                      ? "Search tasks and ownership"
                      : isVendorTab
                      ? "Search supplier records"
                      : isSlaTab
                      ? "Search SLA / handover records"
                      : "Search operations records"
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <button type="button" className="text-xs font-semibold text-slate-600 hover:underline" onClick={onClear}>
              Clear all
            </button>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button className="bg-[#FF6A1A] text-white hover:bg-orange-600" size="sm" onClick={onApply}>
                Apply filters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "all" ? `All ${label.toLowerCase()}` : option}
          </option>
        ))}
      </Select>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-2">
        <div className="text-xs font-semibold text-slate-800">{title}</div>
        {subtitle ? <div className="text-[11px] text-slate-500">{subtitle}</div> : null}
      </div>
      {children}
    </div>
  );
}

function MiniMetric({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: "neutral" | "warning" | "danger";
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div
        className={clsx(
          "text-lg font-semibold",
          tone === "danger" && "text-red-600",
          tone === "warning" && "text-orange-600",
          tone === "neutral" && "text-slate-900"
        )}
      >
        {value}
      </div>
    </div>
  );
}

function MiniStatBadge({
  label,
  value,
  className,
}: {
  label: string;
  value: number;
  className: string;
}) {
  return (
    <div className={clsx("rounded-lg border px-2.5 py-2 text-center", className)}>
      <div className="text-[11px]">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

export default ReportsDashboardPage;
