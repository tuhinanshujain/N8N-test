"use client";

// Intended use: inside /operations-new/bookings/[id] as a slide-over for profitability

import React, { useMemo } from "react";
import { BadgeCheck, BarChart2, Circle, Download, LineChart, X } from "lucide-react";
import clsx from "clsx";

type ProfitItem = {
  id: string;
  name: string;
  type: "Hotel" | "Flight" | "Activity" | "Transfer";
  selling: number;
  net: number;
  status: "Booked" | "Pending";
};

const MOCK_PROFIT_DATA = {
  summary: { totalSellingPrice: 150000, totalNetCost: 115000, otherExpenses: 2000 },
  items: [
    { id: "s1", name: "Hotel Atlantis", type: "Hotel", selling: 60000, net: 45000, status: "Booked" },
    { id: "s2", name: "Flight (DEL-DXB)", type: "Flight", selling: 40000, net: 38000, status: "Booked" },
    { id: "s3", name: "Desert Safari", type: "Activity", selling: 5000, net: 0, status: "Pending" },
    { id: "s4", name: "Airport Transfers", type: "Transfer", selling: 8000, net: 6000, status: "Booked" },
  ] as ProfitItem[],
};

const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
      className
    )}
  >
    {children}
  </span>
);

const currency = (n: number) => `₹ ${Math.abs(n).toLocaleString()}`;

export default function TripProfitabilityDrawer({
  isOpen,
  onClose,
  bookingId,
}: {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
}) {
  const data = MOCK_PROFIT_DATA;

  const computed = useMemo(() => {
    const items = data.items.map((item) => {
      const net = item.net > 0 ? item.net : Math.round(item.selling * 0.8); // estimate for pending
      const profit = item.selling - net;
      return { ...item, net, profit };
    });
    const totalSelling = items.reduce((s, i) => s + i.selling, 0);
    const totalNet = items.reduce((s, i) => s + i.net, 0) + data.summary.otherExpenses;
    const totalProfit = totalSelling - totalNet;
    const margin = totalSelling > 0 ? Math.round((totalProfit / totalSelling) * 100) : 0;
    return { items, totalSelling, totalNet, totalProfit, margin };
  }, [data]);

  const healthBadge = (() => {
    if (computed.margin < 0) return { color: "bg-red-100 text-red-700 border-red-200", text: "Loss Making" };
    if (computed.margin < 10) return { color: "bg-orange-100 text-orange-800 border-orange-200", text: "Low Margin" };
    if (computed.margin >= 15) return { color: "bg-green-100 text-green-700 border-green-200", text: "Healthy Profit" };
    return { color: "bg-blue-50 text-blue-700 border-blue-200", text: "Monitor" };
  })();

  if (!isOpen) return null;

  const profitText = computed.totalProfit >= 0 ? currency(computed.totalProfit) : `(${currency(computed.totalProfit)})`;
  const profitTone = computed.totalProfit >= 0 ? "text-green-700" : "text-red-600";

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-5xl h-full overflow-y-auto bg-white shadow-2xl">
        <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 py-4 space-y-4">
          <header className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Trip Profitability Analysis</div>
              <div className="text-lg font-semibold text-slate-900">Financial Snapshot for {bookingId}</div>
              <div className="text-xs text-slate-500">Live gross profit and margin.</div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={healthBadge.color}>{healthBadge.text}</Badge>
              <button
                onClick={onClose}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <KpiCard
              title="Total Revenue (Invoiced)"
              value={currency(computed.totalSelling)}
              sub="Client collections"
              tone="blue"
            />
            <KpiCard
              title="Total Cost (Net + Est)"
              value={currency(computed.totalNet)}
              sub="Vendors + other expenses"
              tone="slate"
            />
            <KpiCard
              title="Live Profit"
              value={profitText}
              sub={`${computed.margin}% Margin`}
              tone={computed.totalProfit >= 0 ? "green" : "red"}
            />
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Service Breakdown</div>
              <Badge className="bg-slate-100 text-slate-700 border-slate-200">Gross Profit = Selling - Net</Badge>
            </div>
            <div className="divide-y divide-slate-200">
              <div className="grid grid-cols-[1fr_120px_120px_120px_90px] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <div>Service / Item</div>
                <div className="text-right">Selling</div>
                <div className="text-right">Net Cost</div>
                <div className="text-right">Profit</div>
                <div className="text-right">Status</div>
              </div>
              {computed.items.map((item) => {
                const profit = item.profit;
                const profitDisplay = profit >= 0 ? currency(profit) : `(${currency(profit)})`;
                const profitClass = profit >= 0 ? "text-green-700" : "text-red-600";
                const statusDot =
                  item.status === "Booked"
                    ? "bg-green-500"
                    : "bg-slate-400";
                const netDisplay =
                  item.status === "Pending" && item.net === Math.round(item.selling * 0.8)
                    ? `~${currency(item.net)}`
                    : currency(item.net);
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-[1fr_120px_120px_120px_90px] items-center px-4 py-2 text-sm hover:bg-slate-50 transition-colors"
                  >
                    <div className="space-y-0.5">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">{item.type}</div>
                    </div>
                    <div className="text-right font-mono text-slate-900">{currency(item.selling)}</div>
                    <div className="text-right font-mono text-slate-800 italic={item.status==='Pending'}">{netDisplay}</div>
                    <div className={clsx("text-right font-mono font-semibold", profitClass)}>{profitDisplay}</div>
                    <div className="flex justify-end items-center gap-1 text-[11px] font-semibold text-slate-700">
                      <span className={clsx("h-2 w-2 rounded-full", statusDot)} />
                      {item.status}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Margin Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Cost vs Profit Split</div>
              <Badge className="bg-slate-100 text-slate-700 border-slate-200">Net + Taxes + Profit</Badge>
            </div>
            <div className="h-5 w-full overflow-hidden rounded-full bg-slate-100 flex">
              <div
                className="h-full bg-slate-400"
                style={{ width: `${Math.min(100, Math.max(0, Math.round((computed.totalNet / computed.totalSelling) * 100)))}%` }}
              />
              <div className="h-full bg-blue-400" style={{ width: "5%" }} />
              <div
                className="h-full bg-green-500"
                style={{ width: `${Math.min(100, Math.max(0, 100 - Math.round((computed.totalNet / computed.totalSelling) * 100) - 5))}%` }}
              />
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-400" /> Net Cost
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-blue-400" /> Tax / Fees (5%)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-green-500" /> Profit
              </span>
            </div>
          </div>

          {/* Insight */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 flex items-center justify-between">
            <div className="text-sm text-slate-700">
              {computed.margin < 15
                ? `Try negotiating better rates for pending items (e.g., ${
                    computed.items.find((i) => i.status === "Pending")?.name || "pending services"
                  }) to improve margin.`
                : "Margin looks healthy. Keep monitoring vendor invoices to maintain profit."}
            </div>
            <button className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
              <Download className="h-4 w-4" />
              Download P&L Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const KpiCard = ({
  title,
  value,
  sub,
  tone = "slate",
}: {
  title: string;
  value: string;
  sub: string;
  tone?: "blue" | "green" | "red" | "slate";
}) => {
  const toneClasses: Record<string, string> = {
    blue: "bg-blue-50 text-blue-800",
    green: "bg-green-50 text-green-800",
    red: "bg-red-50 text-red-800",
    slate: "bg-slate-50 text-slate-800",
  };
  return (
    <div className={clsx("rounded-2xl border border-slate-200 shadow-sm p-4", toneClasses[tone])}>
      <div className="text-xs font-semibold uppercase tracking-wide">{title}</div>
      <div className="mt-2 text-xl font-bold">{value}</div>
      <div className="text-xs text-slate-700">{sub}</div>
    </div>
  );
};

