import React from "react";
import { AccountsTabs } from "./AccountsTabs";
import { useLocation } from "react-router-dom";
import { Breadcrumb } from "../../Breadcrumb";
import { CheckCircle, Calendar, DollarSign, AlertTriangle } from "lucide-react";
import { StatsGrid } from "@travnet/ui";

const sectionLabelMap: Record<string, string> = {
  "": "Dashboard",
  transactions: "Transactions",
  invoices: "Invoices",
  "supplier-ledger": "Supplier ledger",
  "client-ledger": "Client ledger",
  "booking-pnl": "Booking P&L",
  pnl: "Periodic P&L",
  "cash-bank": "Cash & bank",
  ledgers: "General ledger",
  settings: "Settings",
  reports: "Reports",
};

const currencyFormatter = (value: number, currency = "USD") =>
  `${currency} ${value.toLocaleString()}`;

const kpiData = [
  { id: "paid", icon: CheckCircle, title: "Total paid", value: 125000, trend: "+12.2%", tone: "positive" },
  { id: "due", icon: Calendar, title: "Total due", value: 82000, trend: "+5.4%", tone: "neutral" },
  { id: "outstanding", icon: DollarSign, title: "Outstanding", value: 43000, trend: "System-wide", tone: "neutral" },
  { id: "overdue", icon: AlertTriangle, title: "Overdue items", value: 18, trend: "count", tone: "danger" },
];

const getColorForTone = (tone: string) => {
  switch (tone) {
    case "positive":
      return "bg-green-500";
    case "danger":
      return "bg-red-500";
    case "neutral":
      return "bg-orange-500";
    default:
      return "bg-blue-500";
  }
};

type AccountsPageShellProps = {
  children: React.ReactNode;
};

export const AccountsPageShell: React.FC<AccountsPageShellProps> = ({
  children,
}) => {
  const location = useLocation();
  const parts = location.pathname.split("/").filter(Boolean);
  const accountsIndex = parts.indexOf("accounts");
  const section = accountsIndex >= 0 ? parts[accountsIndex + 1] ?? "" : "";
  const sectionLabel = sectionLabelMap[section] ?? "Accounts";

  return (
    <div className="flex-1 min-h-screen bg-[#F7F7F7] p-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-4 py-4 sm:px-5 sm:py-5 space-y-4 mb-4">
        <Breadcrumb />

        {/* KPI row */}
        <StatsGrid
          className="px-2 sm:px-0 mb-0"
          items={kpiData.map((kpi) => ({
            label: kpi.title,
            value: kpi.id === "overdue" ? kpi.value : currencyFormatter(kpi.value),
            badge: (
              <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap">
                {kpi.trend}
              </span>
            ),
            icon: kpi.icon,
            colorClass: getColorForTone(kpi.tone),
          }))}
        />
      </div>

      <AccountsTabs />

      <div className="mt-4">
        {children}
      </div>
    </div>
  );
};
