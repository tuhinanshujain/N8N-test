import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  BarChart3,
  Bus,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Hotel,
  Plane,
  Ship,
  Ticket,
  Wallet,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Icons } from "../../Icons";
import { TravnetBooking, BookingStatus, useMockBookings, mockUpdateBookingStatus } from "../../mockBookingsData";
import { AdvancedBookingFilters, BookingsAdvancedFiltersDrawer } from "../pages/BookingsAdvancedFiltersDrawer";
import { BookingStatusModal } from "../components/BookingStatusModal";
import { BookingsExportModal } from "../components/BookingsExportModal";
import { BookingsEmptyState } from "../pages/BookingsEmptyState";
import { Breadcrumb } from "../../Breadcrumb";
import { VirtualList } from "../../settings/components/VirtualList";

type DateRangeFilter = "all" | "upcoming" | "thisMonth" | "past";
type ServiceFilter = TravnetBooking["serviceType"] | "all";

const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });

const formatNights = (start: string, end: string) => {
  const diff = (new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24);
  if (!Number.isFinite(diff) || diff <= 0) return "";
  return `${diff} night${diff === 1 ? "" : "s"}`;
};

const serviceTypeMeta = (type: TravnetBooking["serviceType"]): { label: string; icon: LucideIcon } => {
  switch (type) {
    case "package":
      return { label: "Package", icon: Ticket };
    case "flight":
      return { label: "Flight", icon: Plane };
    case "hotel":
      return { label: "Hotel", icon: Hotel };
    case "transfer":
      return { label: "Transfer", icon: Bus };
    case "activity":
      return { label: "Activity", icon: Ticket };
    case "cruise":
      return { label: "Cruise", icon: Ship };
    default:
      return { label: "Other", icon: Ticket };
  }
};

const StatusPill = ({ status }: { status: BookingStatus }) => {
  const map: Record<BookingStatus, { label: string; className: string; icon: LucideIcon }> = {
    confirmed: { label: "Confirmed", className: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: CheckCircle2 },
    pending: { label: "Pending", className: "bg-amber-50 text-amber-700 border-amber-200", icon: Clock3 },
    cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700 border-red-200", icon: XCircle },
    completed: { label: "Completed", className: "bg-sky-50 text-sky-700 border-sky-200", icon: CheckCircle2 },
  };
  const tone = map[status];
  const ToneIcon = tone.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] ${tone.className}`}>
      <ToneIcon size={12} />
      <span>{tone.label}</span>
    </span>
  );
};

const IconButton: React.FC<{ label: string; onClick: () => void; children: React.ReactNode }> = ({
  label,
  onClick,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-100"
    title={label}
  >
    {children}
  </button>
);

const BOOKINGS_DB_NAME = "travnet-admin";
const BOOKINGS_DB_VERSION = 1;
const BOOKINGS_STORE = "bookings";
const BOOKINGS_CACHE_KEY = "bookings-list-cache";

let bookingsDbPromise: Promise<IDBDatabase> | null = null;

const getBookingsDb = () => {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB not available"));
  }

  if (!bookingsDbPromise) {
    bookingsDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(BOOKINGS_DB_NAME, BOOKINGS_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(BOOKINGS_STORE)) {
          db.createObjectStore(BOOKINGS_STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return bookingsDbPromise;
};

const loadBookingsFromIndexedDb = async (): Promise<TravnetBooking[] | null> => {
  try {
    const db = await getBookingsDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(BOOKINGS_STORE, "readonly");
      const store = tx.objectStore(BOOKINGS_STORE);
      const request = store.get(BOOKINGS_CACHE_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const rows = request.result;
        if (!Array.isArray(rows)) {
          resolve(null);
          return;
        }
        resolve(rows as TravnetBooking[]);
      };
    });
  } catch {
    return null;
  }
};

const saveBookingsToIndexedDb = async (rows: TravnetBooking[]) => {
  try {
    const db = await getBookingsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BOOKINGS_STORE, "readwrite");
      const store = tx.objectStore(BOOKINGS_STORE);
      const request = store.put(rows, BOOKINGS_CACHE_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // Keep UI responsive if persistence fails.
  }
};

export const BookingsListPage: React.FC = () => {
  const router = useNavigate();
  const mockBookings = useMockBookings();
  const [bookingsData, setBookingsData] = useState<TravnetBooking[]>([]);
  const [cacheHydrated, setCacheHydrated] = useState(false);
  const { data: queriedBookings = [] } = useQuery({
    queryKey: ["bookings", "list"],
    queryFn: async () => mockBookings,
    staleTime: 1000 * 60,
  });

  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>("all");
  const [search, setSearch] = useState("");
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedBookingFilters>({
    source: "all",
    destination: "all",
    travelMonth: "all",
    salesOwnerId: "all",
    opsOwnerId: "all",
    paymentStatus: "all",
    tags: [],
  });
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [activeBooking, setActiveBooking] = useState<TravnetBooking | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const cached = await loadBookingsFromIndexedDb();
      if (!mounted) return;
      if (cached?.length) {
        setBookingsData(cached);
      }
      setCacheHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(queriedBookings) && queriedBookings.length) {
      setBookingsData(queriedBookings as TravnetBooking[]);
      return;
    }
    if (cacheHydrated && bookingsData.length === 0) {
      setBookingsData(mockBookings);
    }
  }, [queriedBookings, cacheHydrated, bookingsData.length, mockBookings]);

  useEffect(() => {
    if (!cacheHydrated || bookingsData.length === 0) return;
    void saveBookingsToIndexedDb(bookingsData);
  }, [bookingsData, cacheHydrated]);

  const defaultAdvancedFilters: AdvancedBookingFilters = {
    source: "all",
    destination: "all",
    travelMonth: "all",
    salesOwnerId: "all",
    opsOwnerId: "all",
    paymentStatus: "all",
    tags: [],
  };

  const filteredBookings = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();
    return bookingsData.filter((booking) => {
      if (statusFilter !== "all" && booking.status !== statusFilter) return false;
      if (serviceFilter !== "all" && booking.serviceType !== serviceFilter) return false;

      const start = new Date(booking.startDate);
      if (dateRangeFilter === "upcoming" && start < now) return false;
      if (dateRangeFilter === "thisMonth") {
        if (start.getMonth() !== now.getMonth() || start.getFullYear() !== now.getFullYear()) return false;
      }
      if (dateRangeFilter === "past" && start >= now) return false;

      if (advancedFilters.source !== "all" && booking.channel !== advancedFilters.source) return false;
      if (advancedFilters.destination !== "all" && booking.destination !== advancedFilters.destination) return false;
      if (advancedFilters.travelMonth !== "all") {
        const bookingMonth = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
        if (bookingMonth !== advancedFilters.travelMonth) return false;
      }
      if (advancedFilters.salesOwnerId !== "all" && booking.salesOwnerId !== advancedFilters.salesOwnerId) return false;
      if (advancedFilters.opsOwnerId !== "all" && booking.opsOwnerId !== advancedFilters.opsOwnerId) return false;
      if (advancedFilters.paymentStatus !== "all" && booking.paymentStatus !== advancedFilters.paymentStatus) return false;
      if (advancedFilters.tags.length > 0) {
        const bookingTags = booking.tags || [];
        const match = advancedFilters.tags.some((tag) => bookingTags.includes(tag));
        if (!match) return false;
      }

      if (!q) return true;
      return (
        booking.id.toLowerCase().includes(q) ||
        booking.tripName.toLowerCase().includes(q) ||
        booking.clientName.toLowerCase().includes(q) ||
        (booking.supplierName || "").toLowerCase().includes(q) ||
        booking.destination.toLowerCase().includes(q)
      );
    });
  }, [bookingsData, statusFilter, serviceFilter, dateRangeFilter, search, advancedFilters]);

  const resetAllFilters = () => {
    setStatusFilter("all");
    setServiceFilter("all");
    setSearch("");
    setDateRangeFilter("all");
    setAdvancedFilters(defaultAdvancedFilters);
  };

  const hasActiveFilters =
    statusFilter !== "all" ||
    serviceFilter !== "all" ||
    search.trim() !== "" ||
    dateRangeFilter !== "all" ||
    JSON.stringify(advancedFilters) !== JSON.stringify(defaultAdvancedFilters);

  const metrics = useMemo(() => {
    const total = filteredBookings.length;
    const today = new Date().toDateString();
    const confirmedToday = filteredBookings.filter(
      (booking) => booking.status === "confirmed" && new Date(booking.bookingDate).toDateString() === today
    ).length;
    const pending = filteredBookings.filter((booking) => booking.status === "pending").length;
    const now = new Date();
    const revenueThisMonth = filteredBookings
      .filter((booking) => {
        const date = new Date(booking.startDate);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, booking) => sum + booking.totalAmount, 0);
    const cancelled = filteredBookings.filter((booking) => booking.status === "cancelled").length;
    const cancellationRate = total > 0 ? Math.round((cancelled / total) * 1000) / 10 : 0;
    const avgValue = total > 0 ? Math.round(filteredBookings.reduce((sum, booking) => sum + booking.totalAmount, 0) / total) : 0;

    return { total, confirmedToday, pending, revenueThisMonth, cancellationRate, avgValue };
  }, [filteredBookings]);

  const shouldVirtualize = filteredBookings.length > 160;
  const rowHeight = 78;
  const listHeight = Math.min(650, Math.max(240, filteredBookings.length * rowHeight));

  const renderVirtualRow = (booking: TravnetBooking) => {
    const service = serviceTypeMeta(booking.serviceType);
    const ServiceIcon = service.icon;

    return (
      <div
        className="h-full grid grid-cols-[200px_320px_200px_180px_190px_140px_140px_110px] items-center px-4 py-3 text-sm border-b border-gray-100 hover:bg-orange-50/40 transition-colors whitespace-nowrap [&>div]:pr-4"
      >
        <div>
          <button
            type="button"
            onClick={() =>
              router(
                `/admin/operations-new/operations/bookings/:bookingId${encodeURIComponent(
                  booking.id
                )}`
              )
            }
            className="text-sm font-semibold text-primary-600 hover:underline"
          >
            {booking.id}
          </button>
          <div className="text-xs text-gray-500">
            {new Date(booking.bookingDate).toLocaleDateString()}
          </div>
        </div>

        <div className="min-w-0">
          <button
            type="button"
            onClick={() => router(`/admin/itineraries/:itineraryId`)}
            className="block max-w-full truncate text-left text-sm font-semibold text-gray-900 hover:text-primary-600 hover:underline"
            title={booking.tripName}
          >
            {booking.tripName}
          </button>
          <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600">
            <ServiceIcon size={12} className="text-gray-500" />
            <span>{service.label}</span>
          </div>
        </div>

        <div className="min-w-0">
          <button
            type="button"
            onClick={() => router(`/admin/clients/${encodeURIComponent(booking.clientId)}`)}
            className="text-sm text-gray-800 hover:underline"
          >
            {booking.clientName}
          </button>
          {booking.clientEmail && (
            <div className="text-xs text-gray-500 truncate max-w-[160px]">
              {booking.clientEmail}
            </div>
          )}
        </div>

        <div className="min-w-0">
          {booking.supplierId ? (
            <button
              type="button"
              onClick={() => router(`/admin/operations-new/operations/suppliers`)}
              className="block max-w-full truncate text-sm text-gray-800 hover:underline"
            >
              {booking.supplierName}
            </button>
          ) : (
            <span className="text-xs text-gray-500">Unassigned</span>
          )}
        </div>

        <div className="text-sm text-gray-800">
          <div>
            {formatShortDate(booking.startDate)} - {formatShortDate(booking.endDate)}
          </div>
          <div className="text-xs text-gray-500">
            {formatNights(booking.startDate, booking.endDate)}
          </div>
        </div>

        <div className="text-sm font-semibold text-gray-900 whitespace-nowrap">
          {booking.currency} {booking.totalAmount.toLocaleString()}
        </div>

        <div>
          <button
            type="button"
            onClick={() => {
              setActiveBooking(booking);
              setStatusModalOpen(true);
            }}
            className="cursor-pointer"
          >
            <StatusPill status={booking.status} />
          </button>
        </div>

        <div className="pr-0">
          <div className="flex items-center gap-1.5">
            <IconButton
              label="View booking"
              onClick={() => router(`/operations/${encodeURIComponent(booking.id)}`)}
            >
              <Icons.Preview size={14} />
            </IconButton>
            <IconButton
              label="Client details"
              onClick={() => router(`/clients/${encodeURIComponent(booking.clientId)}`)}
            >
              <Icons.User size={14} />
            </IconButton>
            <IconButton
              label="View itinerary"
              onClick={() => router(`/itineraries/${encodeURIComponent(booking.id)}/view`)}
            >
              <Icons.Map size={14} />
            </IconButton>
            <IconButton
              label="View invoices"
              onClick={() => router(`/finance/bookings/${encodeURIComponent(booking.id)}`)}
            >
              <Icons.FileText size={14} />
            </IconButton>
            <IconButton
              label="Open communication"
              onClick={() => router(`/communication/threads/${encodeURIComponent(booking.id)}`)}
            >
              <Icons.Chat size={14} />
            </IconButton>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F7] sm:p-2 lg:p-4 space-y-2 lg:space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-4 py-4 sm:px-5 sm:py-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Breadcrumb />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50">
              Table View
            </button>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
              onClick={() => router("/bookings/calendar")}
            >
              Calendar View
            </button>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
              onClick={() => setExportOpen(true)}
            >
              Export
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            {
              label: "Total bookings",
              value: metrics.total,
              icon: CalendarDays,
              iconWrapClass: "bg-orange-50 text-primary-600 border border-orange-100",
            },
            {
              label: "Confirmed today",
              value: metrics.confirmedToday,
              icon: CheckCircle2,
              iconWrapClass: "bg-green-50 text-green-600 border border-green-100",
            },
            {
              label: "Pending confirmation",
              value: metrics.pending,
              icon: Clock3,
              iconWrapClass: "bg-amber-50 text-amber-600 border border-amber-100",
            },
            {
              label: "Revenue this month",
              value: metrics.revenueThisMonth,
              icon: Wallet,
              isCurrency: true,
              iconWrapClass: "bg-blue-50 text-blue-600 border border-blue-100",
            },
            {
              label: "Cancellation rate",
              value: `${metrics.cancellationRate}%`,
              icon: AlertTriangle,
              iconWrapClass: "bg-red-50 text-red-600 border border-red-100",
            },
            {
              label: "Avg booking value",
              value: metrics.avgValue,
              icon: BarChart3,
              isCurrency: true,
              iconWrapClass: "bg-slate-100 text-slate-700 border border-slate-200",
            },
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm">
              <div className="flex items-start gap-3">
                <span className={`inline-flex p-3 rounded-xl shadow-sm mt-0.5 ${card.iconWrapClass}`}>
                  <card.icon size={18} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">{card.label}</p>
                  <p className="text-md font-bold text-gray-900">
                    {card.isCurrency ? `USD ${card.value}` : card.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3 py-3">
        <button
          type="button"
          className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => setFiltersDrawerOpen(true)}
        >
          Filters
        </button>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as BookingStatus | "all")}
          className="h-8 text-xs border border-slate-200 rounded-lg px-2"
        >
          <option value="all">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>

        <select
          value={serviceFilter}
          onChange={(event) => setServiceFilter(event.target.value as ServiceFilter)}
          className="h-8 text-xs border border-slate-200 rounded-lg px-2"
        >
          <option value="all">All Services</option>
          <option value="package">Package</option>
          <option value="flight">Flight</option>
          <option value="hotel">Hotel</option>
          <option value="transfer">Transfer</option>
          <option value="activity">Activity</option>
          <option value="cruise">Cruise</option>
          <option value="other">Other</option>
        </select>

        <select
          value={dateRangeFilter}
          onChange={(event) => setDateRangeFilter(event.target.value as DateRangeFilter)}
          className="h-8 text-xs border border-slate-200 rounded-lg px-2"
        >
          <option value="upcoming">Upcoming</option>
          <option value="thisMonth">This month</option>
          <option value="past">Past</option>
          <option value="all">All time</option>
        </select>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Icons.Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search booking, client, destination..."
              className="h-8 w-[240px] text-xs border border-slate-200 rounded-lg pl-8 pr-2"
            />
          </div>
          <button
            type="button"
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={resetAllFilters}
          >
            Reset
          </button>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <BookingsEmptyState
          isFiltered={hasActiveFilters}
          onClearFilters={resetAllFilters}
          onNewBooking={() => router("/operations/new-booking")}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
         <div className="border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
           <p className="text-sm text-gray-600">
             Showing {filteredBookings.length} of {bookingsData.length} bookings
           </p>
         </div>
           <div className="overflow-x-auto">
            {shouldVirtualize ? (
              <div className="min-w-[1480px]">
                <div className="grid grid-cols-[200px_320px_200px_180px_190px_140px_140px_110px] bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap px-4 py-3 [&>div]:pr-4">
                  <div>Booking ID</div>
                  <div>Trip / Service</div>
                  <div>Client</div>
                  <div>Supplier</div>
                  <div>Dates</div>
                  <div>Amount</div>
                  <div>Status</div>
                  <div className="pr-0">Actions</div>
                </div>
                <VirtualList
                  className="overflow-y-auto overflow-x-hidden"
                  height={listHeight}
                  items={filteredBookings}
                  rowHeight={rowHeight}
                  renderRow={(booking) => renderVirtualRow(booking)}
                />
              </div>
            ) : (
              <table className="min-w-[1480px] w-full text-left border-collapse [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                  <tr>
                   <th>Booking ID</th>
                   <th>Trip / Service</th>
                  <th>Client</th>
                  <th>Supplier</th>
                  <th>Dates</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((booking) => {
                  const service = serviceTypeMeta(booking.serviceType);
                  const ServiceIcon = service.icon;
                  return (
                    <tr key={booking.id} className="border-b border-gray-100 text-sm hover:bg-orange-50/40 whitespace-nowrap">
                      <td>
                        <button
                          type="button"
                          onClick={() => router(`/admin/operations-new/operations/bookings/:bookingId${encodeURIComponent(booking.id)}`)}
                          className="text-sm font-semibold text-primary-600 hover:underline"
                        >
                          {booking.id}
                        </button>
                        <div className="text-xs text-gray-500">{new Date(booking.bookingDate).toLocaleDateString()}</div>
                      </td>
                      <td className="min-w-0">
                        <button
                          type="button"
                          onClick={() => router(`/admin/itineraries/:itineraryId`)}
                          className="block max-w-full truncate text-left text-sm font-semibold text-gray-900 hover:text-primary-600 hover:underline"
                          title={booking.tripName}
                        >
                          {booking.tripName}
                        </button>
                        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600">
                          <ServiceIcon size={12} className="text-gray-500" />
                          <span>{service.label}</span>
                        </div>
                      </td>
                      <td className="min-w-0">
                        <button
                          type="button"
                          onClick={() => router(`/admin/clients/${encodeURIComponent(booking.clientId)}`)}
                          className="text-sm text-gray-800 hover:underline"
                        >
                          {booking.clientName}
                        </button>
                        {booking.clientEmail && <div className="text-xs text-gray-500 truncate max-w-[160px]">{booking.clientEmail}</div>}
                      </td>
                      <td className="min-w-0">
                        {booking.supplierId ? (
                          <button
                            type="button"
                            onClick={() => router(`/admin/operations-new/operations/suppliers`)}
                            className="block max-w-full truncate text-sm text-gray-800 hover:underline"
                          >
                            {booking.supplierName}
                          </button>
                        ) : (
                          <span className="text-xs text-gray-500">Unassigned</span>
                        )}
                      </td>
                      <td className="text-sm text-gray-800">
                        <div>
                          {formatShortDate(booking.startDate)} - {formatShortDate(booking.endDate)}
                        </div>
                        <div className="text-xs text-gray-500">{formatNights(booking.startDate, booking.endDate)}</div>
                      </td>
                      <td className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                        {booking.currency} {booking.totalAmount.toLocaleString()}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveBooking(booking);
                            setStatusModalOpen(true);
                          }}
                          className="cursor-pointer"
                        >
                          <StatusPill status={booking.status} />
                        </button>
                      </td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <IconButton label="View booking" onClick={() => router(`/operations/${encodeURIComponent(booking.id)}`)}>
                            <Icons.Preview size={14} />
                          </IconButton>
                          <IconButton label="Client details" onClick={() => router(`/clients/${encodeURIComponent(booking.clientId)}`)}>
                            <Icons.User size={14} />
                          </IconButton>
                          <IconButton label="View itinerary" onClick={() => router(`/itineraries/${encodeURIComponent(booking.id)}/view`)}>
                            <Icons.Map size={14} />
                          </IconButton>
                          <IconButton label="View invoices" onClick={() => router(`/finance/bookings/${encodeURIComponent(booking.id)}`)}>
                            <Icons.FileText size={14} />
                          </IconButton>
                          <IconButton label="Open communication" onClick={() => router(`/communication/threads/${encodeURIComponent(booking.id)}`)}>
                            <Icons.Chat size={14} />
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                   );
                 })}
               </tbody>
             </table>
            )}
           </div>
         </div>
       )}

      <BookingsAdvancedFiltersDrawer
        open={filtersDrawerOpen}
        onClose={() => setFiltersDrawerOpen(false)}
        value={advancedFilters}
        onChange={setAdvancedFilters}
        bookings={bookingsData}
      />

      <BookingStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        booking={activeBooking}
        onUpdateStatus={(id, newStatus, note) => {
          mockUpdateBookingStatus(id, newStatus, note);
          setBookingsData((prev) => prev.map((booking) => (booking.id === id ? { ...booking, status: newStatus } : booking)));
        }}
      />

      <BookingsExportModal open={exportOpen} onClose={() => setExportOpen(false)} filteredBookings={filteredBookings} />
    </div>
  );
};

export default BookingsListPage;
