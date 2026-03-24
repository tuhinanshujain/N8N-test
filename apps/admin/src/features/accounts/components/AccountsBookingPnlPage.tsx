import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMockBookingPnl, BookingPnlRow } from "../../mockBookingPnl";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

type StatusFilter = "all" | BookingPnlRow["status"];

export function AccountsBookingPnlPage() {
  const router = useNavigate();
  const rows = useMockBookingPnl();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [salesFilter, setSalesFilter] = useState<string>("all");
  const [opsFilter, setOpsFilter] = useState<string>("all");
  const [destinationFilter, setDestinationFilter] = useState<string>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<"all" | "custom">(
    "all"
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !(
          row.clientName.toLowerCase().includes(q) ||
          row.bookingId.toLowerCase().includes(q) ||
          row.destination.toLowerCase().includes(q)
        )
      ) {
        return false;
      }

      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (
        destinationFilter !== "all" &&
        row.destination !== destinationFilter
      )
        return false;
      if (salesFilter !== "all" && row.salesOwner !== salesFilter) return false;
      if (opsFilter !== "all" && row.opsOwner !== opsFilter) return false;

      if (dateRangeFilter === "custom" && fromDate && toDate) {
        const d = new Date(row.startDate);
        const from = new Date(fromDate);
        const to = new Date(toDate);
        if (d < from || d > to) return false;
      }

      return true;
    });
  }, [rows, search, statusFilter, destinationFilter, salesFilter, opsFilter, dateRangeFilter, fromDate, toDate]);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setDestinationFilter("all");
    setSalesFilter("all");
    setOpsFilter("all");
    setDateRangeFilter("all");
    setFromDate("");
    setToDate("");
  };

  const getMargin = (row: BookingPnlRow) => {
    const profit = row.revenue - (row.vendorCost + row.miscExpense);
    return {
      profit,
      margin: row.revenue > 0 ? (profit / row.revenue) * 100 : 0,
    };
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Booking P&amp;L summary
            </h1>
            <p className="text-xs text-muted-foreground">
              View profitability across bookings with revenue, cost and margin
              insights.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              className="h-8 w-[140px] text-xs rounded-lg border border-slate-200 px-2"
              value={dateRangeFilter}
              onChange={(e) =>
                setDateRangeFilter(e.target.value as "all" | "custom")
              }
            >
              <option value="all">All time</option>
              <option value="custom">Custom…</option>
            </select>

            {dateRangeFilter === "custom" && (
              <>
                <input
                  type="date"
                  className="h-8 text-xs rounded-lg border border-slate-200 px-2"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
                <input
                  type="date"
                  className="h-8 text-xs rounded-lg border border-slate-200 px-2"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </>
            )}

            <select
              className="h-8 w-[140px] text-xs rounded-lg border border-slate-200 px-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="all">All statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              className="h-8 w-[140px] text-xs rounded-lg border border-slate-200 px-2"
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
            >
              <option value="all">All destinations</option>
              {[...new Set(rows.map((r) => r.destination))].map((dest) => (
                <option key={dest} value={dest}>
                  {dest}
                </option>
              ))}
            </select>

            <select
              className="h-8 w-[140px] text-xs rounded-lg border border-slate-200 px-2"
              value={salesFilter}
              onChange={(e) => setSalesFilter(e.target.value)}
            >
              <option value="all">All sales owners</option>
              {[...new Set(rows.map((r) => r.salesOwner))].map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>

            <select
              className="h-8 w-[140px] text-xs rounded-lg border border-slate-200 px-2"
              value={opsFilter}
              onChange={(e) => setOpsFilter(e.target.value)}
            >
              <option value="all">All ops owners</option>
              {[...new Set(rows.map((r) => r.opsOwner))].map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <input
            className="h-8 w-[240px] text-xs rounded-lg border border-slate-200 px-3"
            placeholder="Search by client, booking id, destination…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={resetFilters}
            type="button"
          >
            Reset
          </button>

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => router("/admin/accounts/transactions")}
          >
            View transactions
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 py-2 text-[11px] text-muted-foreground">
          <span>
            Showing {filtered.length} of {rows.length} bookings
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Booking</th>
                <th className="px-4 py-2 text-left font-medium">Client</th>
                <th className="px-4 py-2 text-left font-medium">Destination</th>
                <th className="px-4 py-2 text-right font-medium">Revenue</th>
                <th className="px-4 py-2 text-right font-medium">Vendor cost</th>
                <th className="px-4 py-2 text-right font-medium">Expenses</th>
                <th className="px-4 py-2 text-right font-medium">Profit</th>
                <th className="px-4 py-2 text-right font-medium">Margin %</th>
                <th className="px-4 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((row) => {
                const { profit, margin } = getMargin(row);
                return (
                  <tr
                    key={row.bookingId}
                    className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-2">
                      <button
                        className="hover:underline"
                        onClick={() =>
                          router(`/operations/bookings/${row.bookingId}`)
                        }
                      >
                        🧾 {row.bookingId}
                      </button>
                    </td>
                    <td className="px-4 py-2">{row.clientName}</td>
                    <td className="px-4 py-2">{row.destination}</td>
                    <td className="px-4 py-2 text-right">
                      USD {row.revenue.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right text-amber-600">
                      USD {row.vendorCost.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right text-amber-600">
                      USD {row.miscExpense.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right font-semibold">
                      {profit >= 0 ? (
                        <span className="text-emerald-600">
                          USD {profit.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-red-600">
                          USD {profit.toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right font-semibold">
                      {margin.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        className="text-primary text-[11px] hover:underline"
                        onClick={() =>
                          router(`/admin/accounts/booking-pnl/${row.bookingId}`)
                        }
                      >
                        View detail →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AccountsBookingPnlPage;
