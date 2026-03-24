import React from "react";
import { NavLink, useLocation } from "react-router-dom";

const tabs = [
  { label: "Dashboard", href: "/admin/accounts" },
  { label: "Transactions", href: "/admin/accounts/transactions" },
  { label: "Invoices", href: "/admin/accounts/invoices" },
  { label: "Supplier ledger", href: "/admin/accounts/supplier-ledger" },
  { label: "Client ledger", href: "/admin/accounts/client-ledger" },
  { label: "Booking P&L", href: "/admin/accounts/booking-pnl" },
  { label: "Profit per file", href: "/admin/accounts/reports/profit-per-file" },
  { label: "Cash & bank", href: "/admin/accounts/cash-bank" },
  { label: "General ledger", href: "/admin/accounts/ledgers" },
  { label: "Settings", href: "/admin/accounts/settings" },
];

const baseClasses =
  "inline-flex flex-1 items-center justify-center rounded-full px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors";

export const AccountsTabs: React.FC = () => {
  const location = useLocation();

  const isActive = (href: string) => {
    if (href === "/admin/accounts") {
      return location.pathname === "/admin/accounts";
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex w-full items-center gap-1 sm:gap-2 rounded-full border border-slate-200 bg-white/80 p-0.5 pb-1 sm:p-1 sm:pb-1 shadow-sm">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          return (
            <NavLink
              key={tab.href}
              to={tab.href}
              className={`${baseClasses} ${
                active
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </NavLink>
          );
        })}
      </div>
    </div>
  );
};
