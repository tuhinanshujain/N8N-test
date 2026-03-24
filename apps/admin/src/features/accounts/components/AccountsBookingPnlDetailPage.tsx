import React from "react";
import { useNavigate } from "react-router-dom";
import { getMockBookingPnlDetail } from "../../mockBookingPnlDetail";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

interface AccountsBookingPnlDetailPageProps {
  bookingId: string;
}

export function AccountsBookingPnlDetailPage({
  bookingId,
}: AccountsBookingPnlDetailPageProps) {
  const router = useNavigate();
  const data = getMockBookingPnlDetail(bookingId);

  const profit = data.revenue - (data.vendorCost + data.miscExpense);
  const margin = data.revenue > 0 ? (profit / data.revenue) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="mt-4 mb-2 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Booking P&amp;L detail
          </h1>
          <p className="text-xs text-muted-foreground">
            Profitability breakdown for {data.bookingId} — {data.clientName}
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router(`/operations/bookings/${data.bookingId}`)}
        >
          Open booking →
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white px-4 py-4 space-y-3 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold flex items-center gap-1">
              🧾 {data.bookingId}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {data.clientName} • {data.destination}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {new Date(data.startDate).toLocaleDateString()} —{" "}
              {new Date(data.endDate).toLocaleDateString()}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center mt-3 sm:mt-0">
            <PnlStat label="Revenue" value={data.revenue} currency="USD" tone="positive" />
            <PnlStat
              label="Cost"
              value={data.vendorCost + data.miscExpense}
              currency="USD"
              tone="warning"
            />
            <PnlStat
              label="Profit"
              value={profit}
              currency="USD"
              tone={profit >= 0 ? "positive" : "negative"}
            />
          </div>
        </div>

        <div className="text-center pt-1">
          <span className="text-[11px] font-medium text-slate-700">
            Margin: {margin.toFixed(2)}%
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <HeaderRow title="Client invoices (Revenue)" emoji="🧾" />
        <TableContainer>
          <table className="min-w-full text-xs">
            <TableHead columns={["Date", "Description", "Amount"]} />
            <tbody>
              {data.clientInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-2 text-[10px]">
                    {new Date(inv.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">{inv.description}</td>
                  <td className="px-4 py-2 text-right font-semibold text-emerald-700">
                    USD {inv.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <HeaderRow title="Vendor invoices (Supplier costs)" emoji="💸" />
        <TableContainer>
          <table className="min-w-full text-xs">
            <TableHead columns={["Date", "Supplier", "Description", "Amount"]} />
            <tbody>
              {data.vendorInvoices.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-2 text-[10px]">
                    {new Date(row.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    <button
                      className="hover:underline"
                      onClick={() =>
                        router(`/admin/accounts/supplier-ledger/${row.supplierId}`)
                      }
                    >
                      {row.supplierName}
                    </button>
                  </td>
                  <td className="px-4 py-2">{row.description}</td>
                  <td className="px-4 py-2 text-right font-semibold text-amber-700">
                    USD {row.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <HeaderRow title="Other expenses" emoji="📌" />
        <TableContainer>
          <table className="min-w-full text-xs">
            <TableHead columns={["Date", "Category", "Description", "Amount"]} />
            <tbody>
              {data.expenses.map((exp) => (
                <tr
                  key={exp.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-2 text-[10px]">
                    {new Date(exp.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">{exp.category}</td>
                  <td className="px-4 py-2">{exp.description}</td>
                  <td className="px-4 py-2 text-right font-semibold text-amber-700">
                    USD {exp.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      </section>

      <div className="flex justify-between mt-4 mb-8">
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts/booking-pnl")}
        >
          ← Back to list
        </button>

        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => router(`/operations/bookings/${data.bookingId}`)}
          >
            Open booking
          </button>
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/admin/accounts/new")}
          >
            + Record transaction
          </button>
        </div>
      </div>
    </div>
  );
}

function PnlStat({
  label,
  value,
  currency,
  tone,
}: {
  label: string;
  value: number;
  currency: string;
  tone: "positive" | "warning" | "negative" | "neutral";
}) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-600"
      : tone === "warning"
      ? "text-amber-600"
      : tone === "negative"
      ? "text-red-600"
      : "text-slate-700";

  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={classNames("text-[13px] font-semibold", toneClass)}>
        {currency} {value.toLocaleString()}
      </p>
    </div>
  );
}

function HeaderRow({ title, emoji }: { title: string; emoji: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 text-xs">
      <span className="flex items-center gap-1 font-medium">
        {emoji} {title}
      </span>
      <span className="text-muted-foreground text-[10px]">
        {new Date().toLocaleDateString()}
      </span>
    </div>
  );
}

function TableHead({ columns }: { columns: string[] }) {
  return (
    <thead className="bg-slate-50 text-slate-500">
      <tr>
        {columns.map((col) => (
          <th key={col} className="px-4 py-2 text-left font-medium">
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function TableContainer({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}

export default AccountsBookingPnlDetailPage;
