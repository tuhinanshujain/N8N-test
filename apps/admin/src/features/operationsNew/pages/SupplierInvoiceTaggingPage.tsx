"use client";

import React, { type CSSProperties, useMemo, useState } from "react";
import { BadgeCheck, FileText, UploadCloud, X } from "lucide-react";
import clsx from "clsx";
import {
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
import OperationsLayout from "../components/OperationsLayout";
import { Badge, Select } from "../components/OpsPrimitives";
import { usePendingServices, useSubmitSupplierInvoice } from "../operations.queries";
import type { PendingServiceItem } from "../operations.types";

type RowComponentProps<T> = {
  index: number;
  style: CSSProperties;
} & T;

type SimpleListProps<T> = {
  rowCount: number;
  rowHeight: number;
  rowComponent: React.ComponentType<RowComponentProps<T>>;
  rowProps: T;
  style?: CSSProperties;
};

const List = <T,>({ rowCount, rowHeight, rowComponent: RowComponent, rowProps, style }: SimpleListProps<T>) => {
  const mergedStyle: CSSProperties = {
    overflowY: "auto",
    ...style,
  };

  return (
    <div style={mergedStyle}>
      {Array.from({ length: rowCount }).map((_, index) => (
        <RowComponent key={index} index={index} style={{ height: rowHeight }} {...rowProps} />
      ))}
    </div>
  );
};

const SERVICE_ROW_HEIGHT = 72;

type ServiceRowData = {
  services: PendingServiceItem[];
  selectedServices: Record<string, number>;
  toggleSelect: (service: PendingServiceItem) => void;
  updateAllocated: (serviceId: string, value: number) => void;
};

const ServiceRow = ({ index, style, services, selectedServices, toggleSelect, updateAllocated }: RowComponentProps<ServiceRowData>) => {
  const service = services[index];
  if (!service) return null;

  const rowStyle = { ...style, width: "100%" } as CSSProperties;
  const isChecked = selectedServices[service.id] !== undefined;
  const allocated = selectedServices[service.id] ?? service.expectedCost;
  const over = allocated > service.expectedCost;

  return (
    <div style={rowStyle} className="px-2">
      <div className="grid h-full grid-cols-[60px_1fr_120px_140px] items-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm">
        <div className="flex items-center justify-center">
          <input
            type="checkbox"
            checked={isChecked}
            onChange={() => toggleSelect(service)}
            className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A]"
          />
        </div>
        <div>
          <div className="font-semibold text-slate-900">{service.name}</div>
          <div className="text-[11px] text-slate-500">Supplier: {service.supplier}</div>
        </div>
        <div className="text-right font-mono text-slate-800">INR {service.expectedCost.toLocaleString()}</div>
        <div className="flex items-center justify-end gap-1">
          <input
            type="number"
            value={allocated}
            onChange={(e) => updateAllocated(service.id, Number(e.target.value))}
            disabled={!isChecked}
            className={clsx(
              "w-24 rounded-lg border bg-white px-2 py-1 text-right text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-200",
              over ? "border-orange-300" : "border-slate-200",
              !isChecked && "bg-slate-100 cursor-not-allowed"
            )}
          />
          {over && (
            <Badge className="border bg-orange-100 text-orange-800 border-orange-200 px-2.5 py-1 text-[11px] font-semibold">
              Over
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};

export default function SupplierInvoiceTaggingPage() {
  const { data: pendingServices = [] } = usePendingServices();
  const submitSupplierInvoiceMutation = useSubmitSupplierInvoice();
  const [billFile, setBillFile] = useState<{ name: string } | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [billTotal, setBillTotal] = useState<number>(0);
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});
  const [varianceReason, setVarianceReason] = useState("Exchange Rate Diff");
  const [submitted, setSubmitted] = useState(false);

  const suppliers = useMemo(
    () => Array.from(new Set(pendingServices.map((service) => service.supplier))),
    [pendingServices]
  );

  const destinationOptions = useMemo(
    () => Array.from(new Set(FRONTEND_RECON_CASES.map((item) => item.destination))).sort((a, b) => a.localeCompare(b)),
    []
  );

  const operatorOptions = useMemo(
    () => Array.from(new Set(FRONTEND_RECON_CASES.map((item) => item.assignedOperator))).sort((a, b) => a.localeCompare(b)),
    []
  );
  const variance = billTotal - taggedTotal;
  const varianceMatch = variance === 0;
  const serviceListHeight = Math.min(420, Math.max(SERVICE_ROW_HEIGHT, filteredServices.length * SERVICE_ROW_HEIGHT));

  const toggleSelect = (svc: PendingServiceItem) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[svc.id] !== undefined) {
        delete next[svc.id];
      } else {
        next[svc.id] = svc.expectedCost;
      }

      return true;
    });
  }, [filters]);

  const queueTotalPages = Math.max(1, Math.ceil(filteredCases.length / queuePageSize));
  const queueStartIndex = (queuePage - 1) * queuePageSize;
  const paginatedCases = filteredCases.slice(queueStartIndex, queueStartIndex + queuePageSize);

  useEffect(() => {
    setQueuePage(1);
    setClosureBlockerPage(1);
    setClosureReadyPage(1);
  }, [filters]);

  useEffect(() => {
    setQueuePage(1);
  }, [queuePageSize]);

  useEffect(() => {
    setClosureBlockerPage(1);
    setClosureReadyPage(1);
  }, [closurePageSize]);

  useEffect(() => {
    setQueuePage((previous) => Math.min(previous, queueTotalPages));
  }, [queueTotalPages]);

  const selectedCase = useMemo(() => {
    if (!filteredCases.length) return null;
    return filteredCases.find((item) => item.id === selectedCaseId) || filteredCases[0];
  }, [filteredCases, selectedCaseId]);

  const kpis = useMemo(() => {
    const total = filteredCases.length;
    const awaitingSupplier = filteredCases.filter(
      (item) => item.confirmationStatus === "Awaiting Confirmation" || item.pendingWith === "Supplier"
    ).length;
    const costMismatch = filteredCases.filter((item) => item.costVarianceStatus !== "Within Expected").length;
    const voucherMissing = filteredCases.filter((item) => item.voucherStatus !== "Proof Available").length;
    const fulfilmentDiscrepancy = filteredCases.filter((item) => item.fulfilmentStatus !== "Delivered").length;
    const pendingOperator = filteredCases.filter((item) => item.pendingWith === "Operations Executive").length;
    const escalatedSupplier = filteredCases.filter((item) => item.escalated && item.pendingWith === "Supplier").length;
    const readyClosure = filteredCases.filter((item) => item.reconciliationStatus === "Ready to Close").length;
    const completed = filteredCases.filter((item) => item.reconciliationStatus === "Completed").length;
    const highRisk = filteredCases.filter((item) => item.priority === "High" || item.nearSlaBreach).length;

    return {
      total,
      awaitingSupplier,
      costMismatch,
      voucherMissing,
      fulfilmentDiscrepancy,
      pendingOperator,
      escalatedSupplier,
      readyClosure,
      completed,
      highRisk,
    };
  }, [filteredCases]);

  const applyKpiFilter = (key: keyof typeof kpis) => {
    const next = { ...filters };

    if (key === "total") {
      Object.assign(next, {
        confirmationStatus: "all",
        reconciliationStatus: "all",
        voucherStatus: "all",
        costVarianceStatus: "all",
        pendingWith: "all",
        priority: "all",
        escalated: "all",
      });
    }
    if (key === "awaitingSupplier") {
      next.confirmationStatus = "Awaiting Confirmation";
      next.pendingWith = "Supplier";
    }
    if (key === "costMismatch") next.costVarianceStatus = "Cost Mismatch";
    if (key === "voucherMissing") next.voucherStatus = "Voucher Missing";
    if (key === "fulfilmentDiscrepancy") next.fulfilmentStatus = "Partially Fulfilled";
    if (key === "pendingOperator") next.pendingWith = "Operations Executive";
    if (key === "escalatedSupplier") {
      next.escalated = "yes";
      next.pendingWith = "Supplier";
      next.supplier = "all";
    }
    if (key === "readyClosure") next.reconciliationStatus = "Ready to Close";
    if (key === "completed") next.reconciliationStatus = "Completed";
    if (key === "highRisk") next.priority = "High";

    setDraftFilters(next);
    setFilters(next);
    setActionMessage(`Filtered by ${key.replace(/([A-Z])/g, " $1").toLowerCase()}.`);
  };

  const toggleExpand = (id: string) => {
    setExpandedRows((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async () => {
    if (!varianceMatch) return;
    setSubmitted(true);
    try {
      await submitSupplierInvoiceMutation.mutateAsync({
        invoiceNumber,
        invoiceDate,
        billTotal,
        allocations: selectedServices,
      });
      setTimeout(() => setSubmitted(false), 2000);
    } catch (error) {
      console.error("Failed to submit supplier invoice", error);
      setSubmitted(false);
    }

    setActionMessage(`${bulkAction} applied to ${selectedRows.length} reconciliation cases.`);
  };

  const triggerExport = (format: "PDF" | "Excel" | "CSV") => {
    setExportMenuOpen(false);
    setActionMessage(`${format} export queued for ${filteredCases.length} reconciliation cases.`);
  };

  const saveView = () => {
    setActionMessage("Current filter view saved for operations reconciliation." );
  };

  const supplierMismatchData = useMemo(() => {
    const grouped = new Map<string, number>();
    filteredCases.forEach((item) => {
      const score = item.issueCategories.length || (item.costVarianceStatus !== "Within Expected" ? 1 : 0);
      grouped.set(item.supplierName, (grouped.get(item.supplierName) || 0) + score);
    });
    return Array.from(grouped.entries())
      .map(([supplier, mismatch]) => ({ supplier, mismatch }))
      .sort((a, b) => b.mismatch - a.mismatch)
      .slice(0, 7);
  }, [filteredCases]);

  const supplierPerformanceRows = useMemo(() => {
    const grouped = new Map<string, ReconciliationCase[]>();
    filteredCases.forEach((item) => {
      const bucket = grouped.get(item.supplierName) || [];
      bucket.push(item);
      grouped.set(item.supplierName, bucket);
    });

    return Array.from(grouped.entries())
      .map(([supplier, cases]) => {
        const pendingConfirmations = cases.filter((item) => item.confirmationStatus !== "Confirmed").length;
        const voucherMissing = cases.filter((item) => item.voucherStatus !== "Proof Available").length;
        const mismatchCount = cases.reduce(
          (sum, item) => sum + item.issueCategories.length + (item.costVarianceStatus !== "Within Expected" ? 1 : 0),
          0
        );
        const avgResponseTimeHours = Math.round(
          cases.reduce((sum, item) => {
            const requestedAt = new Date(item.timeline[0]?.at || item.bookingDate);
            const supplierAt = new Date(item.timeline[1]?.at || item.lastUpdated);
            return sum + Math.max(4, Math.round((supplierAt.getTime() - requestedAt.getTime()) / (1000 * 60 * 60)));
          }, 0) / Math.max(1, cases.length)
        );
        const escalations = cases.filter((item) => item.escalated).length;
        const closureBlockers = cases.filter((item) => item.closureStatus === "Blocked").length;
        const riskScore = pendingConfirmations + voucherMissing + mismatchCount + escalations * 2 + closureBlockers * 2;

        return {
          supplier,
          activeCases: cases.length,
          pendingConfirmations,
          voucherMissing,
          mismatchCount,
          avgResponseTimeHours,
          escalations,
          closureBlockers,
          riskLevel: riskScore >= 18 ? "High Risk" : riskScore >= 10 ? "Watchlist" : "Stable",
          riskScore,
        };
      })
      .sort((a, b) => b.riskScore - a.riskScore);
  }, [filteredCases]);

  const issueCategoryData = useMemo(() => {
    const grouped = new Map<string, number>();
    filteredCases.forEach((item) => {
      item.issueCategories.forEach((issue) => {
        grouped.set(issue, (grouped.get(issue) || 0) + 1);
      });
    });
    const data = Array.from(grouped.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    const palette = ["#FF6A1A", "#EF4444", "#F59E0B", "#0EA5E9", "#22C55E", "#6366F1"];
    return data.map((entry, idx) => ({ ...entry, color: palette[idx % palette.length] }));
  }, [filteredCases]);

  const confirmationDelayTrend = useMemo(() => {
    const points = [
      { period: "W1", delayed: 9, resolved: 5 },
      { period: "W2", delayed: 12, resolved: 8 },
      { period: "W3", delayed: 11, resolved: 9 },
      { period: "W4", delayed: 14, resolved: 11 },
      { period: "W5", delayed: 10, resolved: 12 },
      { period: "W6", delayed: 8, resolved: 13 },
    ];
    return points;
  }, []);

  const closureRows = useMemo(() => {
    return filteredCases.map((item) => ({
      id: item.id,
      bookingRef: item.bookingRef,
      clientName: item.clientName,
      supplierName: item.supplierName,
      destination: item.destination,
      closureStatus: item.closureStatus,
      blockingReason: item.blockingReason,
      pendingWith: item.pendingWith,
      supplierDocStatus: item.voucherStatus,
      financialVarianceResolved: item.financialVarianceResolved,
      finalApprovalPending: item.finalApprovalPending,
      readyToCloseDate: item.closureStatus === "Ready" ? item.lastUpdated : "--",
      lastActivity: item.lastUpdated,
      actionNeeded: item.closureStatus === "Ready" ? "Mark Ready for Closure" : "Resolve Blocking Issue",
    }));
  }, [filteredCases]);

  const closureBlockedRows = useMemo(
    () => closureRows.filter((item) => item.closureStatus === "Blocked"),
    [closureRows]
  );
  const closureReadyRows = useMemo(
    () => closureRows.filter((item) => item.closureStatus === "Ready"),
    [closureRows]
  );

  const closureBlockerTotalPages = Math.max(1, Math.ceil(closureBlockedRows.length / closurePageSize));
  const closureBlockerStartIndex = (closureBlockerPage - 1) * closurePageSize;
  const paginatedClosureBlockedRows = closureBlockedRows.slice(closureBlockerStartIndex, closureBlockerStartIndex + closurePageSize);

  const closureReadyTotalPages = Math.max(1, Math.ceil(closureReadyRows.length / closurePageSize));
  const closureReadyStartIndex = (closureReadyPage - 1) * closurePageSize;
  const paginatedClosureReadyRows = closureReadyRows.slice(closureReadyStartIndex, closureReadyStartIndex + closurePageSize);

  useEffect(() => {
    setClosureBlockerPage((previous) => Math.min(previous, closureBlockerTotalPages));
  }, [closureBlockerTotalPages]);

  useEffect(() => {
    setClosureReadyPage((previous) => Math.min(previous, closureReadyTotalPages));
  }, [closureReadyTotalPages]);

  const topInsights = useMemo(() => {
    const topSupplier = supplierMismatchData[0];
    const topIssue = issueCategoryData[0];
    const closureBlocked = closureBlockedRows.length;
    const avgResolveHours = Math.round(
      filteredCases.reduce((sum, item) => {
        const created = new Date(item.timeline[0]?.at || item.bookingDate);
        const updated = new Date(item.lastUpdated);
        return sum + Math.max(2, Math.round((updated.getTime() - created.getTime()) / (1000 * 60 * 60)));
      }, 0) / Math.max(1, filteredCases.length)
    );

    return {
      topSupplier,
      topIssue,
      closureBlocked,
      avgResolveHours,
      completionRate: Math.round(
        (filteredCases.filter((item) => item.reconciliationStatus === "Completed").length / Math.max(1, filteredCases.length)) *
          100
      ),
    };
  }, [closureBlockedRows, filteredCases, issueCategoryData, supplierMismatchData]);

  const activeFilterChips = useMemo(() => {
    const chips: string[] = [];

    if (
      filters.dateScope !== defaultFilters.dateScope ||
      filters.dateFrom !== defaultFilters.dateFrom ||
      filters.dateTo !== defaultFilters.dateTo
    ) {
      chips.push(
        `${filters.dateScope === "booking" ? "Booking Date" : "Travel Date"}: ${filters.dateFrom} to ${filters.dateTo}`
      );
    }
    if (filters.supplier !== "all") chips.push(`Supplier: ${filters.supplier}`);
    if (filters.destination !== "all") chips.push(`Destination: ${filters.destination}`);
    if (filters.assignedOperator !== "all") chips.push(`Assigned: ${filters.assignedOperator}`);
    if (filters.pendingWith !== "all") chips.push(`Pending With: ${filters.pendingWith}`);
    if (filters.reconciliationStatus !== "all") chips.push(`Reconciliation: ${filters.reconciliationStatus}`);
    if (filters.confirmationStatus !== "all") chips.push(`Confirmation: ${filters.confirmationStatus}`);
    if (filters.fulfilmentStatus !== "all") chips.push(`Fulfilment: ${filters.fulfilmentStatus}`);
    if (filters.voucherStatus !== "all") chips.push(`Voucher: ${filters.voucherStatus}`);
    if (filters.costVarianceStatus !== "all") chips.push(`Variance: ${filters.costVarianceStatus}`);
    if (filters.priority !== "all") chips.push(`Priority: ${filters.priority}`);
    if (filters.escalated !== "all") chips.push(`Escalation: ${filters.escalated === "yes" ? "Escalated" : "Non-escalated"}`);
    if (filters.sourceType !== "all") chips.push(`Source: ${filters.sourceType}`);
    if (filters.bookingRef.trim()) chips.push(`Booking: ${filters.bookingRef.trim()}`);
    if (filters.clientName.trim()) chips.push(`Client: ${filters.clientName.trim()}`);
    if (filters.search.trim()) chips.push(`Search: ${filters.search.trim()}`);

    return chips;
  }, [filters]);

  const reconciliationStatusData = useMemo(() => {
    const grouped = new Map<string, number>();
    filteredCases.forEach((item) => {
      grouped.set(item.reconciliationStatus, (grouped.get(item.reconciliationStatus) || 0) + 1);
    });
    const palette = ["#FF6A1A", "#F97316", "#EF4444", "#22C55E", "#0EA5E9"];
    return Array.from(grouped.entries()).map(([name, value], index) => ({
      name,
      value,
      color: palette[index % palette.length],
    }));
  }, [filteredCases]);

  const priorityAlerts = useMemo(
    () => [
      `${kpis.awaitingSupplier} cases pending supplier confirmation for more than 48h`,
      `${kpis.voucherMissing} cases blocked by missing voucher/proof`,
      `${kpis.costMismatch} cases cannot close due to cost variance`,
      `${Math.min(3, supplierMismatchData.length)} suppliers are driving most mismatch volume`,
    ],
    [kpis.awaitingSupplier, kpis.costMismatch, kpis.voucherMissing, supplierMismatchData.length]
  );

  return (
    <OperationsLayout>
      <div className="min-h-screen w-full max-w-[1920px] mx-auto bg-slate-50/50 px-0 py-4">
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-5">
            <div className="h-[600px] rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-slate-900">Vendor Invoice</div>
                  <div className="text-xs text-slate-500">Upload and capture bill metadata.</div>
                </div>
                <Badge className="border bg-blue-50 text-blue-700 border-blue-200 px-2.5 py-1 text-[11px] font-semibold">
                  Finance Link
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={openFiltersDrawer}>
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </Button>
                <Button variant="outline" onClick={resetFilters}>
                  <RefreshCw className="h-4 w-4" />
                  Reset
                </Button>
                {activeSubTab === "casesQueue" ? (
                  <Button variant="outline" onClick={saveView}>
                    <Save className="h-4 w-4" />
                    Save View
                  </Button>
                ) : null}

                <div className="relative">
                  <Button variant="outline" onClick={() => setExportMenuOpen((prev) => !prev)}>
                    <Download className="h-4 w-4" />
                    Export
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  {exportMenuOpen ? (
                    <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                      <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => triggerExport("PDF")}>
                        Export PDF
                      </button>
                      <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => triggerExport("Excel")}>
                        Export Excel
                      </button>
                      <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => triggerExport("CSV")}>
                        Export CSV
                      </button>
                    </div>
                  ) : null}
                </div>

                {activeSubTab === "casesQueue" ? (
                  <>
                    <Select value={bulkAction} onChange={(event) => setBulkAction(event.target.value)} className="w-52">
                      <option value="none">Bulk Action</option>
                      <option value="bulk mark supplier follow-up">Bulk mark supplier follow-up</option>
                      <option value="bulk assign operator">Bulk assign operator</option>
                      <option value="bulk export exception cases">Bulk export exception cases</option>
                      <option value="bulk escalate">Bulk escalate</option>
                      <option value="bulk mark voucher pending">Bulk mark voucher pending</option>
                      <option value="bulk push to accounts review">Bulk push to accounts review</option>
                      <option value="bulk mark closure-ready">Bulk mark closure-ready</option>
                    </Select>
                    <Button variant="outline" onClick={applyBulkAction}>
                      Apply Bulk
                    </Button>
                  </>
                ) : null}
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
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-slate-500" />
                      <span className="text-sm font-semibold text-slate-900">{billFile?.name}</span>
                    </div>
                    <button onClick={() => setBillFile(null)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-800">Supplier Issue Category Breakdown</div>
                  <div className="mt-2 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={issueCategoryData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>
                          {issueCategoryData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="text-xs font-semibold text-slate-800">Cases Trend Over Time</div>
                  <div className="mt-2 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={confirmationDelayTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="delayed" stroke="#EF4444" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="resolved" stroke="#22C55E" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 xl:grid-cols-12">
              <Card className="xl:col-span-6 border-slate-200 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm">Priority Alerts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {priorityAlerts.map((alert) => (
                    <div key={alert} className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs text-orange-700">
                      {alert}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="xl:col-span-6 border-slate-200 bg-white shadow-sm">
                <CardHeader>
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-2">
                  <Button variant="outline" size="sm" onClick={() => setActiveSubTab("casesQueue")}>View Open Cases</Button>
                  <Button variant="outline" size="sm" onClick={() => setActiveSubTab("supplierIssues")}>View Supplier Issues</Button>
                  <Button variant="outline" size="sm" onClick={() => setActiveSubTab("closureReadiness")}>View Closure Blockers</Button>
                  <Button variant="outline" size="sm" onClick={() => triggerExport("PDF")}>Export Summary</Button>
                </CardContent>
              </Card>
            </div>
          </section>
        ) : null}

          <div className="col-span-12 lg:col-span-7">
            <div className="h-[600px] rounded-2xl border border-slate-200 bg-white shadow-sm p-0 flex flex-col">
              <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-slate-900">Link Bill to Services</div>
                  <div className="text-xs text-slate-500">Select supplier to narrow results.</div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredCases.length ? (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <Table className="min-w-[1500px] text-xs">
                      <TableHeader className="bg-slate-50 text-slate-600">
                        <TableRow>
                          <TableHead className="px-2 py-2 text-left font-medium" />
                          <TableHead className="px-2 py-2 text-left font-medium" />
                          <TableHead className="px-3 py-2 text-left font-medium">Booking Ref</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Client / Agency</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Destination</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Travel Dates</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Supplier / Vendor</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Services</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Confirmation</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Fulfilment</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Voucher / Proof</TableHead>
                          <TableHead className="px-3 py-2 text-right font-medium">Expected</TableHead>
                          <TableHead className="px-3 py-2 text-right font-medium">Billed</TableHead>
                          <TableHead className="px-3 py-2 text-right font-medium">Variance</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Reconciliation</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Pending With</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Priority</TableHead>
                          <TableHead className="px-3 py-2 text-left font-medium">Last Updated</TableHead>
                          <TableHead className="px-3 py-2 text-right font-medium">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                        <TableBody>
                          {paginatedCases.map((item) => {
                          const expanded = expandedRows.includes(item.id);
                          const selected = selectedCase?.id === item.id;
                          return (
                            <React.Fragment key={item.id}>
                              <TableRow
                                className={clsx(
                                  "border-t border-slate-100 cursor-pointer",
                                  selected ? "bg-orange-50/40" : "hover:bg-slate-50"
                                )}
                                onClick={() => {
                                  setSelectedCaseId(item.id);
                                  setActiveSubTab("caseDetail");
                                }}
                              >
                                <TableCell
                                  className="px-2 py-2"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                  }}
                                >
                                  <button
                                    type="button"
                                    className="rounded-md p-1 text-slate-600 hover:bg-slate-100"
                                    onClick={() => toggleExpand(item.id)}
                                  >
                                    {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                  </button>
                                </TableCell>
                                <TableCell
                                  className="px-2 py-2"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={selectedRows.includes(item.id)}
                                    onChange={() => toggleRowSelection(item.id)}
                                  />
                                </TableCell>
                                <TableCell className="px-3 py-2 font-semibold text-slate-900">{item.bookingRef}</TableCell>
                                <TableCell className="px-3 py-2 text-slate-700">{item.clientName}</TableCell>
                                <TableCell className="px-3 py-2 text-slate-700">{item.destination}</TableCell>
                                <TableCell className="px-3 py-2 text-slate-600">
                                  {formatDate(item.travelStartDate)} - {formatDate(item.travelEndDate)}
                                </TableCell>
                                <TableCell className="px-3 py-2 text-slate-700">{item.supplierName}</TableCell>
                                <TableCell className="px-3 py-2">{item.services.length}</TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.confirmationStatus} />
                                </TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.fulfilmentStatus} />
                                </TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.voucherStatus} />
                                </TableCell>
                                <TableCell className="px-3 py-2 text-right font-medium text-slate-700">{currency(item.expectedCost)}</TableCell>
                                <TableCell className="px-3 py-2 text-right font-medium text-slate-700">{currency(item.billedCost)}</TableCell>
                                <TableCell className={clsx("px-3 py-2 text-right font-semibold", item.variance > 0 ? "text-red-600" : "text-emerald-700")}>
                                  {item.variance > 0 ? "+" : ""}{currency(item.variance)}
                                </TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.reconciliationStatus} />
                                </TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.pendingWith} />
                                </TableCell>
                                <TableCell className="px-3 py-2">
                                  <StatusChip label={item.priority} />
                                </TableCell>
                                <TableCell className="px-3 py-2 text-slate-600">{formatDateTime(item.lastUpdated)}</TableCell>
                                <TableCell className="px-3 py-2 text-right">
                                  <div className="inline-flex gap-2">
                                    <button
                                      type="button"
                                      className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setSelectedCaseId(item.id);
                                        setActiveSubTab("caseDetail");
                                      }}
                                    >
                                      Open
                                    </button>
                                    <button
                                      type="button"
                                      className="text-xs font-semibold text-slate-600 hover:text-slate-700"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        setActionMessage(`Escalation sent for ${item.bookingRef}.`);
                                      }}
                                    >
                                      Escalate
                                    </button>
                                  </div>
                                </TableCell>
                              </TableRow>

                              {expanded ? (
                                <TableRow className="border-t border-slate-100 bg-slate-50/60">
                                  <TableCell colSpan={19} className="px-4 py-3">
                                    <div className="rounded-xl border border-slate-200 bg-white">
                                      <div className="overflow-x-auto">
                                        <Table className="min-w-full text-[11px]">
                                          <TableHeader className="bg-slate-50 text-slate-500">
                                            <TableRow>
                                              <TableHead className="px-3 py-2 text-left font-medium">Service</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Supplier</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Expected Details</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Confirmed Details</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Delivery</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Voucher / Proof</TableHead>
                                              <TableHead className="px-3 py-2 text-right font-medium">Expected</TableHead>
                                              <TableHead className="px-3 py-2 text-right font-medium">Billed</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Mismatch Type</TableHead>
                                              <TableHead className="px-3 py-2 text-left font-medium">Pending Owner</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {item.services.map((service) => (
                                              <TableRow key={service.id} className="border-t border-slate-100">
                                                <TableCell className="px-3 py-2 font-semibold text-slate-800">{service.serviceType} - {service.serviceName}</TableCell>
                                                <TableCell className="px-3 py-2 text-slate-700">{service.supplierName}</TableCell>
                                                <TableCell className="px-3 py-2 text-slate-600">{service.expectedInclusions}</TableCell>
                                                <TableCell className="px-3 py-2 text-slate-600">{service.confirmedInclusions}</TableCell>
                                                <TableCell className="px-3 py-2">
                                                  <StatusChip label={service.deliveryStatus} />
                                                </TableCell>
                                                <TableCell className="px-3 py-2">
                                                  <StatusChip label={service.voucherStatus === "Proof Missing" ? "Voucher Missing" : service.voucherStatus} />
                                                </TableCell>
                                                <TableCell className="px-3 py-2 text-right">{currency(service.expectedAmount)}</TableCell>
                                                <TableCell className="px-3 py-2 text-right">{currency(service.billedAmount)}</TableCell>
                                                <TableCell className="px-3 py-2">
                                                  {service.mismatchType ? <StatusChip label={service.mismatchType} /> : <span className="text-slate-400">None</span>}
                                                </TableCell>
                                                <TableCell className="px-3 py-2">
                                                  <StatusChip label={service.pendingWith} />
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ) : null}
                            </React.Fragment>
                          );
                          })}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-slate-500">
                        Page {queuePage} of {queueTotalPages}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-500">Rows</span>
                        <Select
                          className="h-8 w-20"
                          value={String(queuePageSize)}
                          onChange={(event) => setQueuePageSize(Number(event.target.value))}
                        >
                          <option value="10">10</option>
                          <option value="20">20</option>
                          <option value="30">30</option>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={queuePage <= 1}
                          onClick={() => setQueuePage((previous) => Math.max(1, previous - 1))}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={queuePage >= queueTotalPages}
                          onClick={() => setQueuePage((previous) => Math.min(queueTotalPages, previous + 1))}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <QueueEmptyState filters={filters} />
                )}
              </CardContent>
            </Card>
          </div>
          ) : null}

          {activeSubTab === "caseDetail" ? (
          <div className="xl:col-span-12">
            <Card className="sticky top-4 border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={() => setActiveSubTab("casesQueue")}>
                    Back to Cases Queue
                  </Button>
                  {selectedCase ? (
                    <span className="text-xs font-semibold text-slate-600">Selected: {selectedCase.bookingRef}</span>
                  ) : null}
                </div>
                {filteredServices.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                    No services found for this supplier.
                  </div>
                ) : (
                  <List
                    rowCount={filteredServices.length}
                    rowHeight={SERVICE_ROW_HEIGHT}
                    rowComponent={ServiceRow}
                    rowProps={{ services: filteredServices, selectedServices, toggleSelect, updateAllocated }}
                    overscanCount={6}
                    style={{ height: serviceListHeight }}
                  />
                )}
              </div>
            </CardContent>
          </Card>

              <div className="border-t border-slate-200 px-4 py-3 bg-white">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-mono text-slate-900">
                    <div>Bill Total: INR {billTotal.toLocaleString()}</div>
                    <div className="text-slate-500">|</div>
                    <div>Tagged: INR {taggedTotal.toLocaleString()}</div>
                    <div className="text-slate-500">|</div>
                    <div>
                      Variance:{" "}
                      <span className={varianceMatch ? "text-green-700" : "text-red-600"}>
                        INR {variance.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!varianceMatch && (
                      <select
                        value={varianceReason}
                        onChange={(e) => setVarianceReason(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      >
                        <option>Exchange Rate Diff</option>
                        <option>Extra Meal Added</option>
                        <option>Supplier Error</option>
                        <option>Other Adjustment</option>
                      </select>
                    )}
                    {varianceMatch ? (
                      <button
                        onClick={handleSubmit}
                        disabled={!billUploaded || submitted || submitSupplierInvoiceMutation.isPending}
                        className={clsx(
                          "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                          billUploaded ? "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90" : "bg-slate-200 text-slate-500 cursor-not-allowed"
                        )}
                      >
                        <BadgeCheck className="h-4 w-4" />
                        {submitted ? "Submitted" : submitSupplierInvoiceMutation.isPending ? "Submitting..." : "Submit to Accounts"}
                      </button>
                    ) : (
                      <Badge className="border bg-red-100 text-red-700 border-red-200 px-2.5 py-1 text-[11px] font-semibold">
                        Mismatch of INR {variance.toLocaleString()}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-800">Top Issue Type</div>
                  <div className="mt-1 text-slate-600">{topInsights.topIssue?.name || "No issue category in scope"}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-800">Closure Blockers</div>
                  <div className="mt-1 text-slate-600">{topInsights.closureBlocked} bookings currently blocked.</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-800">Avg Resolution Time</div>
                  <div className="mt-1 text-slate-600">{topInsights.avgResolveHours} hours (current filtered view).</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
        ) : null}

        {activeSubTab === "closureReadiness" ? (
        <section className="space-y-4">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm">Closure Readiness</CardTitle>
              <p className="text-xs text-slate-500">
                Separate blocked bookings from closure-ready cases so operations can resolve blockers and close faster.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <MetricCard title="Ready for Closure" value={closureReadyRows.length} delta="Can be closed now" tone="success" />
                <MetricCard title="Blocked Cases" value={closureBlockedRows.length} delta="Needs action before close" tone="danger" />
                <MetricCard title="Awaiting Approval" value={closureRows.filter((row) => row.finalApprovalPending).length} delta="Internal sign-off pending" tone="warn" />
                <MetricCard title="Pending Accounts Review" value={filteredCases.filter((row) => row.pendingWith === "Accounts").length} delta="Accounts dependency" tone="warn" />
                <MetricCard title="Pending Supplier Docs" value={filteredCases.filter((row) => row.voucherStatus !== "Proof Available").length} delta="Voucher/proof missing" tone="warn" />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 xl:grid-cols-2">
            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">Closure Blockers Queue</CardTitle>
                <p className="text-xs text-slate-500">
                  Bookings blocked by supplier confirmations, voucher gaps, unresolved mismatches, or pending approvals.
                </p>
              </CardHeader>
              <CardContent>
                {closureBlockedRows.length ? (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <Table className="min-w-[980px] text-xs">
                        <TableHeader className="bg-slate-50 text-slate-600">
                          <TableRow>
                            <TableHead className="px-3 py-2 text-left font-medium">Booking Ref</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Client</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Supplier</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Blocking Reason</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Pending With</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Approval Status</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Last Activity</TableHead>
                            <TableHead className="px-3 py-2 text-right font-medium">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedClosureBlockedRows.map((row) => (
                            <TableRow key={row.id} className="border-t border-slate-100">
                              <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.bookingRef}</TableCell>
                              <TableCell className="px-3 py-2 text-slate-700">{row.clientName}</TableCell>
                              <TableCell className="px-3 py-2 text-slate-700">{row.supplierName}</TableCell>
                              <TableCell className="px-3 py-2 text-slate-600">{row.blockingReason}</TableCell>
                              <TableCell className="px-3 py-2"><StatusChip label={row.pendingWith} /></TableCell>
                              <TableCell className="px-3 py-2">
                                {row.finalApprovalPending ? <StatusChip label="Pending Review" /> : <StatusChip label="Completed" />}
                              </TableCell>
                              <TableCell className="px-3 py-2 text-slate-600">{formatDateTime(row.lastActivity)}</TableCell>
                              <TableCell className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                                  onClick={() => {
                                    const targetCase = filteredCases.find((item) => item.bookingRef === row.bookingRef);
                                    if (targetCase) {
                                      setSelectedCaseId(targetCase.id);
                                      setActiveSubTab("caseDetail");
                                    }
                                  }}
                                >
                                  Resolve
                                </button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-slate-500">
                        Showing{" "}
                        {closureBlockedRows.length
                          ? `${closureBlockerStartIndex + 1}-${Math.min(closureBlockerStartIndex + closurePageSize, closureBlockedRows.length)}`
                          : "0"}
                        {" "}of {closureBlockedRows.length} blocked bookings
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">Rows</span>
                        <Select
                          className="h-8 w-20"
                          value={String(closurePageSize)}
                          onChange={(event) => setClosurePageSize(Number(event.target.value))}
                        >
                          <option value="6">6</option>
                          <option value="8">8</option>
                          <option value="12">12</option>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={closureBlockerPage <= 1}
                          onClick={() => setClosureBlockerPage((previous) => Math.max(1, previous - 1))}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={closureBlockerPage >= closureBlockerTotalPages}
                          onClick={() => setClosureBlockerPage((previous) => Math.min(closureBlockerTotalPages, previous + 1))}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center">
                    <div className="text-sm font-semibold text-slate-900">No closure blockers in this view</div>
                    <div className="mt-1 text-xs text-slate-600">
                      Supplier confirmations and reconciliation checks are clear for the selected scope.
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm">Ready to Close Queue</CardTitle>
                <p className="text-xs text-slate-500">
                  Closure-ready bookings that can be completed after final owner acknowledgment.
                </p>
              </CardHeader>
              <CardContent>
                {closureReadyRows.length ? (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <Table className="min-w-[920px] text-xs">
                        <TableHeader className="bg-slate-50 text-slate-600">
                          <TableRow>
                            <TableHead className="px-3 py-2 text-left font-medium">Booking Ref</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Client</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Supplier</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Supplier / Doc Status</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Final Variance Status</TableHead>
                            <TableHead className="px-3 py-2 text-left font-medium">Ready Since</TableHead>
                            <TableHead className="px-3 py-2 text-right font-medium">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedClosureReadyRows.map((row) => (
                            <TableRow key={row.id} className="border-t border-slate-100">
                              <TableCell className="px-3 py-2 font-semibold text-slate-900">{row.bookingRef}</TableCell>
                              <TableCell className="px-3 py-2 text-slate-700">{row.clientName}</TableCell>
                              <TableCell className="px-3 py-2 text-slate-700">{row.supplierName}</TableCell>
                              <TableCell className="px-3 py-2"><StatusChip label={row.supplierDocStatus} /></TableCell>
                              <TableCell className="px-3 py-2">
                                {row.financialVarianceResolved ? <StatusChip label="Resolved" /> : <StatusChip label="Cost Mismatch" />}
                              </TableCell>
                              <TableCell className="px-3 py-2 text-slate-600">{row.readyToCloseDate === "--" ? "--" : formatDateTime(row.readyToCloseDate)}</TableCell>
                              <TableCell className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                                  onClick={() => {
                                    const targetCase = filteredCases.find((item) => item.bookingRef === row.bookingRef);
                                    if (targetCase) {
                                      setSelectedCaseId(targetCase.id);
                                      setActiveSubTab("caseDetail");
                                      setActionMessage(`Opened ${row.bookingRef} for final closure action.`);
                                    }
                                  }}
                                >
                                  Mark Closed
                                </button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="text-slate-500">
                        Showing{" "}
                        {closureReadyRows.length
                          ? `${closureReadyStartIndex + 1}-${Math.min(closureReadyStartIndex + closurePageSize, closureReadyRows.length)}`
                          : "0"}
                        {" "}of {closureReadyRows.length} closure-ready bookings
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={closureReadyPage <= 1}
                          onClick={() => setClosureReadyPage((previous) => Math.max(1, previous - 1))}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={closureReadyPage >= closureReadyTotalPages}
                          onClick={() => setClosureReadyPage((previous) => Math.min(closureReadyTotalPages, previous + 1))}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center">
                    <div className="text-sm font-semibold text-slate-900">No closure-ready bookings yet</div>
                    <div className="mt-1 text-xs text-slate-600">
                      Resolve pending supplier confirmation, voucher proof, and variance checks to move cases here.
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
        ) : null}

        <ReconciliationFiltersDrawer
          open={filtersDrawerOpen}
          activeSubTab={activeSubTab}
          value={draftFilters}
          onChange={setDraftFilters}
          onClose={closeFiltersDrawer}
          onApply={applyFilters}
          onClear={clearDraftFilters}
          supplierOptions={supplierOptions}
          destinationOptions={destinationOptions}
          operatorOptions={operatorOptions}
        />
      </div>
    </OperationsLayout>
  );
}

function ReconciliationFiltersDrawer({
  open,
  activeSubTab,
  value,
  onChange,
  onClose,
  onApply,
  onClear,
  supplierOptions,
  destinationOptions,
  operatorOptions,
}: {
  open: boolean;
  activeSubTab: ReconciliationSubTab;
  value: ReconciliationFilters;
  onChange: (next: ReconciliationFilters) => void;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
  supplierOptions: string[];
  destinationOptions: string[];
  operatorOptions: string[];
}) {
  if (!open) return null;

  const isCasesTab = activeSubTab === "casesQueue";
  const isSupplierTab = activeSubTab === "supplierIssues";
  const isClosureTab = activeSubTab === "closureReadiness";
  const isOverviewTab = activeSubTab === "overview";

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="h-full w-full max-w-md border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">Reconciliation Filters</div>
              <div className="text-[11px] text-slate-500">
                {isCasesTab
                  ? "Full queue filters for booking-level reconciliation operations."
                  : isSupplierTab
                  ? "Supplier-focused filters for confirmation delays and mismatch patterns."
                  : isClosureTab
                  ? "Closure-focused filters for blockers, approvals, and final readiness."
                  : "Light filters for summary trends and top operational exceptions."}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function OverviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value}</span>
    </div>
  );
}
