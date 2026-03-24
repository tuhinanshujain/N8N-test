import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "./Icons";
import { mockOperationsItineraries, OperationsItinerary, OpsStatus } from "./mockOperationsData";
import OperationsTabs from "./operations/components/OperationsTabs";
import { OperationsBookingsList } from "./operations/OperationsBookingsList";

type ViewMode = "list" | "card";
type KpiFilter = "all" | "pendingBookings" | "missingVouchers" | "overduePayments";

const badgeTone: Record<OpsStatus, string> = {
  not_started: "bg-gray-100 text-gray-700 border-gray-200",
  in_progress: "bg-blue-50 text-blue-700 border-blue-100",
  hold: "bg-amber-50 text-amber-700 border-amber-100",
  completed: "bg-green-50 text-green-700 border-green-100"
};

const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

const formatRange = (start: string, end: string) => `${formatDate(start)} - ${formatDate(end)}`;

const OperationsDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OpsStatus | "all">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [destinationFilter, setDestinationFilter] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [missingVouchersOnly, setMissingVouchersOnly] = useState(false);
  const [supplierFilter, setSupplierFilter] = useState<"all" | "missing">("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | "overdue" | "pending" | "paid">("all");
  const [activeKpiFilter, setActiveKpiFilter] = useState<KpiFilter>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [statusOptions] = useState<OpsStatus[]>(["not_started", "in_progress", "hold", "completed"]);
  const [refreshTick, setRefreshTick] = useState(0);

  const owners = useMemo(
    () => Array.from(new Set(mockOperationsItineraries.map((i) => i.opsOwner))),
    []
  );

  const applyFilters = (data: OperationsItinerary[]) => {
    return data.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        item.proposalId.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.opsOwner.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || item.opsStatus === statusFilter;
      const matchesDestination =
        !destinationFilter || item.destination.toLowerCase().includes(destinationFilter.toLowerCase());
      const matchesOwner = ownerFilter === "all" || item.opsOwner === ownerFilter;
      const matchesVouchers = !missingVouchersOnly || item.missingVouchers > 0;
      const matchesSupplier = supplierFilter === "all" ? true : item.bookedServices < item.totalServices;
      const matchesPayment =
        paymentFilter === "all"
          ? true
          : paymentFilter === "overdue"
          ? item.overduePayments > 0
          : paymentFilter === "pending"
          ? item.overduePayments > 0 || item.bookedServices < item.totalServices
          : item.overduePayments === 0;

      const matchesKpi =
        activeKpiFilter === "all"
          ? true
          : activeKpiFilter === "pendingBookings"
          ? item.bookedServices < item.totalServices
          : activeKpiFilter === "missingVouchers"
          ? item.missingVouchers > 0
          : item.overduePayments > 0;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDestination &&
        matchesOwner &&
        matchesVouchers &&
        matchesSupplier &&
        matchesPayment &&
        matchesKpi
      );
    });
  };

  const filtered = useMemo(() => applyFilters(mockOperationsItineraries), [
    search,
    statusFilter,
    destinationFilter,
    ownerFilter,
    missingVouchersOnly,
    supplierFilter,
    paymentFilter,
    activeKpiFilter,
    refreshTick
  ]);

  const metrics = useMemo(() => {
    const total = mockOperationsItineraries.length;
    const pendingBookings = mockOperationsItineraries.filter((i) => i.bookedServices < i.totalServices).length;
    const missingVouchers = mockOperationsItineraries.reduce((sum, i) => sum + i.missingVouchers, 0);
    const overduePayments = mockOperationsItineraries.reduce((sum, i) => sum + i.overduePayments, 0);
    return { total, pendingBookings, missingVouchers, overduePayments };
  }, []);

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filtered.map((i) => i.proposalId)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleChangeStatus = (id: string, status: OpsStatus) => {
    // frontend only: mutate mock array clone
    const idx = mockOperationsItineraries.findIndex((i) => i.proposalId === id);
    if (idx >= 0) {
      mockOperationsItineraries[idx] = { ...mockOperationsItineraries[idx], opsStatus: status };
    }
    setRefreshTick((v) => v + 1);
  };

  const handleKpiClick = (key: KpiFilter) => setActiveKpiFilter(key);

  const listView = (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between px-4 py-2 bg-orange-50 border-b border-orange-100">
          <div className="text-sm font-semibold text-orange-700">{selectedIds.size} selected</div>
          <div className="flex items-center gap-2 text-xs">
            <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Assign Ops User</button>
            <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Change status</button>
            <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Export selected</button>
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
                  checked={selectedIds.size > 0 && selectedIds.size === filtered.length}
                  onChange={(e) => toggleSelectAll(e.target.checked)}
                />
              </th>
              <th className="px-3 py-3 text-left font-semibold">Itinerary ID</th>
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
            {filtered.map((row) => {
              const progress = Math.round((row.bookedServices / row.totalServices) * 100);
              const alertIcons = [
                row.missingVouchers > 0 ? { icon: <Icons.Warning size={14} className="text-amber-500" />, label: `${row.missingVouchers} vouchers missing` } : null,
                row.overduePayments > 0 ? { icon: <Icons.Warning size={14} className="text-red-500" />, label: `${row.overduePayments} payments overdue` } : null
              ].filter(Boolean) as { icon: React.ReactNode; label: string }[];

              return (
                <tr
                  key={row.proposalId}
                  className="hover:bg-orange-50/40 transition-colors cursor-pointer"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.tagName.toLowerCase() === "input" || target.closest("button")) return;
                    navigate(`/operations/${encodeURIComponent(row.proposalId)}`);
                  }}
                >
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(row.proposalId)}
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
                    <p className="text-xs text-gray-500">{row.bookedServices}/{row.totalServices} services booked</p>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={row.opsStatus}
                      onChange={(e) => {
                        handleChangeStatus(row.proposalId, e.target.value as OpsStatus);
                        setStatusFilter((prev) => prev); // trigger re-render
                      }}
                      className={`text-xs font-semibold rounded-full px-2 py-1 border ${badgeTone[row.opsStatus]}`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3 text-gray-700">
                    <div className="flex items-center gap-2">
                      {alertIcons.length === 0 && <span className="text-xs text-gray-400">-</span>}
                      {alertIcons.map((a, idx) => (
                        <span key={idx} className="flex items-center gap-1 text-xs text-gray-600" title={a.label}>
                          {a.icon}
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
                      <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100" title="Open workspace">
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
      <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-600 border-t border-gray-100">
        <span>Showing {filtered.length} of {mockOperationsItineraries.length} itineraries</span>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-xs">Prev</button>
          <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-xs">Next</button>
        </div>
      </div>
    </div>
  );

  const cardView = (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {filtered.map((row) => {
        const progress = Math.round((row.bookedServices / row.totalServices) * 100);
        return (
          <div key={row.proposalId} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-primary-600 font-semibold">{row.proposalId}</p>
                <p className="text-sm font-semibold text-gray-900">{row.title}</p>
                <p className="text-xs text-gray-500">{row.clientName}</p>
              </div>
              <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full border ${badgeTone[row.opsStatus]}`}>
                {row.opsStatus.replace("_", " ")}
              </span>
            </div>
            <p className="text-xs text-gray-600 flex items-center gap-1">
              <Icons.Map size={14} className="text-gray-400" /> {row.destination}
            </p>
            <p className="text-xs text-gray-600">
              {formatRange(row.travelStart, row.travelEnd)} {"\u2022"} {row.paxSummary}
            </p>
            <div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                <div className="h-full bg-primary-500" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-gray-500">{row.bookedServices}/{row.totalServices} services booked</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-7 h-7 rounded-full bg-orange-100 text-primary-700 flex items-center justify-center font-bold">
                  {row.opsOwner.split(" ").map((n) => n[0]).join("")}
                </div>
                <span>{row.opsOwner}</span>
              </div>
              <button
                onClick={() => navigate(`/operations/${encodeURIComponent(row.proposalId)}`)}
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Open
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F7] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Icons.Home size={14} />
            <span>Home</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Operations</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Dashboard</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Operations Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">Export</button>
          <button onClick={() => setFiltersOpen(true)} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-50">
            Filters
          </button>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100" title="Help"><Icons.Support size={16} /></button>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100" title="Notifications"><Icons.Bell size={16} /></button>
        </div>
      </div>

      <OperationsTabs active="dashboard" />

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        {[
          { label: "Total Active Itineraries", value: metrics.total, caption: "Confirmed itineraries under ops", key: "all", tone: "bg-blue-50 text-blue-700 border-blue-100" },
          { label: "Pending Bookings", value: metrics.pendingBookings, caption: "Services to be booked", key: "pendingBookings", tone: "bg-blue-50 text-blue-700 border-blue-100" },
          { label: "Missing Vouchers", value: metrics.missingVouchers, caption: "Vouchers pending upload", key: "missingVouchers", tone: "bg-blue-50 text-blue-700 border-blue-100" },
          { label: "Overdue Payments", value: metrics.overduePayments, caption: "Payments pending collection", key: "overduePayments", tone: "bg-rose-50 text-rose-700 border-rose-100" }
        ].map((card) => (
          <button
            key={card.label}
            onClick={() => handleKpiClick(card.key as KpiFilter)}
            className={`text-left rounded-2xl border shadow-sm p-4 transition ${card.tone} ${activeKpiFilter === card.key ? "ring-2 ring-primary-200" : "border-gray-200 bg-white"}`}
          >
            <p className="text-xs font-semibold text-gray-500 uppercase">{card.label}</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{card.value}</p>
            <p className="text-xs text-gray-600 mt-1">{card.caption}</p>
          </button>
        ))}
      </div>

      <OperationsBookingsList compact maxRows={5} />

      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/30" onClick={() => setFiltersOpen(false)} />
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Filters</p>
                <p className="text-lg font-bold text-gray-900">Filter itineraries</p>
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
                    <option key={o} value={o}>{o}</option>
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
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Supplier assignment</label>
                <div className="flex items-center gap-3 text-sm">
                  <label className="flex items-center gap-2">
                    <input type="radio" checked={supplierFilter === "all"} onChange={() => setSupplierFilter("all")} /> All
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" checked={supplierFilter === "missing"} onChange={() => setSupplierFilter("missing")} /> Services missing supplier
                  </label>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Payment status</label>
                <div className="flex items-center gap-3 text-sm flex-wrap">
                  {[
                    { key: "all", label: "All" },
                    { key: "paid", label: "Paid" },
                    { key: "pending", label: "Pending" },
                    { key: "overdue", label: "Overdue" }
                  ].map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={paymentFilter === opt.key}
                        onChange={() => setPaymentFilter(opt.key as any)}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={missingVouchersOnly}
                  onChange={(e) => setMissingVouchersOnly(e.target.checked)}
                />
                <span className="text-sm text-gray-700">Only itineraries with missing vouchers</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => {
                  setDestinationFilter("");
                  setOwnerFilter("all");
                  setStatusFilter("all");
                  setMissingVouchersOnly(false);
                  setSupplierFilter("all");
                  setPaymentFilter("all");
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

export default OperationsDashboard;

