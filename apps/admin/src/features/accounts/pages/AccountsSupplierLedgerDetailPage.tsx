import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import { getMockSupplierLedgerDetail } from "../../mockSupplierLedgerDetail";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

const getSupplierTypeEmoji = (
  type: "hotel" | "airline" | "dmc" | "transport" | "other"
) => {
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

interface SupplierLedgerStatProps {
  label: string;
  value: number;
  currency: string;
  tone: "neutral" | "positive" | "warning";
}

const SupplierLedgerStat: React.FC<SupplierLedgerStatProps> = ({
  label,
  value,
  currency,
  tone,
}) => {
  const toneClass =
    tone === "positive"
      ? "text-emerald-600"
      : tone === "warning"
      ? "text-amber-600"
      : "text-slate-700";
  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={classNames("text-[13px] font-semibold", toneClass)}>
        {currency} {value.toLocaleString()}
      </p>
    </div>
  );
};

export const AccountsSupplierLedgerDetailPage: React.FC<{
  supplierId: string;
}> = ({ supplierId }) => {
  const router = useNavigate();
  const data = getMockSupplierLedgerDetail(supplierId);

  const rows = useMemo(() => {
    let running = 0;
    return [...data.entries]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map((entry) => {
        running += entry.debit - entry.credit;
        return { ...entry, balance: running };
      });
  }, [data]);

  return (
    <div className="p-6 space-y-4">
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Supplier ledger</h1>
          <p className="text-xs text-muted-foreground">
            Global statement of invoices, payments and balance for {data.supplierName}.
          </p>
        </div>
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          onClick={() => router("/admin/accounts/new")}
        >
          + Record vendor payment
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-xs space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold flex items-center gap-1">
              <span>{getSupplierTypeEmoji(data.supplierType)}</span>
              <span>{data.supplierName}</span>
            </p>
            <p className="text-[11px] text-muted-foreground capitalize">
              {data.supplierType === "dmc"
                ? "DMC / ground handler"
                : data.supplierType}
            </p>
            {data.email && (
              <p className="text-[11px] text-muted-foreground">{data.email}</p>
            )}
            {data.phone && (
              <p className="text-[11px] text-muted-foreground">{data.phone}</p>
            )}
          </div>

          <div className="mt-3 sm:mt-0 grid grid-cols-3 gap-3 text-center">
            <SupplierLedgerStat
              label="Vendor invoices"
              value={data.totalInvoiced}
              currency="USD"
              tone="neutral"
            />
            <SupplierLedgerStat
              label="Payments made"
              value={data.totalPaid}
              currency="USD"
              tone="positive"
            />
            <SupplierLedgerStat
              label="Outstanding"
              value={data.outstanding}
              currency="USD"
              tone={data.outstanding > 0 ? "warning" : "positive"}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 text-[11px] text-muted-foreground">
          <span>Ledger statement</span>
          <button
            className="px-2 h-7 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => console.log("EXPORT SUPPLIER LEDGER (mock)")}
          >
            Export
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Date</th>
                <th className="px-4 py-2 text-left font-medium">Description</th>
                <th className="px-4 py-2 text-left font-medium">Booking</th>
                <th className="px-4 py-2 text-right font-medium">Debit (Invoice)</th>
                <th className="px-4 py-2 text-right font-medium">Credit (Payment)</th>
                <th className="px-4 py-2 text-right font-medium">Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-2 align-top text-[10px]">
                    {new Date(entry.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2 align-top">
                    <div className="flex items-center gap-1 font-medium">
                      {entry.type === "invoice" && "🧾"}
                      {entry.type === "payment" && "💳"}
                      {entry.type === "adjustment" && "⚙️"}
                      <span>{entry.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 align-top text-[11px]">
                    {entry.bookingId ? (
                      <button
                        type="button"
                        className="hover:underline"
                        onClick={() =>
                          router(
                            `/operations/bookings/${encodeURIComponent(entry.bookingId!)}`
                          )
                        }
                      >
                        {entry.bookingId}
                      </button>
                    ) : (
                      <span className="text-muted-foreground text-[10px]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2 align-top text-right font-semibold text-amber-700">
                    {entry.debit > 0 ? `USD ${entry.debit.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-4 py-2 align-top text-right font-semibold text-emerald-700">
                    {entry.credit > 0 ? `USD ${entry.credit.toLocaleString()}` : "—"}
                  </td>
                  <td
                    className={classNames(
                      "px-4 py-2 align-top text-right font-semibold",
                      entry.balance > 0 ? "text-amber-700" : "text-emerald-700"
                    )}
                  >
                    USD {entry.balance.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex justify-between mt-4 mb-8">
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts/supplier-ledger")}
        >
          ← Back to supplier list
        </button>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => router(`/operations/suppliers/${encodeURIComponent(data.supplierId)}`)}
          >
            Open supplier workload
          </button>
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/admin/accounts/new")}
          >
            + Record vendor payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountsSupplierLedgerDetailPage;
