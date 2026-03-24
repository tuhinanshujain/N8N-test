import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { mockOperationsBookings, mockOpsSuppliers, OperationsBooking, OpsService, OpsSupplier } from "../../mockOperationsData";

type WorkloadBucket = "todayOrPast" | "next7" | "next30" | "later";
type ServiceTypeFilter = "all" | "flight" | "hotel" | "activity" | "transfer" | "meal" | "other";

interface SupplierWorkloadRow {
  supplier: OpsSupplier;
  totalServices: number;
  byBucket: Record<WorkloadBucket, number>;
  byType: Record<ServiceTypeFilter, number>;
  bookingsInvolved: number;
  nextServiceDate?: string;
}

export const OpsSupplierWorkloadBoard: React.FC = () => {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState<ServiceTypeFilter>("all");
  const [bucketFilter, setBucketFilter] = useState<WorkloadBucket | "all">("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"summary" | "detail">("summary");

  const today = new Date();

  const rows: SupplierWorkloadRow[] = useMemo(() => {
    const map = new Map<string, SupplierWorkloadRow>();

    const typeKeys: ServiceTypeFilter[] = ["all", "flight", "hotel", "activity", "transfer", "meal", "other"];

    const getBucket = (dateStr?: string | null): WorkloadBucket => {
      if (!dateStr) return "later";
      const d = new Date(dateStr);
      const diffDays = (d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      if (diffDays <= 0) return "todayOrPast";
      if (diffDays <= 7) return "next7";
      if (diffDays <= 30) return "next30";
      return "later";
    };

    for (const booking of mockOperationsBookings) {
      for (const service of booking.services) {
        if (!service.supplierId) continue;
        if (service.serviceStatus === "cancelled") continue;

        const supplierBase =
          mockOpsSuppliers.find((s) => s.id === service.supplierId) ||
          ({
            id: service.supplierId,
            name: service.supplierName || service.supplierId,
            type: "other"
          } as OpsSupplier);

        if (!map.has(supplierBase.id)) {
          const initialByBucket: Record<WorkloadBucket, number> = {
            todayOrPast: 0,
            next7: 0,
            next30: 0,
            later: 0
          };
          const initialByType: Record<ServiceTypeFilter, number> = {
            all: 0,
            flight: 0,
            hotel: 0,
            activity: 0,
            transfer: 0,
            meal: 0,
            other: 0
          };
          map.set(supplierBase.id, {
            supplier: supplierBase,
            totalServices: 0,
            byBucket: initialByBucket,
            byType: initialByType,
            bookingsInvolved: 0,
            nextServiceDate: undefined
          });
        }

        const row = map.get(supplierBase.id)!;
        const bucket = getBucket(service.date);

        row.totalServices += 1;
        row.byBucket[bucket] += 1;
        row.byType.all += 1;
        const st = service.type as ServiceTypeFilter;
        if (typeKeys.includes(st)) {
          row.byType[st] += 1;
        } else {
          row.byType.other += 1;
        }

        if (service.date) {
          if (!row.nextServiceDate) {
            row.nextServiceDate = service.date;
          } else if (new Date(service.date) < new Date(row.nextServiceDate)) {
            row.nextServiceDate = service.date;
          }
        }
      }
    }

    for (const row of map.values()) {
      const supplierId = row.supplier.id;
      const bookingIds = new Set<string>();
      for (const booking of mockOperationsBookings) {
        const hasService = booking.services.some(
          (s) => s.supplierId === supplierId && s.serviceStatus !== "cancelled"
        );
        if (hasService) bookingIds.add(booking.id);
      }
      row.bookingsInvolved = bookingIds.size;
    }

    return Array.from(map.values()).sort((a, b) => b.totalServices - a.totalServices);
  }, [today]);

  const filteredRows = rows.filter((row) => {
    if (typeFilter !== "all" && row.byType[typeFilter] === 0) return false;
    if (bucketFilter !== "all" && row.byBucket[bucketFilter] === 0) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !row.supplier.name.toLowerCase().includes(q) &&
        !(row.supplier.contactName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const totalSuppliers = filteredRows.length;
  const totalServices = filteredRows.reduce((sum, r) => sum + r.totalServices, 0);
  const topSupplier = filteredRows[0];

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-sm font-semibold">Supplier workload overview</h1>
          <p className="text-[11px] text-gray-500">
            Cross-booking view of how many services each supplier is handling over the coming days and weeks.
          </p>
        </div>

        <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-[2px]">
          <button
            type="button"
            onClick={() => setViewMode("summary")}
            className={`px-3 py-1 text-[11px] rounded-full ${
              viewMode === "summary" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
            }`}
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setViewMode("detail")}
            className={`px-3 py-1 text-[11px] rounded-full ${
              viewMode === "detail" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"
            }`}
          >
            Detail table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Active suppliers</p>
          <p className="text-sm font-semibold">{totalSuppliers}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Total upcoming services</p>
          <p className="text-sm font-semibold">{totalServices}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Busiest supplier (by count)</p>
          <p className="text-sm font-semibold truncate">
            {topSupplier ? `${topSupplier.supplier.name} · ${topSupplier.totalServices} services` : "-"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ServiceTypeFilter)}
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
            value={bucketFilter}
            onChange={(e) => setBucketFilter(e.target.value as WorkloadBucket | "all")}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="all">All dates</option>
            <option value="todayOrPast">Today & past</option>
            <option value="next7">Next 7 days</option>
            <option value="next30">Next 30 days</option>
            <option value="later">Later / undated</option>
          </select>
        </div>

        <div className="relative">
          <input
            className="h-8 text-xs pl-7 pr-2 w-64 border border-slate-200 rounded-lg"
            placeholder="Search supplier or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">*</span>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
          No suppliers match the selected filters.
        </p>
      ) : viewMode === "summary" ? (
        <SupplierSummaryGrid rows={filteredRows} />
      ) : (
        <SupplierDetailTable
          rows={filteredRows}
          onOpenSupplierServices={(supplierId) => {
            navigate(`/operations/unassigned?supplier=${encodeURIComponent(supplierId)}`);
          }}
        />
      )}
    </div>
  );
};

interface SupplierSummaryGridProps {
  rows: SupplierWorkloadRow[];
}

function SupplierSummaryGrid({ rows }: SupplierSummaryGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {rows.map((row) => (
        <SupplierSummaryCard key={row.supplier.id} row={row} />
      ))}
    </div>
  );
}

interface SupplierSummaryCardProps {
  row: SupplierWorkloadRow;
}

function SupplierSummaryCard({ row }: SupplierSummaryCardProps) {
  const s = row.supplier;

  const typeLabelMap: Record<OpsSupplier["type"], string> = {
    dmc: "DMC",
    hotel: "Hotel",
    airline: "Airline",
    transport: "Transport",
    restaurant: "Restaurant",
    other: "Other"
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-3 text-xs space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold truncate">{s.name}</p>
          {s.contactName && <p className="text-[11px] text-gray-500 truncate">{s.contactName}</p>}
        </div>
        <span className="px-2 py-[2px] rounded-full bg-slate-100 text-[10px] text-slate-700 border border-slate-200">
          {typeLabelMap[s.type] ?? "Supplier"}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 text-[11px]">
        <div>
          <p className="text-[10px] text-gray-500">Total</p>
          <p className="font-medium">{row.totalServices}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Today/past</p>
          <p className="font-medium text-red-700">{row.byBucket.todayOrPast}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Next 7d</p>
          <p className="font-medium text-amber-700">{row.byBucket.next7}</p>
        </div>
        <div>
          <p className="text-[10px] text-gray-500">Next 30d</p>
          <p className="font-medium text-emerald-700">{row.byBucket.next30}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[10px] text-gray-500">
        <span>Bookings: {row.bookingsInvolved}</span>
        <span>
          Next service:{" "}
          {row.nextServiceDate
            ? new Date(row.nextServiceDate).toLocaleDateString(undefined, { day: "2-digit", month: "short" })
            : "-"}
        </span>
      </div>
    </article>
  );
}

interface SupplierDetailTableProps {
  rows: SupplierWorkloadRow[];
  onOpenSupplierServices: (supplierId: string) => void;
}

function SupplierDetailTable({ rows, onOpenSupplierServices }: SupplierDetailTableProps) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-8 gap-2 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-600">
        <span>Supplier</span>
        <span>Type</span>
        <span className="text-right">Total</span>
        <span className="text-right">Today/past</span>
        <span className="text-right">Next 7d</span>
        <span className="text-right">Next 30d</span>
        <span className="text-right">Bookings</span>
        <span className="text-right">Actions</span>
      </div>
      <div className="divide-y divide-slate-200 text-xs">
        {rows.map((row) => {
          const s = row.supplier;
          return (
            <div key={s.id} className="grid grid-cols-8 gap-2 px-3 py-2 items-center">
              <div className="truncate">
                <p className="font-medium truncate">{s.name}</p>
                {s.contactName && <p className="text-[10px] text-gray-500 truncate">{s.contactName}</p>}
              </div>
              <div className="text-[11px] text-gray-500">{s.type}</div>
              <div className="text-right">{row.totalServices}</div>
              <div className="text-right text-red-700">{row.byBucket.todayOrPast}</div>
              <div className="text-right text-amber-700">{row.byBucket.next7}</div>
              <div className="text-right text-emerald-700">{row.byBucket.next30}</div>
              <div className="text-right">{row.bookingsInvolved}</div>
              <div className="text-right">
                <button
                  className="px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                  type="button"
                  onClick={() => onOpenSupplierServices(s.id)}
                >
                  View services
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
