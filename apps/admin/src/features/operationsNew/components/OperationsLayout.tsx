"use client";

import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Globe2, Siren, Ticket, UserPlus } from "lucide-react";
import clsx from "clsx";
import { Breadcrumb } from "../../Breadcrumb";
import { Card } from "./OpsPrimitives";
import { useOperationsDashboard } from "../operations.queries";

const tabs = [
  { label: "Dashboard", href: "/admin/operations" },
  { label: "Booking Queue", href: "/admin/operations/bookings" },
  { label: "Task Board", href: "/admin/operations/tasks" },
  { label: "Vendor Reconciliation", href: "/admin/operations/finance/tagging" },
  { label: "Reports", href: "/admin/operations/reports" },
];

function OperationsLayout({
  children,
  topContent,
}: {
  children: React.ReactNode;
  topContent?: React.ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: dashboardStats } = useOperationsDashboard();
  const stats =
    dashboardStats ||
    ({
      totalActive: 0,
      urgentDepartures: 0,
      pendingVouchers: 0,
      unassignedFiles: 0,
    } as const);
  const statCards = [
    {
      key: "total",
      label: "Total Active Trips",
      value: stats.totalActive,
      // description: "Live across all Ops owners",
      icon: Globe2,
      iconWrapClass: "bg-orange-50 text-primary-600 border border-orange-100",
    },
    {
      key: "urgent",
      label: "Urgent (48h)",
      value: stats.urgentDepartures,
      // description: "Departures needing immediate attention",
      icon: Siren,
      iconWrapClass: "bg-red-50 text-red-600 border border-red-100",
      onClick: () => navigate("/admin/operations/bookings?filter=urgent"),
    },
    {
      key: "voucher",
      label: "Pending Vouchers",
      value: stats.pendingVouchers,
      // description: "Awaiting upload to client files",
      icon: Ticket,
      iconWrapClass: "bg-amber-50 text-amber-600 border border-amber-100",
      onClick: () => navigate("/admin/operations/bookings?filter=missing-vouchers"),
    },
    {
      key: "unassigned",
      label: "Unassigned Files",
      value: stats.unassignedFiles,
      // description: "Waiting for an Ops owner",
      icon: UserPlus,
      iconWrapClass: "bg-blue-50 text-blue-600 border border-blue-100",
    },
  ];
  const defaultTopContent = (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        const isInteractive = typeof stat.onClick === "function";
        return (
          <div
            key={stat.key}
            role={isInteractive ? "button" : undefined}
            tabIndex={isInteractive ? 0 : undefined}
            onClick={stat.onClick}
            onKeyDown={
              isInteractive
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      stat.onClick?.();
                    }
                  }
                : undefined
            }
            className={clsx(isInteractive && "cursor-pointer")}
          >
            <Card className="h-full bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow" hoverable={isInteractive}>
              <div className="p-4 flex items-start gap-3">
                <span className={clsx("p-3 rounded-xl shadow-sm mt-0.5", stat.iconWrapClass)}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                  {/* <p className="text-sm text-gray-600 mt-1">{stat.description}</p> */}
                </div>
              </div>
            </Card>
          </div>
        );
      })}
    </section>
  );
  const navTabs = React.useMemo(
    () =>
      tabs.map((tab) => {
        const active =
          pathname === tab.href ||
          (tab.href !== "/admin/operations" && pathname.startsWith(tab.href));

        return (
          <Link
            key={tab.href}
            to={tab.href}
            className={clsx(
              `
            inline-flex flex-1 items-center justify-center rounded-full
            px-3 py-1.5
            sm:px-4 sm:py-2
            text-xs sm:text-sm
            font-semibold
            whitespace-nowrap
            transition-colors
            `,
              active
                ? "bg-orange-500 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {tab.label}
          </Link>
        );
      }),
    [pathname]
  );

  return (
    <div className="h-full overflow-y-auto bg-[#F7F7F7] sm:p-2 lg:p-4 space-y-2 lg:space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-4 py-4 sm:px-5 sm:py-5 space-y-4">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1">
              <Breadcrumb />
            </div>
          </div>
        </header>
        <div>{topContent ?? defaultTopContent}</div>
        <nav className="overflow-x-auto">
          <div
            className="
              flex w-full items-center
              gap-1 sm:gap-2
              rounded-full border border-slate-200
              bg-white/80
              p-0.5 sm:p-1
              shadow-sm
            "
          >
            {navTabs}
          </div>
        </nav>
      </div>

      <div>{children}</div>
    </div>
  );
}

export default React.memo(OperationsLayout);
