import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import { BookingStatus, TravnetBooking, mockUpdateBookingStatus, useMockBookings } from "../../mockBookingsData";
import { AdvancedBookingFilters, BookingsAdvancedFiltersDrawer } from "./BookingsAdvancedFiltersDrawer";
import { BookingStatusModal } from "../components/BookingStatusModal";
import { BookingsExportModal } from "../components/BookingsExportModal";
import { BookingsEmptyState } from "./BookingsEmptyState";

type DateRangeFilter = "all" | "upcoming" | "thisMonth" | "past";
type ServiceFilter = TravnetBooking["serviceType"] | "all";
type CalendarViewMode = "month" | "week";

const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
const getNightsLabel = (start: string, end: string) => {
  const diff = (new Date(end).getTime() - new Date(start).getTime()) / (1000 * 60 * 60 * 24);
  if (!Number.isFinite(diff) || diff <= 0) return "";
  return `${diff} night${diff === 1 ? "" : "s"}`;
};
const getServiceTypeEmoji = (type: TravnetBooking["serviceType"]) => {
  switch (type) {
    case "flight":
      return "✈️";
    case "hotel":
      return "🏨";
    case "transfer":
      return "🚐";
    case "activity":
      return "🎟️";
    case "cruise":
      return "🚢";
    case "package":
      return "🌴";
    default:
      return "📌";
  }
};
const statusBg = (status: BookingStatus) => {
  switch (status) {
    case "confirmed":
      return "bg-emerald-50 text-emerald-800 border border-emerald-100";
    case "pending":
      return "bg-amber-50 text-amber-800 border border-amber-100";
    case "cancelled":
      return "bg-red-50 text-red-800 border border-red-100 line-through";
    case "completed":
      return "bg-indigo-50 text-indigo-800 border border-indigo-100";
    default:
      return "bg-slate-50 text-slate-700 border border-slate-200";
  }
};

const StatusPill = ({ status }: { status: BookingStatus }) => {
  const map: Record<BookingStatus, { label: string; emoji: string }> = {
    confirmed: { label: "Confirmed", emoji: "✅" },
    pending: { label: "Pending", emoji: "⏳" },
    cancelled: { label: "Cancelled", emoji: "❌" },
    completed: { label: "Completed", emoji: "🎉" },
  };
  const tone = map[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] ${statusBg(status)}`}>
      <span>{tone.emoji}</span>
      <span>{tone.label}</span>
    </span>
  );
};

const startOfWeek = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff));
};
const endOfWeek = (date: Date) => {
  const d = startOfWeek(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6);
};
const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
const endOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
const addMonths = (date: Date, count: number) => new Date(date.getFullYear(), date.getMonth() + count, date.getDate());
const addWeeks = (date: Date, count: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count * 7);

export const BookingsCalendarPage: React.FC = () => {
  const router = useNavigate();
  const bookings = useMockBookings();

  const defaultAdvancedFilters: AdvancedBookingFilters = {
    source: "all",
    destination: "all",
    travelMonth: "all",
    salesOwnerId: "all",
    opsOwnerId: "all",
    paymentStatus: "all",
    tags: [],
  };

  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>("all");
  const [search, setSearch] = useState("");
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedBookingFilters>(defaultAdvancedFilters);
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeBooking, setActiveBooking] = useState<TravnetBooking | null>(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);

  const filteredBookings = useMemo(() => {
    const now = new Date();
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (serviceFilter !== "all" && b.serviceType !== serviceFilter) return false;

      const start = new Date(b.startDate);
      if (dateRangeFilter === "upcoming" && start < now) return false;
      if (dateRangeFilter === "thisMonth") {
        if (start.getMonth() !== now.getMonth() || start.getFullYear() !== now.getFullYear()) return false;
      }
      if (dateRangeFilter === "past" && start >= now) return false;

      if (advancedFilters.source !== "all" && b.channel !== advancedFilters.source) return false;
      if (advancedFilters.destination !== "all" && b.destination !== advancedFilters.destination) return false;
      if (advancedFilters.travelMonth !== "all") {
        const bookingMonth = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
        if (bookingMonth !== advancedFilters.travelMonth) return false;
      }
      if (advancedFilters.salesOwnerId !== "all" && b.salesOwnerId !== advancedFilters.salesOwnerId) return false;
      if (advancedFilters.opsOwnerId !== "all" && b.opsOwnerId !== advancedFilters.opsOwnerId) return false;
      if (advancedFilters.paymentStatus !== "all" && b.paymentStatus !== advancedFilters.paymentStatus) return false;
      if (advancedFilters.tags.length > 0) {
        const bookingTags = b.tags || [];
        const match = advancedFilters.tags.some((t) => bookingTags.includes(t));
        if (!match) return false;
      }

      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.tripName.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        (b.supplierName || "").toLowerCase().includes(q) ||
        b.destination.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, serviceFilter, dateRangeFilter, search, advancedFilters, refreshTick]);

  const displayRange = useMemo(() => {
    if (viewMode === "week") {
      const start = startOfWeek(currentDate);
      const end = endOfWeek(currentDate);
      return { start, end };
    }
    const start = startOfWeek(startOfMonth(currentDate));
    const end = endOfWeek(endOfMonth(currentDate));
    return { start, end };
  }, [currentDate, viewMode]);

  const days: Date[] = [];
  for (let d = new Date(displayRange.start); d <= displayRange.end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    days.push(d);
  }

  const bookingsForDate = (date: Date) =>
    filteredBookings.filter((b) => {
      const start = new Date(b.startDate);
      const end = new Date(b.endDate);
      return start <= date && end >= date;
    });

  const resetAllFilters = () => {
    setStatusFilter("all");
    setServiceFilter("all");
    setDateRangeFilter("all");
    setSearch("");
    setAdvancedFilters(defaultAdvancedFilters);
  };

  const monthLabel = currentDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const hasActiveFilters =
    statusFilter !== "all" ||
    serviceFilter !== "all" ||
    search.trim() !== "" ||
    dateRangeFilter !== "all" ||
    JSON.stringify(advancedFilters) !== JSON.stringify(defaultAdvancedFilters);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-1 text-sm text-slate-500">
        <Icons.Home size={14} />
        <span className="text-slate-400">/</span>
        <span>Bookings</span>
        <span className="text-slate-400">/</span>
        <span>Calendar</span>
      </div>

      <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Service Bookings</h1>
          <p className="text-xs text-muted-foreground">Visual calendar view of confirmed and upcoming bookings by travel dates.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => router("/bookings")}
          >
            Table View
          </button>
          <button className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50">
            Calendar View
          </button>
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/operations/new-booking")}
          >
            + New Booking
          </button>
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => setExportOpen(true)}
          >
            Export
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3 py-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BookingStatus | "all")}
          className="h-8 text-xs border border-slate-200 rounded-lg px-2"
        >
          <option value="all">All status</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value as ServiceFilter)}
          className="h-8 text-xs border border-slate-200 rounded-lg px-2"
        >
          <option value="all">All services</option>
          <option value="package">Package</option>
          <option value="flight">Flight</option>
          <option value="hotel">Hotel</option>
          <option value="transfer">Transfer</option>
          <option value="activity">Activity</option>
          <option value="cruise">Cruise</option>
          <option value="other">Other</option>
        </select>
        <div className="relative">
          <Icons.Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking, client, destination..."
            className="h-8 w-[220px] text-xs border border-slate-200 rounded-lg pl-8 pr-2"
          />
        </div>
        <button
          type="button"
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => setFiltersDrawerOpen(true)}
        >
          Filters
        </button>
        <button
          type="button"
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={resetAllFilters}
        >
          Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>
          <button
            className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-gray-50"
            onClick={() => setCurrentDate((prev) => (viewMode === "month" ? addMonths(prev, -1) : addWeeks(prev, -1)))}
          >
            <Icons.ChevronLeft size={14} />
          </button>
          <button
            className="h-8 w-8 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-gray-50"
            onClick={() => setCurrentDate((prev) => (viewMode === "month" ? addMonths(prev, 1) : addWeeks(prev, 1)))}
          >
            <Icons.ChevronRight size={14} />
          </button>
          <p className="text-xs font-semibold">{monthLabel}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border ${
              viewMode === "month" ? "bg-white border-slate-300" : "bg-white border-slate-200"
            }`}
            onClick={() => setViewMode("month")}
          >
            Month
          </button>
          <button
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border ${
              viewMode === "week" ? "bg-white border-slate-300" : "bg-white border-slate-200"
            }`}
            onClick={() => setViewMode("week")}
          >
            Week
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
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-50 text-[11px] text-slate-600 font-semibold border-b border-slate-200">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="px-2 py-2 border-l border-slate-100 first:border-l-0">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const isToday = new Date().toDateString() === day.toDateString();
              const isCurrentMonth = day.getMonth() === currentDate.getMonth();
              const dayBookings = bookingsForDate(day);
              return (
                <div
                  key={day.toISOString()}
                  className={`border border-slate-100 min-h-[110px] p-1.5 flex flex-col gap-1 bg-white ${
                    isToday ? "bg-orange-50/50 border-orange-200" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-medium ${isCurrentMonth ? "text-slate-800" : "text-slate-400"}`}>
                      {day.getDate()}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-col gap-1">
                    {dayBookings.slice(0, 3).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setActiveBooking(b);
                          setStatusModalOpen(true);
                        }}
                        className={`group flex items-center gap-1 rounded-full px-2 py-[3px] text-[10px] text-left truncate ${statusBg(
                          b.status
                        )}`}
                      >
                        <span className="shrink-0">{getServiceTypeEmoji(b.serviceType)}</span>
                        <span className="truncate">
                          {b.clientName} • {b.tripName}
                        </span>
                      </button>
                    ))}
                    {dayBookings.length > 3 && (
                      <div className="text-[10px] text-muted-foreground">+{dayBookings.length - 3} more…</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {filtersDrawerOpen && (
        <BookingsAdvancedFiltersDrawer
          open={filtersDrawerOpen}
          onClose={() => setFiltersDrawerOpen(false)}
          value={advancedFilters}
          onChange={setAdvancedFilters}
          bookings={bookings}
        />
      )}

      <BookingStatusModal
        open={statusModalOpen}
        booking={activeBooking}
        onClose={() => setStatusModalOpen(false)}
        onUpdateStatus={(id, newStatus, note) => {
          mockUpdateBookingStatus(id, newStatus, note);
          setRefreshTick((v) => v + 1);
        }}
      />

      <BookingsExportModal open={exportOpen} onClose={() => setExportOpen(false)} filteredBookings={filteredBookings} />
    </div>
  );
};

export default BookingsCalendarPage;
