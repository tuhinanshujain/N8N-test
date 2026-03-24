import React, { useMemo, useState } from "react";
import {
  OperationsBooking,
  OpsVendorInvoice,
  OpsVendorPayment,
  OpsVendorInvoiceStatus,
  mockOpsVendorInvoices,
  mockOpsVendorPayments
} from "../../mockOperationsData";

interface OpsVendorCostsTabProps {
  booking: OperationsBooking;
  onViewServicesForSupplier?: (supplierId: string) => void;
  onViewInvoicesForSupplier?: (supplierId: string) => void;
}

type SupplierSummary = {
  supplierId: string;
  supplierName: string;
  invoiceCount: number;
  totalInvoiced: number;
  totalPaid: number;
  balance: number;
  oldestDueDate?: string;
  anyOverdue: boolean;
};

export const OpsVendorCostsTab: React.FC<OpsVendorCostsTabProps> = ({
  booking,
  onViewServicesForSupplier,
  onViewInvoicesForSupplier
}) => {
  const invoices = mockOpsVendorInvoices.filter((inv) => inv.bookingId === booking.id);
  const payments = mockOpsVendorPayments.filter((pay) => pay.bookingId === booking.id);

  const isEmptyState = invoices.length === 0 && payments.length === 0;

  const dummyInvoices: OpsVendorInvoice[] = isEmptyState
    ? [
        {
          id: "DUMMY-INV-1",
          bookingId: booking.id,
          supplierId: "SUP-DMC-001",
          supplierName: "Bali DMC Services",
          invoiceNumber: "INV-2345",
          invoiceDate: "2025-02-01",
          currency: "USD",
          netAmount: 350.0,
          taxAmount: 50.0,
          totalAmount: 400.0,
          dueDate: "2025-02-10",
          status: "unpaid",
          fileName: "invoice-2345.pdf",
          serviceIds: []
        },
        {
          id: "DUMMY-INV-2",
          bookingId: booking.id,
          supplierId: "SUP-HOTEL-88",
          supplierName: "Tokyo Plaza Hotel",
          invoiceNumber: "HOT-9088",
          invoiceDate: "2025-02-04",
          currency: "USD",
          netAmount: 500.0,
          taxAmount: 0,
          totalAmount: 500.0,
          dueDate: "2025-02-15",
          status: "partially_paid",
          fileName: "hotel-invoice.pdf",
          serviceIds: []
        },
        {
          id: "DUMMY-INV-3",
          bookingId: booking.id,
          supplierId: "SUP-AIR-55",
          supplierName: "ANA Airlines",
          invoiceNumber: "AIR-55-9981",
          invoiceDate: "2025-02-02",
          currency: "USD",
          netAmount: 1200.0,
          taxAmount: 0,
          totalAmount: 1200.0,
          dueDate: "2025-02-05",
          status: "paid",
          fileName: "ticket-bundle.pdf",
          serviceIds: []
        }
      ]
    : invoices;

  const dummyPayments: OpsVendorPayment[] = isEmptyState
    ? [
        {
          id: "PAY-D1",
          bookingId: booking.id,
          invoiceId: "DUMMY-INV-2",
          supplierId: "SUP-HOTEL-88",
          amount: 200,
          currency: "USD",
          paymentDate: "2025-02-06",
          method: "bank_transfer",
          reference: "UTR-TK-9988",
          notes: "Advance payment"
        },
        {
          id: "PAY-D2",
          bookingId: booking.id,
          invoiceId: "DUMMY-INV-3",
          supplierId: "SUP-AIR-55",
          amount: 1200,
          currency: "USD",
          paymentDate: "2025-02-03",
          method: "card",
          reference: "CC-ANA-8833",
          notes: ""
        }
      ]
    : payments;

  const invoiceListToUse = isEmptyState ? dummyInvoices : invoices;
  const paymentListToUse = isEmptyState ? dummyPayments : payments;

  const baseCurrency = invoiceListToUse[0]?.currency ?? "USD";

  const totalInvoiceAmount = invoiceListToUse.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalPaid = paymentListToUse.reduce((sum, pay) => sum + pay.amount, 0);
  const totalOutstanding = totalInvoiceAmount - totalPaid;

  const supplierSummaries = useMemo(() => {
    const supplierMap = new Map<string, SupplierSummary>();
    for (const inv of invoiceListToUse) {
      const key = inv.supplierId;
      if (!supplierMap.has(key)) {
        supplierMap.set(key, {
          supplierId: inv.supplierId,
          supplierName: inv.supplierName,
          invoiceCount: 0,
          totalInvoiced: 0,
          totalPaid: 0,
          balance: 0,
          oldestDueDate: inv.dueDate,
          anyOverdue: false
        });
      }
      const summary = supplierMap.get(key)!;
      summary.invoiceCount += 1;
      summary.totalInvoiced += inv.totalAmount;
      if (inv.dueDate) {
        if (!summary.oldestDueDate) summary.oldestDueDate = inv.dueDate;
        else if (new Date(inv.dueDate) < new Date(summary.oldestDueDate)) summary.oldestDueDate = inv.dueDate;
      }
    }
    for (const pay of paymentListToUse) {
      const key = pay.supplierId;
      const summary = supplierMap.get(key);
      if (summary) {
        summary.totalPaid += pay.amount;
      }
    }
    const today = new Date();
    for (const summary of supplierMap.values()) {
      summary.balance = summary.totalInvoiced - summary.totalPaid;
      if (summary.oldestDueDate) {
        const dueDate = new Date(summary.oldestDueDate);
        summary.anyOverdue = summary.balance > 0 && dueDate < today;
      }
    }
    return Array.from(supplierMap.values()).sort((a, b) => b.totalInvoiced - a.totalInvoiced);
  }, [invoiceListToUse, paymentListToUse]);

  const [view, setView] = useState<"suppliers" | "invoices" | "payments">("suppliers");
  const [search, setSearch] = useState("");
  const [selectedSupplierForInvoices, setSelectedSupplierForInvoices] = useState<string | null>(null);

  const filteredSupplierSummaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return supplierSummaries;
    return supplierSummaries.filter(
      (s) => s.supplierName.toLowerCase().includes(q) || s.supplierId.toLowerCase().includes(q)
    );
  }, [supplierSummaries, search]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = invoiceListToUse;
    if (selectedSupplierForInvoices) {
      list = list.filter((inv) => inv.supplierId === selectedSupplierForInvoices);
    }
    if (!q) return list;
    return list.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.supplierName.toLowerCase().includes(q)
    );
  }, [invoiceListToUse, search, selectedSupplierForInvoices]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return paymentListToUse;
    return paymentListToUse.filter((pay) => {
      const inv = invoiceListToUse.find((i) => i.id === pay.invoiceId);
      const supplierName = inv?.supplierName ?? pay.supplierId;
      return (
        supplierName.toLowerCase().includes(q) ||
        (pay.reference || "").toLowerCase().includes(q)
      );
    });
  }, [paymentListToUse, invoiceListToUse, search]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Vendor costs & payments</h2>
        <p className="text-[11px] text-gray-500">
          Booking-level P&L, grouped by supplier, invoices and payments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-2">
        <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-base">🧾</div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-gray-500">Total vendor invoices</p>
            <p className="text-sm font-semibold truncate">
              {baseCurrency} {totalInvoiceAmount.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-base">💰</div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-gray-500">Total paid</p>
            <p className="text-sm font-semibold text-emerald-700 truncate">
              {baseCurrency} {totalPaid.toFixed(2)}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white px-3 py-2 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-base">⚠️</div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-gray-500">Outstanding balance</p>
            <p className={`text-sm font-semibold truncate ${totalOutstanding > 0 ? "text-amber-700" : "text-slate-700"}`}>
              {baseCurrency} {totalOutstanding.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { id: "suppliers", label: "By supplier" },
            { id: "invoices", label: "Invoices" },
            { id: "payments", label: "Payments" }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id as typeof view)}
              className={`px-2 py-1 rounded-full text-[11px] border ${
                view === item.id
                  ? "bg-orange-50 border-orange-400 text-orange-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg pl-7 pr-2"
            placeholder="Search supplier, invoice #, reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">&#128269;</span>
        </div>
      </div>

      {isEmptyState && (
        <div className="mb-3 p-2 rounded-md bg-orange-50 text-orange-700 text-[11px]">
          Showing sample demo data - no real vendor invoices or payments added yet.
        </div>
      )}

      {view === "suppliers" && (
        <SuppliersTable
          currency={baseCurrency}
          suppliers={filteredSupplierSummaries}
          onViewServicesForSupplier={onViewServicesForSupplier}
          onViewInvoicesForSupplier={(supplierId) => {
            setSelectedSupplierForInvoices(supplierId);
            setView("invoices");
            onViewInvoicesForSupplier?.(supplierId);
          }}
        />
      )}
      {view === "invoices" && (
        <InvoicesTable
          currency={baseCurrency}
          invoices={filteredInvoices}
          selectedSupplierId={selectedSupplierForInvoices}
          onClearSupplier={() => setSelectedSupplierForInvoices(null)}
        />
      )}
      {view === "payments" && (
        <PaymentsTable currency={baseCurrency} payments={filteredPayments} invoices={invoiceListToUse} />
      )}
    </div>
  );
};

interface SuppliersTableProps {
  currency: string;
  suppliers: SupplierSummary[];
  onViewServicesForSupplier?: (supplierId: string) => void;
  onViewInvoicesForSupplier?: (supplierId: string) => void;
}

function SuppliersTable({
  currency,
  suppliers,
  onViewServicesForSupplier,
  onViewInvoicesForSupplier
}: SuppliersTableProps) {
  if (suppliers.length === 0) {
    return (
      <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
        No vendor invoices recorded yet for this booking.
      </p>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-3 py-3 space-y-2">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1">
          <span className="text-sm">🤝</span>
          <h3 className="text-xs font-semibold">By supplier</h3>
        </div>
        <p className="text-[10px] text-muted-foreground">
          View how much is invoiced, paid and outstanding for each vendor.
        </p>
      </div>

      <div className="divide-y divide-slate-200 text-xs">
        {suppliers.map((s) => {
          const dueLabel = s.oldestDueDate
            ? new Date(s.oldestDueDate).toLocaleDateString(undefined, { day: "2-digit", month: "short" })
            : "-";

          return (
            <div key={s.supplierId} className="py-2 flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-[140px]">
                <div className="flex items-center gap-1">
                  <p className="font-medium truncate">{s.supplierName}</p>
                  {s.anyOverdue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-[1px] text-[9px] text-red-700 border border-red-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      Overdue
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-gray-500 truncate">
                  {currency} {s.totalInvoiced.toFixed(2)} invoiced
                </p>
              </div>

              <div className="flex items-center gap-3 text-[10px]">
                <div className="text-right min-w-[80px]">
                  <p className="text-gray-500">Paid</p>
                  <p className="font-semibold text-emerald-700">
                    {currency} {s.totalPaid.toFixed(2)}
                  </p>
                </div>
                <div className="text-right min-w-[80px]">
                  <p className="text-gray-500">Outstanding</p>
                  <p className={`font-semibold ${s.balance > 0 ? "text-amber-700" : "text-slate-700"}`}>
                    {currency} {s.balance.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
                  onClick={() => onViewServicesForSupplier?.(s.supplierId)}
                >
                  View services
                </button>
                <button
                  type="button"
                  className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
                  onClick={() => onViewInvoicesForSupplier?.(s.supplierId)}
                >
                  View invoices
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface InvoicesTableProps {
  currency: string;
  invoices: OpsVendorInvoice[];
  selectedSupplierId?: string | null;
  onClearSupplier?: () => void;
}

function InvoicesTable({ currency, invoices, selectedSupplierId, onClearSupplier }: InvoicesTableProps) {
  if (invoices.length === 0) {
    return (
      <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
        No invoices recorded yet for this booking.
      </p>
    );
  }

  const statusClassMap: Record<OpsVendorInvoiceStatus, string> = {
    unpaid: "bg-red-50 text-red-700",
    partially_paid: "bg-amber-50 text-amber-700",
    paid: "bg-emerald-50 text-emerald-700"
  };

  const statusLabelMap: Record<OpsVendorInvoiceStatus, string> = {
    unpaid: "Unpaid",
    partially_paid: "Partially paid",
    paid: "Paid"
  };

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      {selectedSupplierId && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 text-[10px] bg-slate-50 border-b border-slate-200">
          <span>Filtering invoices for supplier: {selectedSupplierId}</span>
          <button
            type="button"
            className="underline text-slate-600 underline-offset-2"
            onClick={onClearSupplier}
          >
            Clear filter
          </button>
        </div>
      )}
      <div className="grid grid-cols-6 gap-2 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-600">
        <span>Invoice</span>
        <span>Supplier</span>
        <span className="text-right">Total</span>
        <span className="text-right">Status</span>
        <span className="text-right">Invoice date</span>
        <span className="text-right">Due date</span>
      </div>
      <div className="divide-y divide-slate-200 text-xs">
        {invoices.map((inv) => (
          <div key={inv.id} className="grid grid-cols-6 gap-2 px-3 py-2 items-center">
            <div className="truncate">
              <p className="font-medium truncate">{inv.invoiceNumber}</p>
              {inv.fileName && <p className="text-[10px] text-gray-500 truncate">{inv.fileName}</p>}
            </div>
            <div className="truncate">
              <p className="truncate">{inv.supplierName}</p>
            </div>
            <div className="text-right">
              {inv.currency} {inv.totalAmount.toFixed(2)}
            </div>
            <div className="text-right">
              <span className={`px-2 py-[2px] rounded-full text-[10px] ${statusClassMap[inv.status]}`}>
                {statusLabelMap[inv.status]}
              </span>
            </div>
            <div className="text-right text-[11px] text-gray-500">{inv.invoiceDate}</div>
            <div className="text-right text-[11px] text-gray-500">{inv.dueDate ?? "-"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PaymentsTableProps {
  currency: string;
  payments: OpsVendorPayment[];
  invoices: OpsVendorInvoice[];
}

function PaymentsTable({ currency, payments, invoices }: PaymentsTableProps) {
  if (payments.length === 0) {
    return (
      <p className="text-xs text-gray-500 border border-slate-200 rounded-xl px-3 py-2">
        No payments recorded yet for this booking.
      </p>
    );
  }

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-6 gap-2 px-3 py-2 bg-slate-50 text-[11px] font-semibold text-slate-600">
        <span>Supplier</span>
        <span>Invoice</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Method</span>
        <span className="text-right">Date</span>
        <span className="text-right">Reference</span>
      </div>
      <div className="divide-y divide-slate-200 text-xs">
        {payments.map((pay) => {
          const inv = invoices.find((i) => i.id === pay.invoiceId);
          const supplierName = inv?.supplierName ?? pay.supplierId;

          return (
            <div key={pay.id} className="grid grid-cols-6 gap-2 px-3 py-2 items-center">
              <div className="truncate">
                <p className="truncate">{supplierName}</p>
              </div>
              <div className="truncate">
                <p className="truncate">{inv?.invoiceNumber ?? "-"}</p>
              </div>
              <div className="text-right">
                {pay.currency} {pay.amount.toFixed(2)}
              </div>
              <div className="text-right text-[11px] text-gray-500">{pay.method}</div>
              <div className="text-right text-[11px] text-gray-500">{pay.paymentDate}</div>
              <div className="text-right text-[11px] text-gray-500">{pay.reference ?? "-"}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
