"use client";

// Intended use: inside /operations-new/bookings/[id] Trip Command Center

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Plus,
  ShieldAlert,
  X,
} from "lucide-react";
import clsx from "clsx";

type Severity = "Critical" | "High" | "Low";
type Status = "Open" | "Vendor Contacted" | "Resolved";

type Issue = {
  id: string;
  serviceName: string;
  type: string;
  severity: Severity;
  description: string;
  status: Status;
  compensationToClient: number;
  refundFromVendor: number;
};

const MOCK_ISSUES: Issue[] = [
  {
    id: "iss-1",
    serviceName: "Hotel Atlantis",
    type: "Quality",
    severity: "High",
    description: "Client promised King bed, got Twin.",
    status: "Open",
    compensationToClient: 0,
    refundFromVendor: 0,
  },
  {
    id: "iss-2",
    serviceName: "Airport Transfer",
    type: "No Show",
    severity: "Critical",
    description: "Driver did not show up. Client took taxi.",
    status: "Resolved",
    compensationToClient: 2000,
    refundFromVendor: 2000,
  },
];

const severityColor = (sev: Severity) => {
  if (sev === "Critical") return "bg-red-50";
  if (sev === "High") return "bg-orange-50";
  return "bg-slate-50";
};

const severityDot = (sev: Severity) => {
  if (sev === "Critical") return "bg-red-500";
  if (sev === "High") return "bg-orange-500";
  return "bg-blue-500";
};

const statusBadge = (status: Status) => {
  switch (status) {
    case "Open":
      return "bg-red-100 text-red-700 border-red-200";
    case "Vendor Contacted":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Resolved":
      return "bg-green-100 text-green-700 border-green-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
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

export default function IssueTrackerBoard({ bookingId }: { bookingId: string }) {
  const [issues, setIssues] = useState<Issue[]>(MOCK_ISSUES);
  const [openId, setOpenId] = useState<string | null>(issues[0]?.id || null);
  const [showLog, setShowLog] = useState(false);
  const [newIssue, setNewIssue] = useState({
    serviceName: "",
    type: "Service Defect",
    severity: "High" as Severity,
    description: "",
  });

  const kpis = useMemo(() => {
    const openCount = issues.filter((i) => i.status !== "Resolved").length;
    const compensation = issues.reduce((s, i) => s + i.compensationToClient, 0);
    const recovery = issues.reduce((s, i) => s + i.refundFromVendor, 0);
    return { openCount, compensation, recovery };
  }, [issues]);

  const toggleAccordion = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  const updateIssueMoney = (id: string, field: "compensationToClient" | "refundFromVendor", value: number) => {
    setIssues((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const markResolved = (id: string) => {
    setIssues((prev) => prev.map((i) => (i.id === id ? { ...i, status: "Resolved" } : i)));
  };

  const addIssue = () => {
    if (!newIssue.serviceName || !newIssue.description) return;
    const id = `iss-${issues.length + 1}`;
    setIssues((prev) => [
      {
        id,
        serviceName: newIssue.serviceName,
        type: newIssue.type,
        severity: newIssue.severity,
        description: newIssue.description,
        status: "Open",
        compensationToClient: 0,
        refundFromVendor: 0,
      },
      ...prev,
    ]);
    setShowLog(false);
    setNewIssue({ serviceName: "", type: "Service Defect", severity: "High", description: "" });
    setOpenId(id);
  };

  const serviceOptions = ["Hotel Atlantis", "Airport Transfer", "City Tour", "Safari", "Flight DEL-DXB"];

  return (
    <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-lg font-semibold text-slate-900">Issues & Quality Control</div>
          <div className="text-sm text-slate-600">Booking {bookingId} • Track disputes and financial impact</div>
        </div>
        <button
          onClick={() => setShowLog(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
        >
          <Plus className="h-4 w-4" />
          Log New Issue
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <KpiCard
          label="Open Issues"
          value={kpis.openCount}
          tone={kpis.openCount > 0 ? "red" : "green"}
          sub="Unresolved or pending vendor"
        />
        <KpiCard
          label="Financial Impact"
          value={`₹ ${kpis.compensation.toLocaleString()}`}
          tone="orange"
          sub="Compensation to client"
        />
        <KpiCard
          label="Recovery"
          value={`₹ ${kpis.recovery.toLocaleString()}`}
          tone="green"
          sub="Refunds from vendors"
        />
      </div>

      {/* Issue list */}
      <div className="space-y-3">
        {issues.map((issue) => {
          const isOpen = openId === issue.id;
          const net = issue.refundFromVendor - issue.compensationToClient;
          const severityBg = severityColor(issue.severity);
          const recoveryPending = issue.compensationToClient > 0 && issue.refundFromVendor === 0;
          return (
            <div
              key={issue.id}
              className={clsx(
                "rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all",
                isOpen && "shadow-md"
              )}
            >
              <button
                onClick={() => toggleAccordion(issue.id)}
                className={clsx(
                  "w-full px-4 py-3 flex items-center gap-3 text-left",
                  issue.severity === "Critical" && "bg-red-50",
                  issue.severity === "High" && "bg-orange-50"
                )}
              >
                <span className={clsx("h-3 w-3 rounded-full", severityDot(issue.severity))} />
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-900">{issue.serviceName}</div>
                  <div className="text-[11px] text-slate-500">{issue.severity} Severity</div>
                </div>
                <Badge className="bg-blue-50 text-blue-700 border-blue-200">{issue.type}</Badge>
                <Badge className={statusBadge(issue.status)}>{issue.status}</Badge>
                {isOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
              </button>

              {isOpen && (
                <div className="px-4 py-3 space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                    {issue.description}
                  </div>
                  <div className="space-y-1 text-xs text-slate-600">
                    <div>12 Dec 10:00 AM - Logged by Ankit</div>
                    <div>12 Dec 10:15 AM - Email sent to Hotel Manager</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                      Email Supplier Template
                    </button>
                    {issue.status !== "Resolved" && (
                      <button
                        onClick={() => markResolved(issue.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-100"
                      >
                        <BadgeCheck className="h-4 w-4" />
                        Mark Resolved
                      </button>
                    )}
                    {recoveryPending && (
                      <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                        ⚠️ Recovery Pending
                      </Badge>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 space-y-2">
                    <div className="text-sm font-semibold text-slate-900">Dispute Settlement & Refunds</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field label="Refund given to Guest?">
                        <input
                          type="number"
                          value={issue.compensationToClient}
                          onChange={(e) => updateIssueMoney(issue.id, "compensationToClient", Number(e.target.value))}
                          className="h-10 w-full rounded-lg border border-red-200 bg-white px-3 text-sm font-mono text-red-700 focus:outline-none focus:ring-2 focus:ring-red-200"
                        />
                      </Field>
                      <Field label="Refund received from Vendor?">
                        <input
                          type="number"
                          value={issue.refundFromVendor}
                          onChange={(e) => updateIssueMoney(issue.id, "refundFromVendor", Number(e.target.value))}
                          className="h-10 w-full rounded-lg border border-green-200 bg-white px-3 text-sm font-mono text-green-700 focus:outline-none focus:ring-2 focus:ring-green-200"
                        />
                      </Field>
                    </div>
                    <div className="text-sm font-semibold text-slate-800">
                      {net < 0 ? (
                        <span className="text-red-600">Net Loss: ₹ {Math.abs(net).toLocaleString()}</span>
                      ) : (
                        <span className="text-green-700">Fully Recovered (₹ {net.toLocaleString()})</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowLog(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Log Issue</div>
                <div className="text-base font-semibold text-slate-900">Create new ticket</div>
              </div>
              <button
                onClick={() => setShowLog(false)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <Field label="Select Service">
                <select
                  value={newIssue.serviceName}
                  onChange={(e) => setNewIssue((prev) => ({ ...prev, serviceName: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  <option value="">Choose service</option>
                  {serviceOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Issue Category">
                <select
                  value={newIssue.type}
                  onChange={(e) => setNewIssue((prev) => ({ ...prev, type: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  <option>Service Defect</option>
                  <option>Driver Behavior</option>
                  <option>Hygiene</option>
                  <option>Wrong Booking</option>
                  <option>No Show</option>
                </select>
              </Field>

              <Field label="Severity">
                <select
                  value={newIssue.severity}
                  onChange={(e) => setNewIssue((prev) => ({ ...prev, severity: e.target.value as Severity }))}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  <option value="Critical">Critical - Trip Stopper</option>
                  <option value="High">High - Major Complaint</option>
                  <option value="Low">Low - Minor Feedback</option>
                </select>
              </Field>

              <Field label="Description">
                <textarea
                  rows={3}
                  value={newIssue.description}
                  onChange={(e) => setNewIssue((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
              </Field>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowLog(false)}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={addIssue}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A1A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#FF6A1A]/90"
              >
                Open Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const KpiCard = ({
  label,
  value,
  sub,
  tone = "slate",
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: "red" | "green" | "orange" | "slate";
}) => {
  const tones: Record<string, string> = {
    red: "bg-red-50 text-red-800",
    green: "bg-green-50 text-green-800",
    orange: "bg-orange-50 text-orange-800",
    slate: "bg-slate-50 text-slate-800",
  };
  return (
    <div className={clsx("rounded-2xl border border-slate-200 shadow-sm p-4", tones[tone])}>
      <div className="text-xs font-semibold uppercase tracking-wide">{label}</div>
      <div className="mt-2 text-xl font-bold">{value}</div>
      {sub && <div className="text-xs text-slate-700">{sub}</div>}
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <div className="text-xs font-semibold text-slate-700">{label}</div>
    {children}
  </div>
);

