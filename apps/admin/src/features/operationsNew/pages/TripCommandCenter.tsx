"use client";

import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Download,
  Loader2,
  MessageSquare,
  Send,
  Upload,
  User,
  Users,
} from "lucide-react";
import clsx from "clsx";
import OperationsLayout from "../components/OperationsLayout";
import { Card, Button } from "../components/OpsPrimitives";
import { useOperationsTripDetail } from "../operations.queries";
import type { OpsTripDetail } from "../operations.types";
import ServiceFulfillmentBoard from "../../../components/operations/fulfillment/ServiceFulfillmentBoard";
import GuestDocRepository from "../../../components/operations/docs/GuestDocRepository";
import VoucherMatrix from "../../../components/operations/vouchers/VoucherMatrix";
import DriverDispatchBoard from "../../../components/operations/dispatch/DriverDispatchBoard";
import IssueTrackerBoard from "../../../components/operations/support/IssueTrackerBoard";
import PaymentRequestDrawer from "../../../components/operations/finance/PaymentRequestDrawer";
import TripProfitabilityDrawer from "../../../components/operations/finance/TripProfitabilityDrawer";
import SupplierInvoiceTagging from "../../../components/operations/finance/SupplierInvoiceTagging";
import TravelKitBuilder from "../../../components/operations/dispatch/TravelKitBuilder";

const statusColors = {
  High: "bg-red-100 text-red-700 border-red-200",
  Normal: "bg-blue-50 text-blue-700 border-blue-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
} as const;

const ProgressBar = ({ value, color }: { value: number; color: string }) => (
  <div className="h-2 w-full rounded-full bg-slate-100">
    <div className="h-2 rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
  </div>
);

const Avatar = ({ initials }: { initials: string }) => (
  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
    {initials}
  </div>
);

const Pill = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border",
      className
    )}
  >
    {children}
  </span>
);

const PRIMARY_BTN_CLASS = "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90";

const Tabs = ({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: string; label: string }[];
  active: string;
  onChange: (value: string) => void;
}) => (
  <div className="flex flex-wrap items-center gap-2 rounded-full border border-slate-200 bg-white/80 p-1">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        onClick={() => onChange(tab.value)}
        className={clsx(
          "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
          active === tab.value ? "bg-[#FF6A1A] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
        )}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

const Divider = () => <div className="h-px w-full bg-slate-200" />;

export default function TripCommandCenter() {
  const params = useParams();
  const bookingId = params.id || "";
  const { data: tripDetail } = useOperationsTripDetail(bookingId || "BKG-2025-881");
  const [activeTab, setActiveTab] = useState("fulfillment");
  const [isPaymentDrawerOpen, setIsPaymentDrawerOpen] = useState(false);
  const [isProfitDrawerOpen, setIsProfitDrawerOpen] = useState(false);

  const detail: OpsTripDetail = tripDetail || {
    id: bookingId || "BKG-2025-881",
    clientName: "--",
    paxInfo: "--",
    destination: "--",
    travelDates: "--",
    urgency: "Normal",
    status: { fulfillment: 0, vouchers: 0, finance: "Partial" },
    agents: { sales: "--", ops: "--" },
    pendingActions: [],
    activity: [],
    preferences: []
  };

  const timelineLabel = useMemo(() => {
    return "12 Dec (Fri) ➝ 17 Dec (Wed)";
  }, []);

  const placeholder = (
    <div className="p-10 text-center border-2 border-dashed rounded-xl text-slate-500 text-sm bg-white">
      Module Coming Soon
    </div>
  );

  return (
    <OperationsLayout>
      <div className="w-full space-y-5 pb-6">
        <div className="sticky top-0 z-20 space-y-3 bg-slate-50/50 pb-2 pt-1">
          <div className="flex items-center justify-between">
            <Link
              to="/admin/operations/bookings"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Queue
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setIsPaymentDrawerOpen(true)}>
                <Upload className="h-4 w-4" />
                Make Payment
              </Button>
              <Button variant="outline" onClick={() => setIsProfitDrawerOpen(true)}>
                <MessageSquare className="h-4 w-4" />
                Check Profit
              </Button>
              <Button className={PRIMARY_BTN_CLASS}>
                <Send className="h-4 w-4" />
                Send Ticket to Client
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4" />
                Download Voucher Kit
              </Button>
            </div>
          </div>

          <Card className="p-5">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-5 space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold text-slate-900">{detail.clientName}</h2>
                  <span className="text-sm text-slate-500">• {detail.id || bookingId}</span>
                </div>
                <div className="text-sm text-slate-600">{detail.paxInfo} • {detail.destination}</div>
                <div className="flex items-center gap-2">
                  <Pill className={statusColors[detail.urgency]}>
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    {detail.urgency} Urgency
                  </Pill>
                  <Pill className="bg-blue-50 text-blue-700 border-blue-200">Departing in 3 days</Pill>
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 shadow-inner">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{detail.travelDates || timelineLabel}</div>
                  <div className="text-xs text-slate-600">{detail.destination || "--"}</div>
                </div>
              </div>

              <div className="col-span-12 md:col-span-3 flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Avatar initials={detail.agents.sales.slice(0, 2)} />
                  <div className="text-sm">
                    <div className="font-semibold text-slate-900">Sales: {detail.agents.sales}</div>
                    <div className="text-xs text-slate-500">Owner</div>
                  </div>
                </div>
                <Divider />
                <div className="flex items-center gap-2">
                  <Avatar initials={detail.agents.ops.slice(0, 2)} />
                  <div className="text-sm">
                    <div className="font-semibold text-slate-900">Ops: {detail.agents.ops}</div>
                    <div className="text-xs text-slate-500">Execution</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-12 gap-3">
              <StatBar title="Fulfillment" label="8/10 Services Booked" value={detail.status.fulfillment} color="#2563EB" />
              <StatBar title="Vouchers" label="5/10 Uploaded" value={detail.status.vouchers} color="#F97316" />
              <StatBar title="Payment" label="Vendor Balance: ₹ 45,000" value={65} color="#FACC15" />
            </div>
          </Card>
        </div>

        <div className="space-y-3">
          <Tabs
            tabs={[
              { value: "fulfillment", label: "Itinerary & Fulfillment" },
              { value: "vouchers", label: "Vouchers & Docs" },
              { value: "guests", label: "Guest Details" },
              { value: "finance", label: "Supplier Bills" },
              { value: "ontrip", label: "Ground Dispatch" },
              { value: "issues", label: "Issues & QC" },
            ]}
            active={activeTab}
            onChange={setActiveTab}
          />

          <div className="w-full">
            {activeTab === "fulfillment" && (
              <Card className="p-4">
                <ServiceFulfillmentBoard />
              </Card>
            )}
            {activeTab === "guests" && (
              <Card className="p-4">
                <GuestDocRepository />
              </Card>
            )}
            {activeTab === "vouchers" && (
              <div className="space-y-4">
                <Card className="p-4">
                  <VoucherMatrix />
                </Card>
                <Card className="p-4">
                  <TravelKitBuilder />
                </Card>
              </div>
            )}
            {activeTab === "finance" && (
              <Card className="p-4">
                <SupplierInvoiceTagging />
              </Card>
            )}
            {activeTab === "ontrip" && (
              <Card className="p-4">
                <DriverDispatchBoard bookingId={bookingId} clientPhone="+91 98765 43210" />
              </Card>
            )}
            {activeTab === "issues" && (
              <Card className="p-4">
                <IssueTrackerBoard bookingId={bookingId} />
              </Card>
            )}
          </div>
        </div>
      </div>

      <PaymentRequestDrawer
        isOpen={isPaymentDrawerOpen}
        onClose={() => setIsPaymentDrawerOpen(false)}
        bookingContext={{ id: detail.id || bookingId, clientName: detail.clientName }}
        prefilledSupplier={{ id: "s1", name: detail.agents.ops }}
      />
      <TripProfitabilityDrawer isOpen={isProfitDrawerOpen} onClose={() => setIsProfitDrawerOpen(false)} bookingId={bookingId} />
    </OperationsLayout>
  );
}

const StatBar = ({
  title,
  label,
  value,
  color,
}: {
  title: string;
  label: string;
  value: number;
  color: string;
}) => (
  <div className="col-span-12 md:col-span-4">
    <div className="flex items-center justify-between text-xs text-slate-600">
      <span className="font-semibold text-slate-900">{title}</span>
      <span>{label}</span>
    </div>
    <div className="mt-2">
      <ProgressBar value={value} color={color} />
    </div>
  </div>
);
