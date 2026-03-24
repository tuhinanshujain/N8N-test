"use client";

import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, CheckSquare, FileInput, MessageCircle, Search, Upload } from "lucide-react";
import clsx from "clsx";
import OperationsLayout from "../components/OperationsLayout";
import { Badge, Button, Card } from "../components/OpsPrimitives";
import { useOperationsDashboard } from "../operations.queries";

const ProgressBar = ({ value, tone }: { value: number; tone: "ok" | "warn" | "alert" }) => {
  const color = tone === "alert" ? "#EF4444" : tone === "warn" ? "#F97316" : "#22C55E";
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div
        className="h-2 rounded-full"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: color }}
      />
    </div>
  );
};

export default function OperationsDashboard() {
  const { data: dashboardStats } = useOperationsDashboard();
  const stats =
    dashboardStats ||
    ({
      totalActive: 0,
      urgentDepartures: 0,
      pendingVouchers: 0,
      unassignedFiles: 0,
      todaysDepartures: [],
      teamLoad: []
    } as const);
  const actionButtons = [
    { label: "Process New Handover", icon: FileInput, href: "/admin/operations/tasks" },
    { label: "Upload Bulk Vouchers", icon: Upload, href: "/admin/operations/finance" },
    { label: "Approve Supplier Bills", icon: CheckSquare, href: "/admin/operations/finance" },
    { label: "Search Booking", icon: Search, href: "/admin/operations/bookings" },
  ];

  return (
    <OperationsLayout>
      <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm hover:shadow-md sm:hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col h-full p-3 sm:p-4 lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <div className="text-sm sm:text-base font-bold text-slate-900">Departing Today</div>
              <p className="text-xs sm:text-sm">Clients flying out within the next 24h</p>
            </div>
            <Badge className="bg-green-50 text-green-700 border border-green-100">
              <BadgeCheck className="h-4 w-4" />
              Live
            </Badge>
          </div>
          <div className="relative px-5 py-4">
            <div className="absolute left-7 top-6 bottom-6 w-px bg-slate-200" />
            <div className="space-y-4">
              {stats.todaysDepartures.map((item, idx) => (
              <div key={item.name} className="relative pl-10">
                <div className="absolute left-5 top-2 h-3 w-3 rounded-full border-2 border-white bg-green-500 shadow-sm" />
                  <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">{item.flightTime}</div>
                      <div className="text-sm sm:text-base font-bold text-slate-900">{item.destination}</div>
                      <div className="text-xs text-slate-600">{item.name}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-100">{item.status}</Badge>
                      <Button variant="ghost" className="text-xs">
                        <MessageCircle className="h-4 w-4" />
                        Send Best Wishes
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm hover:shadow-md sm:hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col h-full p-3 sm:p-4 lg:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <div className="text-sm sm:text-base font-bold text-slate-900">Quick Actions</div>
            <p className="text-xs sm:text-sm">Shortcuts for the Ops desk</p>
          </div>
          <div className="grid grid-cols-1 gap-3 px-5 py-4">
            {actionButtons.map((action) => (
              <Link
                key={action.label}
                to={action.href}
                className="group rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-orange-200 hover:bg-orange-50/70"
              >
                <div className="flex h-full flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-orange-500 shadow-inner">
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div className="text-sm sm:text-base font-bold text-slate-900">{action.label}</div>
                  <div className="text-xs sm:text-sm">Tap to open</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-900">Team Bandwidth</div>
            <p className="text-xs sm:text-sm">Active tasks per Ops agent</p>
          </div>
          <Badge className="bg-blue-50 text-blue-700 border border-blue-100">Live Monitor</Badge>
        </div>

        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm hover:shadow-md sm:hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col h-full p-3 sm:p-4">
          <div className="divide-y divide-slate-100">
            {stats.teamLoad.map((member) => {
              const tone = member.tasksCount > 15 ? "alert" : member.tasksCount > 12 ? "warn" : "ok";
              const capacityPct = Math.min(100, Math.round((member.tasksCount / 20) * 100));
              return (
                <div key={member.name} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm sm:text-base font-bold text-slate-700">
                      {member.avatar}
                    </div>
                    <div>
                      <div className="text-sm sm:text-base font-bold text-slate-900">{member.name}</div>
                      <div className="text-xs sm:text-sm">Active tasks: {member.tasksCount}</div>
                    </div>
                  </div>
                  <div className="w-full sm:w-64">
                    <ProgressBar value={capacityPct} tone={tone} />
                  </div>
                  <Badge
                    className={clsx(
                      "border",
                      tone === "alert"
                        ? "bg-red-50 text-red-700 border-red-100"
                        : tone === "warn"
                        ? "bg-orange-50 text-orange-700 border-orange-100"
                        : "bg-emerald-50 text-emerald-700 border-emerald-100"
                    )}
                  >
                    {tone === "alert" ? "Overloaded" : tone === "warn" ? "Near Capacity" : "Healthy"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      </div>
    </OperationsLayout>
  );
}
