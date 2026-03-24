"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Dashboard", href: "/accounts" },
  { label: "Transactions", href: "/accounts/transactions" },
  { label: "Invoices", href: "/accounts/invoices" },
  { label: "Supplier ledger", href: "/accounts/supplier-ledger" },
  { label: "Client ledger", href: "/accounts/client-ledger" },
  { label: "Booking P&L", href: "/accounts/booking-pnl" },
  { label: "Profit per file", href: "/accounts/reports/profit-per-file" },
  { label: "Cash & bank", href: "/accounts/cash-bank" },
  { label: "General ledger", href: "/accounts/ledgers" },
  { label: "Settings", href: "/accounts/settings" },
];

export function AccountsTabs() {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs">
      {tabs.map((tab) => {
        const active =
          pathname === tab.href || pathname?.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "rounded-full px-3 py-1 font-medium transition-colors",
              active
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
