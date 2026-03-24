import React, { useMemo, useState } from "react";
import {
  OperationsBooking,
  OpsService,
  OpsSupplier,
  OpsVendorInvoice,
  OpsVendorPayment,
  mockOpsSuppliers,
  mockOpsVendorInvoices,
  mockOpsVendorPayments,
} from "../../mockOperationsData";

interface OpsSuppliersTabProps {
  booking: OperationsBooking;
  onViewServicesInBooking?: (supplierId: string) => void;
  onOpenSupplierWorkload?: (supplierId: string) => void;
}

type SupplierType = "airline" | "hotel" | "dmc" | "transport" | "restaurant" | "other";

type BookingSupplierSummary = {
  supplierId: string;
  supplierName: string;
  type: SupplierType;
  contactName?: string;
  email?: string;
  phone?: string;
  serviceCount: number;
  bookedServiceCount: number;
  hasAnyPaymentIssues: boolean;
  invoiceCount: number;
  totalInvoiced: number;
  totalPaid: number;
  balance: number;
  oldestDueDate?: string;
  anyOverdue: boolean;
};

const supplierTypeIconMap: Record<SupplierType, { emoji: string; label: string }> = {
  airline: { emoji: "✈️", label: "Airline" },
  hotel: { emoji: "🏨", label: "Hotel" },
  dmc: { emoji: "🌏", label: "DMC" },
  transport: { emoji: "🚐", label: "Transport" },
  restaurant: { emoji: "🍽️", label: "Restaurant" },
  other: { emoji: "🏷️", label: "Other" },
};

export const OpsSuppliersTab: React.FC<OpsSuppliersTabProps> = ({
  booking,
  onViewServicesInBooking,
  onOpenSupplierWorkload,
}) => {
  const services: OpsService[] = booking.services || [];
  const invoices: OpsVendorInvoice[] = mockOpsVendorInvoices.filter((inv) => inv.bookingId === booking.id);
  const payments: OpsVendorPayment[] = mockOpsVendorPayments.filter((pay) => pay.bookingId === booking.id);

  const supplierSummaries = useMemo<BookingSupplierSummary[]>(() => {
    const supplierIds = new Set<string>();
    services.forEach((s) => s.supplierId && supplierIds.add(s.supplierId));
    invoices.forEach((inv) => inv.supplierId && supplierIds.add(inv.supplierId));

    const list: BookingSupplierSummary[] = [];
    supplierIds.forEach((supplierId) => {
      const base = mockOpsSuppliers.find((s) => s.id === supplierId);
      const supplierServices = services.filter((s) => s.supplierId === supplierId);
      const supplierInvoices = invoices.filter((inv) => inv.supplierId === supplierId);
      const supplierPayments = payments.filter((pay) => pay.supplierId === supplierId);

      const totalInvoiced = supplierInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
      const totalPaid = supplierPayments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const balance = totalInvoiced - totalPaid;

      let oldestDueDate: string | undefined;
      supplierInvoices.forEach((inv) => {
        if (!inv.dueDate) return;
        if (!oldestDueDate || new Date(inv.dueDate) < new Date(oldestDueDate)) {
          oldestDueDate = inv.dueDate;
        }
      });
      const today = new Date();
      const anyOverdue = balance > 0 && oldestDueDate !== undefined && new Date(oldestDueDate) < today;

      list.push({
        supplierId,
        supplierName:
          base?.name || supplierServices[0]?.supplierName || supplierInvoices[0]?.supplierName || supplierId,
        type: (base?.type as SupplierType) ?? "other",
        contactName: base?.contactName,
        email: base?.email,
        phone: base?.phone,
        serviceCount: supplierServices.length,
        bookedServiceCount: supplierServices.filter((s) => s.serviceStatus === "booked").length,
        hasAnyPaymentIssues: supplierServices.some((s) => s.hasVendorPaymentIssue),
        invoiceCount: supplierInvoices.length,
        totalInvoiced,
        totalPaid,
        balance,
        oldestDueDate,
        anyOverdue,
      });
    });

    return list.sort((a, b) => b.totalInvoiced - a.totalInvoiced);
  }, [services, invoices, payments]);

  const isEmptySuppliersState = supplierSummaries.length === 0;
  const dummySupplierSummaries: BookingSupplierSummary[] = isEmptySuppliersState
    ? [
        {
          supplierId: "SUP-DMC-001",
          supplierName: "Bali DMC Services",
          type: "dmc",
          contactName: "Ankit Sharma",
          email: "ops@balidmcservices.com",
          phone: "+62 812-3456-7890",
          serviceCount: 4,
          bookedServiceCount: 3,
          hasAnyPaymentIssues: true,
          invoiceCount: 2,
          totalInvoiced: 1200,
          totalPaid: 600,
          balance: 600,
          oldestDueDate: "2025-02-10",
          anyOverdue: true,
        },
        {
          supplierId: "SUP-HOTEL-88",
          supplierName: "Tokyo Plaza Hotel",
          type: "hotel",
          contactName: "Miyuki Tanaka",
          email: "reservations@tokyoplazahotel.jp",
          phone: "+81 3-1234-5678",
          serviceCount: 2,
          bookedServiceCount: 2,
          hasAnyPaymentIssues: false,
          invoiceCount: 1,
          totalInvoiced: 500,
          totalPaid: 300,
          balance: 200,
          oldestDueDate: "2025-02-15",
          anyOverdue: false,
        },
        {
          supplierId: "SUP-AIR-55",
          supplierName: "ANA Airlines",
          type: "airline",
          contactName: "Ops Desk",
          email: "groups@ana-airlines.co.jp",
          phone: "+81 3-9876-5432",
          serviceCount: 1,
          bookedServiceCount: 1,
          hasAnyPaymentIssues: false,
          invoiceCount: 1,
          totalInvoiced: 1200,
          totalPaid: 1200,
          balance: 0,
          oldestDueDate: "2025-02-05",
          anyOverdue: false,
        },
      ]
    : supplierSummaries;

  const [typeFilter, setTypeFilter] = useState<"all" | SupplierType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "clean" | "due" | "overdue">("all");
  const [search, setSearch] = useState("");
  const [expandedSupplierId, setExpandedSupplierId] = useState<string | null>(null);

  const filteredSuppliers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dummySupplierSummaries.filter((s) => {
      if (typeFilter !== "all" && s.type !== typeFilter) return false;
      if (statusFilter === "clean") {
        if (s.balance > 0 || s.hasAnyPaymentIssues || s.anyOverdue) return false;
      } else if (statusFilter === "due") {
        if (!(s.balance > 0) || s.anyOverdue) return false;
      } else if (statusFilter === "overdue") {
        if (!s.anyOverdue) return false;
      }
      if (q) {
        const contact = (s.contactName || "").toLowerCase();
        if (
          !s.supplierName.toLowerCase().includes(q) &&
          !s.supplierId.toLowerCase().includes(q) &&
          !contact.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [dummySupplierSummaries, typeFilter, statusFilter, search]);

  const toggleSupplierLedger = (supplierId: string) => {
    setExpandedSupplierId((prev) => (prev === supplierId ? null : supplierId));
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <span className="text-base">🤝</span>
          <div>
            <h2 className="text-xs font-semibold">Suppliers & contacts</h2>
            <p className="text-[11px] text-muted-foreground">
              All vendors involved in this booking, with contact details and financial status.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Total suppliers in this booking</p>
          <p className="text-sm font-semibold">{dummySupplierSummaries.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Suppliers with outstanding balance</p>
          <p className="text-sm font-semibold">{dummySupplierSummaries.filter((s) => s.balance > 0).length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Suppliers with payment issues</p>
          <p className="text-sm font-semibold text-amber-700">
            {dummySupplierSummaries.filter((s) => s.hasAnyPaymentIssues || s.anyOverdue).length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All" },
            { id: "clean", label: "No issues" },
            { id: "due", label: "Due" },
            { id: "overdue", label: "Overdue" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id as typeof statusFilter)}
              className={`px-2 py-1 rounded-full text-[11px] border ${
                statusFilter === item.id
                  ? "bg-orange-50 border-orange-400 text-orange-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
          >
            <option value="all">All types</option>
            <option value="dmc">DMC</option>
            <option value="hotel">Hotels</option>
            <option value="airline">Airlines</option>
            <option value="transport">Transport</option>
            <option value="restaurant">Restaurants</option>
            <option value="other">Other</option>
          </select>

          <div className="relative">
            <input
              className="h-8 text-xs border border-slate-200 rounded-lg pl-7 pr-2"
              placeholder="Search supplier name, contact..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">🔍</span>
          </div>
        </div>
      </div>

      {isEmptySuppliersState && (
        <div className="p-2 rounded-md bg-orange-50 text-orange-700 text-[11px] mb-2">
          Showing sample supplier data — no real suppliers, invoices or services are linked to this booking yet.
        </div>
      )}

      {filteredSuppliers.length === 0 ? (
        <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
          No suppliers match the selected filters for this booking.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredSuppliers.map((s) => (
            <SupplierCard
              key={s.supplierId}
              supplier={s}
              currency={booking.vendorInvoices?.[0]?.currency || "USD"}
              onViewServicesInBooking={onViewServicesInBooking}
              onOpenSupplierWorkload={onOpenSupplierWorkload}
              expandedSupplierId={expandedSupplierId}
              toggleSupplierLedger={toggleSupplierLedger}
              invoices={invoices}
              payments={payments}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface SupplierCardProps {
  supplier: BookingSupplierSummary;
  currency: string;
  onViewServicesInBooking?: (supplierId: string) => void;
  onOpenSupplierWorkload?: (supplierId: string) => void;
  expandedSupplierId?: string | null;
  toggleSupplierLedger?: (supplierId: string) => void;
  invoices: OpsVendorInvoice[];
  payments: OpsVendorPayment[];
}

function SupplierCard({
  supplier,
  currency,
  onViewServicesInBooking,
  onOpenSupplierWorkload,
  expandedSupplierId,
  toggleSupplierLedger,
  invoices,
  payments,
}: SupplierCardProps) {
  const statusMeta = (() => {
    if (supplier.anyOverdue && supplier.balance > 0) {
      return { label: "Overdue", emoji: "⚠️", className: "bg-red-50 text-red-700 border-red-200" };
    }
    if (supplier.balance > 0) {
      return { label: "Due", emoji: "⏳", className: "bg-amber-50 text-amber-700 border-amber-200" };
    }
    return { label: "Clear", emoji: "✅", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  })();

  const typeMeta = supplierTypeIconMap[supplier.type] || supplierTypeIconMap.other;
  const dueLabel = supplier.oldestDueDate
    ? new Date(supplier.oldestDueDate).toLocaleDateString(undefined, { day: "2-digit", month: "short" })
    : "-";

  const invoicesForSupplier = invoices.filter((inv) => inv.supplierId === supplier.supplierId);
  const allPaymentsForSupplier = invoicesForSupplier.flatMap((inv) =>
    (inv.payments || []).map((p) => ({
      ...p,
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      currency: inv.currency,
    }))
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[160px]">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-base">
            {typeMeta.emoji}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{supplier.supplierName}</p>
            <p className="text-[10px] text-muted-foreground">
              {typeMeta.label} · {supplier.serviceCount} service{supplier.serviceCount !== 1 && "s"}
            </p>
          </div>
        </div>
        <div className="ml-auto">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-[1px] text-[10px] ${statusMeta.className}`}
          >
            <span>{statusMeta.emoji}</span>
            <span>{statusMeta.label}</span>
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-4 text-[10px]">
        <div className="flex flex-col gap-0.5 min-w-[140px]">
          <p className="text-[10px] text-muted-foreground">Contact</p>
          {supplier.email ? (
            <a href={`mailto:${supplier.email}`} className="underline underline-offset-2 decoration-dotted truncate">
              {supplier.email}
            </a>
          ) : (
            <p className="text-slate-400">No email on file</p>
          )}
          {supplier.phone && (
            <a href={`tel:${supplier.phone}`} className="underline underline-offset-2 decoration-dotted truncate">
              {supplier.phone}
            </a>
          )}
        </div>

        <div className="flex flex-col gap-0.5 min-w-[140px]">
          <p className="text-[10px] text-muted-foreground">Financials</p>
          <p>
            Invoiced: <span className="font-medium">{currency} {supplier.totalInvoiced.toFixed(2)}</span>
          </p>
          <p>
            Paid: <span className="font-medium text-emerald-700">{currency} {supplier.totalPaid.toFixed(2)}</span>
          </p>
          <p>
            Outstanding:{" "}
            <span className={`font-medium ${supplier.balance > 0 ? "text-amber-700" : "text-slate-700"}`}>
              {currency} {supplier.balance.toFixed(2)}
            </span>
          </p>
          <p className="text-[10px] text-muted-foreground">Due: {dueLabel}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <p className="text-[10px] text-muted-foreground">
          Manage this supplier within this booking or see their workload across all bookings.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => toggleSupplierLedger?.(supplier.supplierId)}
          >
            {expandedSupplierId === supplier.supplierId ? "Hide ledger" : "View ledger for this booking"}
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => onViewServicesInBooking?.(supplier.supplierId)}
          >
            View services in this booking
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => onOpenSupplierWorkload?.(supplier.supplierId)}
          >
            Open in Supplier workload
          </button>
        </div>
      </div>

      {expandedSupplierId === supplier.supplierId && (
        <div className="mt-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-sm">📒</span>
              <p className="text-[11px] font-medium">Supplier ledger — this booking only</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-[1px]">
                <span>🧾</span>
                <span>Invoices:</span>
                <span className="font-semibold">
                  {currency} {supplier.totalInvoiced.toFixed(2)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-[1px]">
                <span>💰</span>
                <span>Paid:</span>
                <span className="font-semibold text-emerald-700">
                  {currency} {supplier.totalPaid.toFixed(2)}
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-[1px] ${
                  supplier.balance > 0
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <span>⚠️</span>
                <span>Outstanding:</span>
                <span className="font-semibold">
                  {currency} {supplier.balance.toFixed(2)}
                </span>
              </span>
            </div>
          </div>

          <div className="mt-1 space-y-1">
            <p className="text-[10px] font-medium text-slate-700">Invoices for this booking</p>
            {invoicesForSupplier.length === 0 ? (
              <p className="text-[10px] text-muted-foreground">
                No invoices have been recorded for this supplier in this booking.
              </p>
            ) : (
              <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
                <table className="w-full border-collapse text-[10px]">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-2 py-1 text-left font-medium">Invoice</th>
                      <th className="px-2 py-1 text-right font-medium">Total</th>
                      <th className="px-2 py-1 text-right font-medium">Paid</th>
                      <th className="px-2 py-1 text-right font-medium">Balance</th>
                      <th className="px-2 py-1 text-left font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoicesForSupplier.map((inv) => {
                      const pays = inv.payments || [];
                      const paid = pays.reduce((sum, p) => sum + (p.amount || 0), 0);
                      const balance = Math.max((inv.totalAmount || 0) - paid, 0);
                      const statusLabel =
                        inv.status === "overdue"
                          ? "Overdue"
                          : inv.status === "paid"
                          ? "Paid"
                          : inv.status === "issued"
                          ? "Issued"
                          : "Draft";

                      return (
                        <tr key={inv.id} className="border-t border-slate-100">
                          <td className="px-2 py-1 align-top">
                            <div className="flex flex-col">
                              <span className="font-medium text-slate-800">{inv.invoiceNumber}</span>
                              <span className="text-[9px] text-muted-foreground">{inv.issuedDate || "No date"}</span>
                            </div>
                          </td>
                          <td className="px-2 py-1 text-right align-top">
                            {inv.currency} {inv.totalAmount.toFixed(2)}
                          </td>
                          <td className="px-2 py-1 text-right align-top text-emerald-700">
                            {inv.currency} {paid.toFixed(2)}
                          </td>
                          <td className="px-2 py-1 text-right align-top">
                            {inv.currency} {balance.toFixed(2)}
                          </td>
                          <td className="px-2 py-1 align-top">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-[1px] border text-[9px] ${
                                inv.status === "overdue"
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : inv.status === "paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-50 text-slate-700 border-slate-200"
                              }`}
                            >
                              {inv.status === "overdue" && "⚠️"}
                              {inv.status === "paid" && "✅"}
                              {inv.status === "issued" && "🧾"}
                              {inv.status === "draft" && "✏️"}
                              <span>{statusLabel}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-2 space-y-1">
            <p className="text-[10px] font-medium text-slate-700">Payments to this supplier (this booking)</p>
            {allPaymentsForSupplier.length === 0 ? (
              <p className="text-[10px] text-muted-foreground">
                No payments recorded yet for this supplier in this booking.
              </p>
            ) : (
              <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
                <table className="w-full border-collapse text-[10px]">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-2 py-1 text-left font-medium">Date</th>
                      <th className="px-2 py-1 text-right font-medium">Amount</th>
                      <th className="px-2 py-1 text-left font-medium">Reference</th>
                      <th className="px-2 py-1 text-left font-medium">Invoice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allPaymentsForSupplier.map((p) => (
                      <tr key={p.id} className="border-t border-slate-100">
                        <td className="px-2 py-1 align-top">{p.date}</td>
                        <td className="px-2 py-1 text-right align-top text-emerald-700">
                          {p.currency} {p.amount.toFixed(2)}
                        </td>
                        <td className="px-2 py-1 align-top">
                          {p.reference || <span className="text-slate-400">No reference</span>}
                        </td>
                        <td className="px-2 py-1 align-top">{p.invoiceNumber || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default OpsSuppliersTab;
