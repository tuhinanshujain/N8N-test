import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../Icons";
import { mockOperationsItineraries, OperationsItinerary, OpsStatus } from "../mockOperationsData";

interface OperationsBookingsListProps {
  compact?: boolean;
  maxRows?: number;
}

type ViewMode = "list" | "card" | "calendar";

const badgeTone: Record<OpsStatus, string> = {
  not_started: "bg-gray-100 text-gray-700 border-gray-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-100",
  hold: "bg-amber-50 text-amber-700 border-amber-100",
  completed: "bg-green-50 text-green-700 border-green-100"
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

const formatRange = (start: string, end: string) => `${formatDate(start)} - ${formatDate(end)}`;

export const OperationsBookingsList: React.FC<OperationsBookingsListProps> = ({ compact = false, maxRows }) => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OpsStatus | "all">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [destinationFilter, setDestinationFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [voucherOnly, setVoucherOnly] = useState(false);
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const owners = useMemo(() => Array.from(new Set(mockOperationsItineraries.map((i) => i.opsOwner))), []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const list = mockOperationsItineraries.filter((item) => {
      const matchesSearch =
        !q ||
        item.proposalId.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.opsOwner.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || item.opsStatus === statusFilter;
      const matchesDest = !destinationFilter || item.destination.toLowerCase().includes(destinationFilter.toLowerCase());
      const matchesOwner = ownerFilter === "all" || item.opsOwner === ownerFilter;
      const matchesVoucher = !voucherOnly || item.missingVouchers > 0;
      const matchesOverdue = !overdueOnly || item.overduePayments > 0;

      return matchesSearch && matchesStatus && matchesDest && matchesOwner && matchesVoucher && matchesOverdue;
    });

    if (compact && maxRows) return list.slice(0, maxRows);
    return list;
  }, [search, statusFilter, destinationFilter, ownerFilter, voucherOnly, overdueOnly, compact, maxRows]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = compact
    ? filtered
    : filtered.slice((currentPage - 1) * pageSize, (currentPage - 1) * pageSize + pageSize);

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? paginated.map((b) => b.proposalId) : []);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const TableView = (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {!compact && selectedIds.length > 0 && (
        <div className="flex items-center justify-between px-4 py-2 bg-orange-50 border-b border-orange-100">
          <div className="text-sm font-semibold text-orange-700">{selectedIds.length} bookings selected</div>
          <div className="flex items-center gap-2 text-xs">
            <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Assign Ops Owner
            </button>
            <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Change status
            </button>
            <button
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={() => setSelectedIds([])}
            >
              Clear
            </button>
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th className="px-3 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginated.length}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </th>
              <th className="px-3 py-3 text-left font-semibold">Proposal ID</th>
              <th className="px-3 py-3 text-left font-semibold">Trip / Client</th>
              <th className="px-3 py-3 text-left font-semibold">Destination</th>
              <th className="px-3 py-3 text-left font-semibold">Travel Dates</th>
              <th className="px-3 py-3 text-left font-semibold">Pax</th>
              <th className="px-3 py-3 text-left font-semibold">Progress</th>
              <th className="px-3 py-3 text-left font-semibold">Ops Status</th>
              <th className="px-3 py-3 text-left font-semibold">Alerts</th>
              <th className="px-3 py-3 text-left font-semibold">Ops Owner</th>
              <th className="px-3 py-3 text-left font-semibold">Last Updated</th>
              <th className="px-3 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.map((row) => {
              const progress = Math.round((row.bookedServices / row.totalServices) * 100);
              const alerts = [
                row.missingVouchers > 0 ? `${row.missingVouchers} vouchers missing` : null,
                row.overduePayments > 0 ? `${row.overduePayments} payments overdue` : null
              ].filter(Boolean) as string[];
              return (
                <tr key={row.proposalId} className="hover:bg-orange-50/40 transition-colors">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(row.proposalId)}
                      onChange={() => toggleRow(row.proposalId)}
                    />
                  </td>
                  <td className="px-3 py-3 text-primary-600 font-semibold">
                    <button onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)} className="hover:underline">
                      {row.proposalId}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-gray-900">{row.title}</p>
                    <p className="text-xs text-gray-500">{row.clientName}</p>
                  </td>
                  <td className="px-3 py-3 text-gray-700 flex items-center gap-1">
                    <Icons.Map size={14} className="text-gray-400" />
                    {row.destination}
                  </td>
                  <td className="px-3 py-3 text-gray-700">{formatRange(row.travelStart, row.travelEnd)}</td>
                  <td className="px-3 py-3 text-gray-700">{row.paxSummary}</td>
                  <td className="px-3 py-3 text-gray-700 w-40">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-primary-500" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="text-xs text-gray-500">
                      {row.bookedServices}/{row.totalServices} services booked
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`text-xs font-semibold rounded-full px-2 py-1 border ${badgeTone[row.opsStatus]}`}>
                      {row.opsStatus.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    <div className="flex items-center gap-2 text-xs">
                      {alerts.length === 0 && <span className="text-gray-400">-</span>}
                      {alerts.map((a, idx) => (
                        <span key={idx} title={a} className="flex items-center gap-1 text-gray-600">
                          <Icons.Warning size={14} className={a.includes("overdue") ? "text-red-500" : "text-amber-500"} />
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                        {row.opsOwner.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <span className="text-sm text-gray-900">{row.opsOwner}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-gray-700">{formatDate(row.lastUpdated)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100"
                        title="Open workspace"
                        onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
                      >
                        <Icons.Preview size={14} />
                      </button>
                      <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100" title="Assign Ops user">
                        <Icons.Users size={14} />
                      </button>
                      <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100" title="More">
                        <Icons.More size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!compact && (
        <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-600 border-t border-gray-100">
          <span>
            Showing {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} bookings
          </span>
          <div className="flex items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="border border-gray-200 rounded-lg px-2 py-1 text-xs"
            >
              {[10, 25, 50].map((s) => (
                <option key={s} value={s}>
                  {s} / page
                </option>
              ))}
            </select>
            <button
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-xs"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <button
              className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-xs"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const CardView = (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {paginated.map((row) => {
        const progress = Math.round((row.bookedServices / row.totalServices) * 100);
        return (
          <div
            key={row.proposalId}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <button
                  className="text-sm font-semibold text-orange-600 hover:underline"
                  onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
                >
                  {row.title}
                </button>
                <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border ${badgeTone[row.opsStatus]}`}>
                  {row.opsStatus.replace("_", " ")}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {row.clientName} {"\u2022"} {row.destination}
              </p>
              <p className="text-xs text-gray-500">
                {formatRange(row.travelStart, row.travelEnd)} {"\u00b7"} {row.paxSummary}
              </p>
            </div>

            <div className="mt-3 space-y-1">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-[11px] text-gray-500">
                {row.bookedServices}/{row.totalServices} services booked
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-gray-600">
              <span>Ops: {row.opsOwner}</span>
              <span>Updated {formatDate(row.lastUpdated)}</span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <button
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
              >
                Open workspace
              </button>
              <div className="flex items-center gap-1 text-xs text-gray-600">
                {row.missingVouchers > 0 && (
                  <span title={`${row.missingVouchers} vouchers missing`}>
                    <Icons.Warning size={14} className="text-amber-500" />
                  </span>
                )}
                {row.overduePayments > 0 && (
                  <span title={`${row.overduePayments} payments overdue`}>
                    <Icons.Warning size={14} className="text-red-500" />
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const calendarGroups = useMemo(() => {
    const groups: Record<string, OperationsItinerary[]> = {};
    filtered.forEach((item) => {
      const key = item.travelStart || "No date";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups).sort(([a], [b]) => (a > b ? 1 : -1));
  }, [filtered]);

  const CalendarView = (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {calendarGroups.map(([dateKey, items]) => {
        const label = formatDate(dateKey);
        return (
          <div key={dateKey} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icons.Calendar size={16} className="text-primary-500" />
                <p className="text-sm font-semibold text-gray-900">{label}</p>
              </div>
              <span className="text-xs text-gray-500">{items.length} booking{items.length !== 1 && "s"}</span>
            </div>
            <div className="space-y-2">
              {items.map((row) => {
                const progress = Math.round((row.bookedServices / row.totalServices) * 100);
                return (
                  <div
                    key={row.proposalId}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 space-y-1 hover:shadow-sm transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          className="text-sm font-semibold text-orange-600 hover:underline truncate"
                          onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
                        >
                          {row.title}
                        </button>
                        <p className="text-[11px] text-gray-500 truncate">
                          {row.clientName} · {row.destination}
                        </p>
                      </div>
                      <span className={`px-2 py-[2px] text-[11px] rounded-full border ${badgeTone[row.opsStatus]}`}>
                        {row.opsStatus.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-600">
                      {formatRange(row.travelStart, row.travelEnd)} · {row.paxSummary}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-600">
                      <div className="flex-1 mr-2">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="text-[10px] text-gray-500">
                          {row.bookedServices}/{row.totalServices} services booked
                        </p>
                      </div>
                      <button
                        className="px-3 py-1 text-[11px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-100"
                        onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex-1 relative max-w-xl">
          <Icons.Search size={16} className="absolute left-3 top-3 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
            placeholder="Search by itinerary ID, client, or destination..."
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OpsStatus | "all")}
            className="w-40 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
          >
            <option value="all">All status</option>
            <option value="not_started">Not started</option>
            <option value="in_progress">In progress</option>
            <option value="hold">On hold</option>
            <option value="completed">Completed</option>
          </select>
          <button
            onClick={() => setFiltersOpen(true)}
            className="px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50"
          >
            Filters
          </button>
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 text-xs font-semibold ${
                viewMode === "list" ? "bg-primary-50 text-primary-600" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode("card")}
              className={`px-3 py-1.5 text-xs font-semibold ${
                viewMode === "card" ? "bg-primary-50 text-primary-600" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Card
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1.5 text-xs font-semibold ${
                viewMode === "calendar" ? "bg-primary-50 text-primary-600" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              Calendar
            </button>
          </div>
        </div>
      </div>

      {viewMode === "list" ? TableView : viewMode === "card" ? CardView : CalendarView}

      {compact && (
        <div className="flex justify-end">
          <button
            onClick={() => navigate("/operations/bookings")}
            className="text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            View all bookings
          </button>
        </div>
      )}

      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/30" onClick={() => setFiltersOpen(false)} />
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Filters</p>
                <p className="text-lg font-bold text-gray-900">Filter bookings</p>
              </div>
              <button onClick={() => setFiltersOpen(false)} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
                <Icons.Close size={16} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Destination</label>
                <input
                  value={destinationFilter}
                  onChange={(e) => setDestinationFilter(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="Destination"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Ops Owner</label>
                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  <option value="all">All owners</option>
                  {owners.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OpsStatus | "all")}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  <option value="all">All</option>
                  <option value="not_started">Not started</option>
                  <option value="in_progress">In progress</option>
                  <option value="hold">On hold</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={voucherOnly} onChange={(e) => setVoucherOnly(e.target.checked)} />
                <span className="text-sm text-gray-700">Only bookings with missing vouchers</span>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} />
                <span className="text-sm text-gray-700">Only bookings with overdue payments</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => {
                  setDestinationFilter("");
                  setOwnerFilter("all");
                  setStatusFilter("all");
                  setVoucherOnly(false);
                  setOverdueOnly(false);
                  setFiltersOpen(false);
                }}
                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Reset
              </button>
              <button
                onClick={() => setFiltersOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsBookingsList;
