import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PnlGroupBy, useMockPeriodicPnl } from "../../mockPeriodicPnl";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export function AccountsPeriodicPnlPage() {
  const router = useNavigate();
  const data = useMockPeriodicPnl();

  const [dateBasis, setDateBasis] = useState<"booking" | "travel">("booking");
  const [groupBy, setGroupBy] = useState<PnlGroupBy>("destination");
  const [rangePreset, setRangePreset] = useState<"last-3m" | "last-6m" | "ytd" | "custom">("last-6m");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const breakdownList =
    groupBy === "destination"
      ? data.breakdown.byDestination
      : groupBy === "channel"
      ? data.breakdown.byChannel
      : data.breakdown.byProduct;

  const resetFilters = () => {
    setDateBasis("booking");
    setRangePreset("last-6m");
    setFromDate("");
    setToDate("");
    setGroupBy("destination");
  };

  return (
    <div className="space-y-4">
      <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Periodic P&amp;L</h1>
          <p className="text-xs text-muted-foreground">
            Company-wide revenue, cost and profit over time.
          </p>
        </div>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts/booking-pnl")}
        >
          View booking-wise P&amp;L
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-3 text-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-muted-foreground">Basis:</span>
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-[2px]">
              <button
                type="button"
                onClick={() => setDateBasis("booking")}
                className={classNames(
                  "rounded-full px-2 py-1 text-[10px]",
                  dateBasis === "booking"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-muted-foreground"
                )}
              >
                Booking date
              </button>
              <button
                type="button"
                onClick={() => setDateBasis("travel")}
                className={classNames(
                  "rounded-full px-2 py-1 text-[10px]",
                  dateBasis === "travel"
                    ? "bg-white shadow-sm text-slate-900"
                    : "text-muted-foreground"
                )}
              >
                Travel date
              </button>
            </div>
          </div>

          <select
            className="h-8 w-[160px] text-xs rounded-lg border border-slate-200 px-2"
            value={rangePreset}
            onChange={(e) => setRangePreset(e.target.value as typeof rangePreset)}
          >
            <option value="last-3m">Last 3 months</option>
            <option value="last-6m">Last 6 months</option>
            <option value="ytd">Year to date</option>
            <option value="custom">Custom…</option>
          </select>

          {rangePreset === "custom" && (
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

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-[10px] text-muted-foreground">Group by:</span>
            <select
              className="h-8 w-[160px] text-xs rounded-lg border border-slate-200 px-2"
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as PnlGroupBy)}
            >
              <option value="destination">Destination</option>
              <option value="channel">Sales channel</option>
              <option value="product">Product type</option>
            </select>

            <button
              className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
              onClick={resetFilters}
              type="button"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SummaryCard
          emoji="💰"
          label="Total revenue"
          value={`${data.currency} ${data.totalRevenue.toLocaleString()}`}
          sub="Selected period"
          tone="positive"
        />
        <SummaryCard
          emoji="💸"
          label="Total cost"
          value={`${data.currency} ${data.totalCost.toLocaleString()}`}
          sub="Vendors + expenses"
          tone="warning"
        />
        <SummaryCard
          emoji="📈"
          label="Total profit"
          value={`${data.currency} ${data.totalProfit.toLocaleString()}`}
          sub="Revenue - cost"
          tone={data.totalProfit >= 0 ? "positive" : "negative"}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] font-medium">
                Revenue, cost &amp; profit trend
              </p>
              <p className="text-[10px] text-muted-foreground">
                Simple visual trend using mock data.
              </p>
            </div>
          </div>

          <div className="mt-2 space-y-2">
            {data.points.map((p) => {
              const max = Math.max(...data.points.map((x) => x.revenue));
              const revenueWidth = `${(p.revenue / max) * 100}%`;
              const costWidth = `${(p.cost / max) * 100}%`;
              const profitWidth = `${(Math.max(p.profit, 0) / max) * 100}%`;

              return (
                <div key={p.label} className="space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{p.label}</span>
                    <span>
                      {data.currency} {p.profit.toLocaleString()} profit
                    </span>
                  </div>
                  <div className="h-7 rounded-full bg-slate-50 flex items-center gap-[2px] px-1">
                    <div
                      className="h-3 rounded-full bg-emerald-400/80"
                      style={{ width: revenueWidth }}
                      title="Revenue"
                    />
                    <div
                      className="h-3 rounded-full bg-slate-400/80"
                      style={{ width: costWidth }}
                      title="Cost"
                    />
                    {p.profit > 0 && (
                      <div
                        className="h-3 rounded-full bg-amber-400/80"
                        style={{ width: profitWidth }}
                        title="Profit"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex gap-3 text-[10px] text-muted-foreground">
            <LegendDot label="Revenue" className="bg-emerald-400" />
            <LegendDot label="Cost" className="bg-slate-400" />
            <LegendDot label="Profit" className="bg-amber-400" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-medium">
              Breakdown by{" "}
              {groupBy === "destination"
                ? "destination"
                : groupBy === "channel"
                ? "sales channel"
                : "product type"}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            {breakdownList.map((row) => {
              const margin = row.revenue > 0 ? (row.profit / row.revenue) * 100 : 0;
              return (
                <div
                  key={row.key}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-medium text-[11px] flex items-center gap-1">
                      🌍 {row.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Margin {margin.toFixed(1)}%
                    </p>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-[2px]">
                    Revenue: {data.currency} {row.revenue.toLocaleString()} • Cost:{" "}
                    {data.currency} {row.cost.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-emerald-700">
                    Profit: {data.currency} {row.profit.toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="flex justify-between mt-4 mb-8">
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts")}
        >
          ← Back to Accounts
        </button>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts/booking-pnl")}
        >
          View booking-wise P&amp;L
        </button>
      </div>
    </div>
  );
}

function SummaryCard({
  emoji,
  label,
  value,
  sub,
  tone,
}: {
  emoji: string;
  label: string;
  value: string;
  sub: string;
  tone: "positive" | "warning" | "negative";
}) {
  const toneClass =
    tone === "positive"
      ? "border-emerald-100 bg-emerald-50/60"
      : tone === "warning"
      ? "border-amber-100 bg-amber-50/60"
      : "border-red-100 bg-red-50/60";

  return (
    <div className={classNames("rounded-2xl border px-3 py-3", toneClass)}>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-lg">{emoji}</span>
        <span className="text-[11px] font-medium">{label}</span>
      </div>
      <p className="text-xl font-semibold leading-none">{value}</p>
      <p className="mt-1 text-[10px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function LegendDot({ label, className }: { label: string; className: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className={classNames("inline-block h-2 w-2 rounded-full", className)} />
      <span>{label}</span>
    </div>
  );
}

export default AccountsPeriodicPnlPage;
