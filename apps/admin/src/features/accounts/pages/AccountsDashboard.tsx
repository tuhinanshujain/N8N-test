import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AccountsTabs } from "../components/AccountsTabs";
import { CheckCircle, Calendar, DollarSign, AlertTriangle } from "lucide-react";

const primary = "#FF6A1A";
const slate = "#94a3b8";
const danger = "#ef4444";

const currencyFormatter = (value: number, currency = "USD") =>
  `${currency} ${value.toLocaleString()}`;

type PayableStatus = "paid" | "partial" | "scheduled" | "overdue";

const statusBadge = (status: PayableStatus) => {
  const map: Record<PayableStatus, string> = {
    paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    partial: "bg-blue-50 text-blue-700 border border-blue-200",
    scheduled: "bg-amber-50 text-amber-700 border border-amber-200",
    overdue: "bg-red-50 text-red-700 border border-red-200",
  };
  const labelMap: Record<PayableStatus, string> = {
    paid: "Paid",
    partial: "Partial",
    scheduled: "Scheduled",
    overdue: "Overdue",
  };
  return (
    <span className={`rounded-full px-2 py-[2px] text-[10px] font-medium ${map[status]}`}>
      {labelMap[status]}
    </span>
  );
};

const kpiData = [
  { id: "paid", icon: CheckCircle, title: "Total paid", value: 125000, trend: "+12.2%", tone: "positive" },
  { id: "due", icon: Calendar, title: "Total due", value: 82000, trend: "+5.4%", tone: "neutral" },
  { id: "outstanding", icon: DollarSign, title: "Outstanding", value: 43000, trend: "System-wide", tone: "neutral" },
  { id: "overdue", icon: AlertTriangle, title: "Overdue items", value: 18, trend: "count", tone: "danger" },
];

const barData = [
  { label: "Jan 05", paid: 12500, scheduled: 8200, overdue: 1800 },
  { label: "Jan 06", paid: 14200, scheduled: 7600, overdue: 1600 },
  { label: "Jan 07", paid: 15800, scheduled: 9000, overdue: 1200 },
  { label: "Jan 08", paid: 13100, scheduled: 8800, overdue: 2000 },
  { label: "Jan 09", paid: 14900, scheduled: 9400, overdue: 900 },
  { label: "Jan 10", paid: 13600, scheduled: 8700, overdue: 1500 },
  { label: "Jan 11", paid: 15500, scheduled: 9600, overdue: 1100 },
];

const supplierExposure = [
  { name: "Bali DMC", value: 45000 },
  { name: "Hilton Dubai", value: 32000 },
  { name: "Emirates", value: 28000 },
  { name: "Razorpay Wallet", value: 18000 },
  { name: "Local Tours SG", value: 14000 },
];

const paymentModes = [
  { id: "bank", label: "Bank", emoji: "🏦", paid: 82000, scheduled: 34000 },
  { id: "upi", label: "UPI", emoji: "📱", paid: 21000, scheduled: 12000 },
  { id: "card", label: "Card", emoji: "💳", paid: 18000, scheduled: 9000 },
  { id: "cash", label: "Cash", emoji: "💵", paid: 9000, scheduled: 4000 },
];
const quickActions = [
  { label: "Client ledger", emoji: "👤", href: "/admin/accounts/client-ledger", helper: "Receivables by client" },
  { label: "Supplier ledger", emoji: "🏦", href: "/admin/accounts/supplier-ledger", helper: "Payables by supplier" },
  { label: "Booking P&L", emoji: "📊", href: "/admin/accounts/booking-pnl", helper: "Profit per booking" },
  { label: "Invoices", emoji: "🧾", href: "/admin/accounts/invoices", helper: "Client invoices & receivables" },
  { label: "Record transaction", emoji: "➕", href: "/admin/accounts/new", helper: "Add receipt or payment" },
  { label: "Cash & bank", emoji: "💼", href: "/admin/accounts/cash-bank", helper: "Account balances" },
  { label: "Settings", emoji: "⚙️", href: "/admin/accounts/settings", helper: "Accounts config" },
];

const payablesTable = [
  {
    bookingId: "BK-2025-010",
    supplierId: "sup-001",
    supplierName: "Bali DMC",
    dueDate: "2025-01-12",
    status: "overdue" as PayableStatus,
    amountDue: 7200,
    amountPaid: 2500,
  },
  {
    bookingId: "BK-2025-011",
    supplierId: "sup-002",
    supplierName: "Hilton Dubai",
    dueDate: "2025-01-15",
    status: "scheduled" as PayableStatus,
    amountDue: 5400,
    amountPaid: 0,
  },
  {
    bookingId: "BK-2025-012",
    supplierId: "sup-003",
    supplierName: "Emirates Airlines",
    dueDate: "2025-01-13",
    status: "partial" as PayableStatus,
    amountDue: 9800,
    amountPaid: 5000,
  },
  {
    bookingId: "BK-2025-013",
    supplierId: "sup-004",
    supplierName: "Local Tours SG",
    dueDate: "2025-01-18",
    status: "paid" as PayableStatus,
    amountDue: 3600,
    amountPaid: 3600,
  },
];

const filters = ["All", "Scheduled", "Overdue", "Paid"];

const cn = (...classes: Array<string | boolean | null | undefined>) => classes.filter(Boolean).join(" ");

const getColorForTone = (tone: string) => {
  switch (tone) {
    case "positive":
      return "green";
    case "danger":
      return "red";
    case "neutral":
      return "orange";
    default:
      return "blue";
  }
};

export default function AccountsDashboard() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState("Last 7 days");
  const [currency, setCurrency] = useState("USD");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filteredRows = useMemo(() => {
    return payablesTable.filter((row) => {
      if (statusFilter !== "All" && row.status !== statusFilter.toLowerCase()) return false;
      if (search && !row.supplierName.toLowerCase().includes(search.toLowerCase()) && !row.bookingId.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [statusFilter, search]);

  return (
    <div className="space-y-4">
      {/* Top filter bar */}
      <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Accounts &amp; Finance</h1>
          <p className="text-xs text-muted-foreground">
            Real-time view of payables, outstanding balances, and supplier exposure.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-xs">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2"
          >
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Quarter to date</option>
            <option>Year to date</option>
            <option>Custom</option>
          </select>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2"
          >
            <option>USD</option>
            <option>INR</option>
            <option>AED</option>
            <option>EUR</option>
          </select>
          <button
            type="button"
            className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-800"
            onClick={() => navigate("/admin/accounts/transactions")}
          >
            View all transactions
          </button>
          <button
            type="button"
            className="h-8 rounded-lg px-3 text-[11px] font-semibold text-white"
            style={{ backgroundColor: primary }}
            onClick={() => navigate("/admin/accounts/new")}
          >
            + Record transaction
          </button>
        </div>
      </div>

      {/* Main stacked bar chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-800">Payables timeline</p>
            <p className="text-[10px] text-muted-foreground">
              Paid vs scheduled vs overdue across the selected period.
            </p>
          </div>
          <Legend
            payload={[
              { value: "Paid", type: "square", color: primary, id: "paid" },
              { value: "Scheduled", type: "square", color: slate, id: "scheduled" },
              { value: "Overdue", type: "square", color: danger, id: "overdue" },
            ]}
            wrapperStyle={{ fontSize: "10px" }}
            content={({ payload }) => (
              <div className="flex items-center gap-3 text-[10px] text-slate-600">
                {payload?.map((item) => (
                  <div key={item.id} className="flex items-center gap-1">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: item.color }} />
                    <span>{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          />
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barCategoryGap={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 11 }}
                formatter={(value: number) => currencyFormatter(value as number, currency)}
              />
              <Bar dataKey="paid" stackId="a" fill={primary} radius={[6, 6, 0, 0]} name="Paid" />
              <Bar dataKey="scheduled" stackId="a" fill={slate} radius={[6, 6, 0, 0]} name="Scheduled" />
              <Bar dataKey="overdue" stackId="a" fill={danger} radius={[6, 6, 0, 0]} name="Overdue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary visuals */}
      <div className="grid gap-4 lg:grid-cols-3 items-stretch">
        {/* Supplier exposure pie */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col h-full">
          <p className="text-[11px] font-medium text-slate-800">Supplier exposure</p>
          <p className="text-[10px] text-muted-foreground mb-2">Top vendors by amount due.</p>
          <div className="flex items-center gap-6">
            <div className="h-48 w-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={supplierExposure}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {supplierExposure.map((entry, index) => {
                      const palette = ["#FF6A1A", "#f59e0b", "#6366f1", "#22c55e", "#0ea5e9"];
                      return <Cell key={entry.name} fill={palette[index % palette.length]} />;
                    })}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => currencyFormatter(v, currency)}
                    contentStyle={{ borderRadius: 12, borderColor: "#e2e8f0", fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 text-[11px]">
              {supplierExposure.map((row, index) => {
                const palette = ["#FF6A1A", "#f59e0b", "#6366f1", "#22c55e", "#0ea5e9"];
                const pct = Math.round((row.value / supplierExposure.reduce((s, r) => s + r.value, 0)) * 100);
                return (
                  <div key={row.name} className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
                    <span className="font-medium text-slate-800">{row.name}</span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Payment modes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col h-full">
          <p className="text-[11px] font-medium text-slate-800">Payment mode split</p>
          <p className="text-[10px] text-muted-foreground mb-2">Paid vs scheduled by mode.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paymentModes.map((mode) => (
              <div
                key={mode.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-[11px] shadow-inner"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{mode.emoji}</span>
                    <p className="font-semibold text-slate-800">{mode.label}</p>
                  </div>
                </div>
                <p className="mt-1 text-muted-foreground">Paid: {currencyFormatter(mode.paid, currency)}</p>
                <p className="text-muted-foreground">Scheduled: {currencyFormatter(mode.scheduled, currency)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col h-full">
          <p className="text-[11px] font-medium text-slate-800 mb-2">Quick actions</p>
          <div className="grid grid-cols-3 gap-2 text-[11px] flex-1">
            {quickActions.map((action) => (
              <button
                key={action.href}
                type="button"
                onClick={() => navigate(action.href)}
                className="flex flex-col items-start gap-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 hover:bg-white transition"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{action.emoji}</span>
                  <span className="font-semibold text-slate-800">{action.label}</span>
                </div>
                <span className="text-[10px] text-muted-foreground">{action.helper}</span>
              </button>
            ))}
          </div>
        </div>
        </div>

      {/* Payables table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
          <p className="text-[11px] font-medium text-slate-800">Payables detail</p>
          <div className="ml-auto flex gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={cn(
                  "rounded-full px-3 py-[6px] text-[10px] border",
                  statusFilter === f ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search supplier or booking..."
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] w-48"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Booking</th>
                <th className="px-3 py-2 text-left font-medium">Supplier</th>
                <th className="px-3 py-2 text-left font-medium">Due date</th>
                <th className="px-3 py-2 text-left font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Amount due</th>
                <th className="px-3 py-2 text-right font-medium">Paid</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.bookingId} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2 font-semibold text-slate-800">{row.bookingId}</td>
                  <td className="px-3 py-2 text-slate-800">{row.supplierName}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.dueDate}</td>
                  <td className="px-3 py-2">{statusBadge(row.status)}</td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-800">
                    {currencyFormatter(row.amountDue, currency)}
                  </td>
                  <td className="px-3 py-2 text-right text-muted-foreground">
                    {currencyFormatter(row.amountPaid, currency)}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-2 text-[11px]">
                      <button
                        className="text-[11px] text-[--primary,#FF6A1A] hover:underline"
                        onClick={() => navigate(`/operations/${row.bookingId}`)}
                      >
                        Open booking
                      </button>
                      <button
                        className="text-[11px] text-slate-700 hover:underline"
                        onClick={() => navigate(`/admin/accounts/supplier-ledger/${row.supplierId}`)}
                      >
                        Supplier ledger
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-4 text-center text-[11px] text-muted-foreground">
                    No payables match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
     
    </div>
  );
}
