import React, { useMemo } from "react";
import { Icons } from "../../Icons";
import { TravnetBooking } from "../../mockBookingsData";

export type PaymentStatusFilter = "all" | "paid" | "partial" | "unpaid";

export interface AdvancedBookingFilters {
  source: "all" | "direct" | "b2b" | "ota" | "other";
  destination: string | "all";
  travelMonth: string | "all";
  salesOwnerId: string | "all";
  opsOwnerId: string | "all";
  paymentStatus: PaymentStatusFilter;
  tags: string[];
}

interface BookingsAdvancedFiltersDrawerProps {
  open: boolean;
  onClose: () => void;
  value: AdvancedBookingFilters;
  onChange: (next: AdvancedBookingFilters) => void;
  bookings?: TravnetBooking[];
}

export const BookingsAdvancedFiltersDrawer: React.FC<BookingsAdvancedFiltersDrawerProps> = ({
  open,
  onClose,
  value,
  onChange,
  bookings = [],
}) => {
  const uniqueDestinations = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => b.destination && set.add(b.destination));
    return Array.from(set);
  }, [bookings]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold">Advanced filters</p>
            <p className="text-[11px] text-muted-foreground">
              Narrow down bookings by source, destination, month, owners and tags.
            </p>
          </div>
          <button
            className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-600"
            onClick={onClose}
          >
            <Icons.Close size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 text-xs">
          <section className="space-y-1">
            <p className="text-[11px] font-medium">Booking source</p>
            <select
              value={value.source}
              onChange={(e) => onChange({ ...value, source: e.target.value as any })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">All sources</option>
              <option value="direct">Direct</option>
              <option value="b2b">B2B agent</option>
              <option value="ota">OTA / marketplace</option>
              <option value="other">Other</option>
            </select>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Destination</p>
            <select
              value={value.destination}
              onChange={(e) => onChange({ ...value, destination: e.target.value })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">All destinations</option>
              {uniqueDestinations.map((dest) => (
                <option key={dest} value={dest}>
                  {dest}
                </option>
              ))}
            </select>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Travel month</p>
            <select
              value={value.travelMonth}
              onChange={(e) => onChange({ ...value, travelMonth: e.target.value })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">All months</option>
              {["2025-01", "2025-02", "2025-03", "2025-04", "2025-05"].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-muted-foreground">Uses travel start date to determine month.</p>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Sales owner</p>
            <select
              value={value.salesOwnerId}
              onChange={(e) => onChange({ ...value, salesOwnerId: e.target.value })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">All owners</option>
              <option value="u-alex">Alex Morgan</option>
              <option value="u-sarah">Sarah Jenkins</option>
              <option value="u-john">John Doe</option>
            </select>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Operations owner</p>
            <select
              value={value.opsOwnerId}
              onChange={(e) => onChange({ ...value, opsOwnerId: e.target.value })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">All owners</option>
              <option value="u-aman">Aman Sharma</option>
              <option value="u-ravi">Ravi Kumar</option>
            </select>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Payment status</p>
            <select
              value={value.paymentStatus}
              onChange={(e) => onChange({ ...value, paymentStatus: e.target.value as any })}
              className="h-8 text-xs border border-slate-200 rounded-lg px-2 w-full"
            >
              <option value="all">Any</option>
              <option value="paid">Paid</option>
              <option value="partial">Partially paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {["honeymoon", "family", "corporate", "group", "vip", "cruise"].map((tag) => {
                const selected = value.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      const nextTags = selected ? value.tags.filter((t) => t !== tag) : [...value.tags, tag];
                      onChange({ ...value, tags: nextTags });
                    }}
                    className={`rounded-full border px-2 py-[3px] text-[10px] ${
                      selected ? "bg-primary/10 border-primary text-primary" : "bg-slate-50 border-slate-200 text-slate-600"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Bookings can have multiple tags. Filtering is inclusive (matches any selected tag).
            </p>
          </section>
        </div>

        <div className="border-t border-slate-200 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            className="text-[11px] font-semibold text-slate-600 hover:underline"
            onClick={() =>
              onChange({
                source: "all",
                destination: "all",
                travelMonth: "all",
                salesOwnerId: "all",
                opsOwnerId: "all",
                paymentStatus: "all",
                tags: [],
              })
            }
          >
            Clear all
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
              onClick={onClose}
            >
              Apply filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
