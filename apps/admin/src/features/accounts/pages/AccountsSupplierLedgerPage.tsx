import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import {
  SupplierLedgerRow,
  SupplierType,
  useMockSupplierLedger,
} from "../../mockSupplierLedger";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const getSupplierTypeEmoji = (type: SupplierType) => {
  switch (type) {
    case "hotel":
      return "🏨";
    case "airline":
      return "✈️";
    case "dmc":
      return "🌏";
    case "transport":
      return "🚐";
    default:
      return "🏢";
  }
};

export const AccountsSupplierLedgerPage: React.FC = () => {
  const router = useNavigate();
  const ledger = useMockSupplierLedger();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "outstanding" | "clear">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | SupplierType>("all");

  const filtered = useMemo(() => {
    return ledger.filter((row) => {
      if (statusFilter === "outstanding" && row.outstanding <= 0) return false;
      if (statusFilter === "clear" && row.outstanding !== 0) return false;
      if (typeFilter !== "all" && row.supplierType !== typeFilter) return false;

      const q = search.trim().toLowerCase();
      if (q && !row.supplierName.toLowerCase().includes(q)) return false;

      return true;
    });
  }, [ledger, search, statusFilter, typeFilter]);

  return (
    <div className="space-y-4">

      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Supplier ledger</h1>
          <p className="text-xs text-muted-foreground">
            Track vendor invoices, payments and outstanding payables to your suppliers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 w-[160px] border border-slate-200 rounded-lg px-2 text-xs"
          >
            <option value="all">All suppliers</option>
            <option value="outstanding">Outstanding only</option>
            <option value="clear">Fully paid</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="h-8 w-[160px] border border-slate-200 rounded-lg px-2 text-xs"
          >
            <option value="all">All types</option>
            <option value="hotel">Hotels</option>
            <option value="airline">Airlines</option>
            <option value="dmc">DMCs</option>
            <option value="transport">Transport</option>
            <option value="other">Other</option>
          </select>

          <input
            className="h-8 w-[220px] text-xs border border-slate-200 rounded-lg px-2"
            placeholder="Search by supplier name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/admin/accounts/new")}
          >
            + Record vendor payment
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 py-2 text-[11px] text-muted-foreground">
          <span>
            Showing {filtered.length} of {ledger.length} suppliers
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[11px] text-muted-foreground">
            No suppliers found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Supplier</th>
                  <th className="px-4 py-2 text-right font-medium">Total invoiced</th>
                  <th className="px-4 py-2 text-right font-medium">Total paid</th>
                  <th className="px-4 py-2 text-right font-medium">Outstanding</th>
                  <th className="px-4 py-2 text-center font-medium">Bookings</th>
                  <th className="px-4 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row: SupplierLedgerRow) => (
                  <tr
                    key={row.supplierId}
                    className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-4 py-2 align-top">
                      <div className="flex flex-col gap-[2px]">
                        <button
                          type="button"
                          onClick={() =>
                            router(`/operations/suppliers/${encodeURIComponent(row.supplierId)}`)
                          }
                          className="text-[11px] font-medium hover:underline flex items-center gap-1"
                        >
                          <span>{getSupplierTypeEmoji(row.supplierType)}</span>
                          <span>{row.supplierName}</span>
                        </button>
                        <span className="text-[10px] text-muted-foreground capitalize">
                          {row.supplierType === "dmc" ? "DMC / ground handler" : row.supplierType}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2 align-top text-right font-semibold">
                      USD {row.totalInvoiced.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 align-top text-right">
                      USD {row.totalPaid.toLocaleString()}
                    </td>
                    <td
                      className={classNames(
                        "px-4 py-2 align-top text-right font-semibold",
                        row.outstanding > 0 ? "text-amber-600" : "text-emerald-600"
                      )}
                    >
                      USD {row.outstanding.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 align-top text-center text-[11px]">
                      {row.bookingCount}
                    </td>
                    <td className="px-4 py-2 align-top text-right">
                      <div className="flex justify-end gap-2 text-[11px]">
                        <button
                          className="hover:underline text-primary"
                          onClick={() =>
                            router(`/admin/accounts/supplier-ledger/${encodeURIComponent(row.supplierId)}`)
                          }
                        >
                          View ledger →
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AccountsSupplierLedgerPage;
