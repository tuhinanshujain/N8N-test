import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { mockOperationsBookings, OperationsBooking, OpsService } from "../../mockOperationsData";

type UrgencyBucket = "overdue" | "next7" | "next30" | "later";

interface UnassignedServiceItem {
  booking: OperationsBooking;
  service: OpsService;
  travelStartDate: Date | null;
  serviceDate: Date | null;
  urgency: UrgencyBucket;
}

export const OpsUnassignedServicesBoard: React.FC = () => {
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<"all" | "flight" | "hotel" | "activity" | "transfer" | "meal" | "other">("all");
  const [ownerFilter, setOwnerFilter] = useState<"all" | "unassigned" | string>("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");

  const today = new Date();

  const unassigned: UnassignedServiceItem[] = useMemo(() => {
    const items: UnassignedServiceItem[] = [];

    for (const booking of mockOperationsBookings) {
      const start = booking.travelStart ? new Date(booking.travelStart) : null;

      for (const service of booking.services) {
        if (service.serviceStatus === "cancelled") continue;
        if (service.supplierId && service.serviceStatus === "booked") continue;

        const serviceDate = service.date ? new Date(service.date) : null;

        let bucket: UrgencyBucket = "later";
        if (serviceDate) {
          const diffDays = (serviceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays < 0) bucket = "overdue";
          else if (diffDays <= 7) bucket = "next7";
          else if (diffDays <= 30) bucket = "next30";
          else bucket = "later";
        }

        items.push({
          booking,
          service,
          travelStartDate: start,
          serviceDate,
          urgency: bucket
        });
      }
    }

    return items.sort((a, b) => {
      const aDate = a.serviceDate?.getTime() ?? Infinity;
      const bDate = b.serviceDate?.getTime() ?? Infinity;
      return aDate - bDate;
    });
  }, []);

  const ownerOptions = useMemo(() => {
    const owners = new Set<string>();
    unassigned.forEach((item) => {
      if (item.booking.opsOwner) owners.add(item.booking.opsOwner);
    });
    return Array.from(owners).sort();
  }, [unassigned]);

  const filtered = unassigned.filter((item) => {
    const { booking, service } = item;

    if (typeFilter !== "all" && service.type !== typeFilter) return false;

    if (ownerFilter === "unassigned") {
      if (booking.opsOwner) return false;
    } else if (ownerFilter !== "all") {
      if (booking.opsOwner !== ownerFilter) return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !booking.title.toLowerCase().includes(q) &&
        !service.title.toLowerCase().includes(q) &&
        !(booking.clientName || "").toLowerCase().includes(q) &&
        !(booking.destination || "").toLowerCase().includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  const totalCount = filtered.length;
  const overdueCount = filtered.filter((i) => i.urgency === "overdue").length;
  const next7Count = filtered.filter((i) => i.urgency === "next7").length;
  const next30Count = filtered.filter((i) => i.urgency === "next30").length;

  const hasData = filtered.length > 0;

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-sm font-semibold">Unassigned services board</h1>
          <p className="text-[11px] text-gray-500">
            Cross-booking view of services with no supplier or pending bookings, so ops can prioritise what needs attention.
          </p>
        </div>
        <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-[2px]">
          <button
            type="button"
            onClick={() => setViewMode("board")}
            className={`px-3 py-1 text-[11px] rounded-full ${viewMode === "board" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
          >
            Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-3 py-1 text-[11px] rounded-full ${viewMode === "list" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
          >
            List
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Total unassigned services</p>
          <p className="text-sm font-semibold">{totalCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Overdue / travel started</p>
          <p className="text-sm font-semibold text-red-700">{overdueCount}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Departing in next 7 days</p>
          <p className="text-sm font-semibold text-amber-700">{next7Count}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Departing in next 30 days</p>
          <p className="text-sm font-semibold text-emerald-700">{next30Count}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="all">All types</option>
            <option value="flight">Flights</option>
            <option value="hotel">Hotels</option>
            <option value="activity">Activities</option>
            <option value="transfer">Transfers</option>
            <option value="meal">Meals</option>
            <option value="other">Other</option>
          </select>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value as typeof ownerFilter)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="all">All owners</option>
            <option value="unassigned">Unassigned only</option>
            {ownerOptions.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <input
            className="h-8 text-xs pl-7 pr-2 w-64 border border-slate-200 rounded-lg"
            placeholder="Search by booking, traveller, destination, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">*</span>
        </div>
      </div>

      {!hasData ? (
        <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
          Great! There are no unassigned services matching your filters right now.
        </p>
      ) : viewMode === "board" ? (
        <UnassignedBoardView
          items={filtered}
          onOpenBooking={(id) => navigate(`/operations/${encodeURIComponent(id)}?tab=services`)}
        />
      ) : (
        <UnassignedListView
          items={filtered}
          onOpenBooking={(id) => navigate(`/operations/${encodeURIComponent(id)}?tab=services`)}
        />
      )}
    </div>
  );
};

interface BoardViewProps {
  items: UnassignedServiceItem[];
  onOpenBooking: (bookingId: string) => void;
}

function UnassignedBoardView({ items, onOpenBooking }: BoardViewProps) {
  const columns: { id: UrgencyBucket; label: string; hint: string }[] = [
    { id: "overdue", label: "Overdue", hint: "Travel started / service date passed" },
    { id: "next7", label: "Next 7 days", hint: "High priority" },
    { id: "next30", label: "Next 30 days", hint: "Upcoming" },
    { id: "later", label: "Later", hint: "Beyond 30 days / undated" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
      {columns.map((col) => {
        const colItems = items.filter((i) => i.urgency === col.id);

        return (
          <section key={col.id} className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 min-h-[260px]">
            <header className="px-3 py-2 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold">{col.label}</p>
                <p className="text-[10px] text-gray-500">{col.hint}</p>
              </div>
              <span className="text-[11px] text-slate-500">{colItems.length}</span>
            </header>

            {colItems.length === 0 ? (
              <p className="text-[11px] text-gray-500 px-3 py-2">No services in this bucket.</p>
            ) : (
              <div className="flex-1 overflow-auto p-2 space-y-2">
                {colItems.map((item) => (
                  <UnassignedCard key={item.service.id} item={item} onOpenBooking={onOpenBooking} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

interface CardProps {
  item: UnassignedServiceItem;
  onOpenBooking: (bookingId: string) => void;
}

function UnassignedCard({ item, onOpenBooking }: CardProps) {
  const { booking, service, serviceDate } = item;

  const typeLabelMap: Record<OpsService["type"], string> = {
    flight: "Flight",
    hotel: "Hotel",
    activity: "Activity",
    transfer: "Transfer",
    meal: "Meal",
    other: "Other"
  };

  const typeBadge = typeLabelMap[service.type] ?? "Service";

  const dateLabel = serviceDate
    ? serviceDate.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short"
      })
    : "No date";

  return (
    <article className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs space-y-1 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium truncate">{service.title}</p>
        <span className="px-2 py-[1px] rounded-full bg-slate-50 text-[10px] text-slate-700 border border-slate-200">
          {typeBadge}
        </span>
      </div>
      <p className="text-[11px] text-gray-500 truncate">{booking.title}</p>
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
        <span>
          Day {service.dayNumber} · {dateLabel}
        </span>
        {booking.destination && <span className="text-gray-500 truncate">{booking.destination}</span>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
        <span className="text-gray-500">{booking.clientName}</span>
        <span className="text-gray-500">Pax: {service.paxSummary}</span>
      </div>
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 mt-1">
        <span className="text-[10px] text-gray-500">
          {service.supplierName ? `Supplier selected: ${service.supplierName}` : "No supplier selected"}
        </span>
        <button
          className="px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
          type="button"
          onClick={() => onOpenBooking(booking.id)}
        >
          Open booking
        </button>
      </div>
    </article>
  );
}

interface ListViewProps {
  items: UnassignedServiceItem[];
  onOpenBooking: (bookingId: string) => void;
}

function UnassignedListView({ items, onOpenBooking }: ListViewProps) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-7 gap-2 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-600">
        <span>Service</span>
        <span>Type</span>
        <span>Booking</span>
        <span>Traveller</span>
        <span>Date / Day</span>
        <span>Ops owner</span>
        <span className="text-right">Actions</span>
      </div>
      <div className="divide-y divide-slate-200 text-xs">
        {items.map((item) => {
          const { booking, service, serviceDate } = item;
          const dateLabel = serviceDate
            ? serviceDate.toLocaleDateString(undefined, {
                day: "2-digit",
                month: "short"
              })
            : "No date";

          return (
            <div key={service.id} className="grid grid-cols-7 gap-2 px-3 py-2 items-center">
              <div className="truncate">
                <p className="font-medium truncate">{service.title}</p>
                <p className="text-[10px] text-gray-500 truncate">{booking.destination}</p>
              </div>
              <div className="text-[11px] text-gray-500">{service.type}</div>
              <div className="truncate">
                <p className="truncate">{booking.title}</p>
              </div>
              <div className="truncate text-[11px] text-gray-500">{booking.clientName}</div>
              <div className="text-[11px] text-gray-500">
                Day {service.dayNumber} · {dateLabel}
              </div>
              <div className="text-[11px] text-gray-500">{booking.opsOwner ?? "Unassigned"}</div>
              <div className="text-right">
                <button
                  className="px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                  type="button"
                  onClick={() => onOpenBooking(booking.id)}
                >
                  Open booking
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
