"use client";

// Intended use: inside /operations-new/bookings/[id] Trip Command Center

import React, { useMemo, useState } from "react";
import {
  CarFront,
  Clipboard,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  User,
  X,
} from "lucide-react";
import clsx from "clsx";

type ServiceType = "Transfer" | "Activity";
type ServiceStatus = "Pending" | "Assigned" | "Sent";

type DriverDetails = {
  name: string;
  phone: string;
  vehicle: string;
};

type GroundService = {
  id: string;
  date: string;
  time: string;
  type: ServiceType;
  title: string;
  status: ServiceStatus;
  driver: DriverDetails | null;
};

const MOCK_GROUND_SERVICES: GroundService[] = [
  {
    id: "s1",
    date: "2025-12-12",
    time: "10:00 AM",
    type: "Transfer",
    title: "Airport Pickup (DXB to Atlantis)",
    status: "Pending",
    driver: null,
  },
  {
    id: "s2",
    date: "2025-12-13",
    time: "09:00 AM",
    type: "Activity",
    title: "Half Day City Tour",
    status: "Sent",
    driver: { name: "Raj", phone: "+91 99887 66554", vehicle: "Toyota Innova - MH04 AB 1021" },
  },
];

const statusBadge = (status: ServiceStatus) => {
  if (status === "Pending") return "bg-slate-100 text-slate-700 border-slate-200";
  if (status === "Assigned") return "bg-blue-50 text-blue-700 border-blue-200";
  return "bg-green-100 text-green-700 border-green-200";
};

const typeStrip = (type: ServiceType) =>
  type === "Transfer" ? "bg-blue-500" : "bg-purple-500";

const filterTabs = ["All Pending", "Today", "Tomorrow", "Completed"] as const;
type FilterTab = (typeof filterTabs)[number];

const formatDateLabel = (dateStr: string, time: string) => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" };
  return `${date.toLocaleDateString("en-US", options)} • ${time}`;
};

const sanitizePhone = (input: string) => {
  const digits = input.replace(/[^\d+]/g, "");
  return digits;
};

export default function DriverDispatchBoard({
  bookingId,
  clientPhone,
}: {
  bookingId: string;
  clientPhone: string;
}) {
  const [services, setServices] = useState<GroundService[]>(MOCK_GROUND_SERVICES);
  const [tab, setTab] = useState<FilterTab>("All Pending");
  const [drafts, setDrafts] = useState<Record<string, DriverDetails>>({});
  const [preview, setPreview] = useState<{ open: boolean; service: GroundService | null }>({
    open: false,
    service: null,
  });

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const todayStr = fmt(today);
  const tomorrowStr = fmt(tomorrow);

  const filtered = useMemo(() => {
    return services.filter((svc) => {
      if (tab === "All Pending") return svc.status !== "Sent";
      if (tab === "Today") return svc.date === todayStr;
      if (tab === "Tomorrow") return svc.date === tomorrowStr;
      return svc.status === "Sent";
    });
  }, [services, tab, todayStr, tomorrowStr]);

  const todayCount = services.filter((s) => s.date === todayStr && s.status !== "Sent").length;

  const handleSave = (serviceId: string) => {
    const draft = drafts[serviceId];
    if (!draft || !draft.name || !draft.vehicle || !draft.phone) return;
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId ? { ...svc, driver: draft, status: "Assigned" } : svc
      )
    );
  };

  const handleSend = (service: GroundService) => {
    if (!service.driver) return;
    setServices((prev) =>
      prev.map((svc) => (svc.id === service.id ? { ...svc, status: "Sent" } : svc))
    );
    setPreview({ open: false, service: null });
    console.log("Send WhatsApp to guest", buildMessage(service));
  };

  const buildMessage = (svc: GroundService) => {
    return (
      `🚗 Driver Update for ${svc.title}\n` +
      `Hello guest, your driver for today is ${svc.driver?.name}.\n` +
      `Vehicle: ${svc.driver?.vehicle}\n` +
      `Contact: ${svc.driver?.phone}\n` +
      `Please be ready at ${svc.time}. Have a safe trip! - Team Travnet`
    );
  };

  const setDraftField = (serviceId: string, field: keyof DriverDetails, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [serviceId]: {
        ...(prev[serviceId] || { name: "", phone: "", vehicle: "" }),
        [field]: field === "phone" ? sanitizePhone(value) : value,
      },
    }));
  };

  return (
    <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4 space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-lg font-semibold text-slate-900">Ground Dispatch & Logistics</div>
          <div className="text-sm text-slate-600">
            Booking {bookingId} • Client: {clientPhone}
          </div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1">
          {filterTabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                "relative rounded-full px-3 py-1.5 text-sm font-semibold",
                tab === t ? "bg-[#FF6A1A] text-white" : "text-slate-700 hover:bg-slate-100"
              )}
            >
              {t}
              {t === "Today" && todayCount > 0 && (
                <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {filtered.map((svc) => {
          const draft = drafts[svc.id] || { name: "", phone: "", vehicle: "" };
          const canSend = Boolean(svc.driver || (draft.name && draft.phone && draft.vehicle));
          return (
            <div
              key={svc.id}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 flex flex-col gap-3"
            >
              <div className="flex items-start gap-3">
                <div className={clsx("h-full w-1 rounded-full", typeStrip(svc.type))} />
                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {formatDateLabel(svc.date, svc.time)}
                      </div>
                      <div className="text-xs text-slate-600">{svc.title}</div>
                    </div>
                    <Badge className={statusBadge(svc.status)}>{svc.status}</Badge>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {svc.type}
                  </div>
                </div>
              </div>

              {svc.status === "Pending" || svc.status === "Assigned" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <InputField
                    icon={<User className="h-4 w-4 text-slate-400" />}
                    placeholder="Driver Name"
                    value={svc.driver?.name ?? draft.name}
                    onChange={(v) => setDraftField(svc.id, "name", v)}
                  />
                  <InputField
                    icon={<CarFront className="h-4 w-4 text-slate-400" />}
                    placeholder="Vehicle No."
                    value={svc.driver?.vehicle ?? draft.vehicle}
                    onChange={(v) => setDraftField(svc.id, "vehicle", v)}
                  />
                  <InputField
                    icon={<Phone className="h-4 w-4 text-slate-400" />}
                    placeholder="Driver Mobile"
                    value={svc.driver?.phone ?? draft.phone}
                    onChange={(v) => setDraftField(svc.id, "phone", v)}
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold">{svc.driver?.name}</span>
                    <span>{svc.driver?.vehicle}</span>
                    <span>{svc.driver?.phone}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-500">Send updates via WhatsApp/SMS to guest</div>
                <div className="flex items-center gap-2">
                  {svc.status === "Pending" || svc.status === "Assigned" ? (
                    <button
                      onClick={() => handleSave(svc.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <Send className="h-4 w-4" />
                      Save Assignment
                    </button>
                  ) : null}
                  <button
                    disabled={!canSend}
                    onClick={() => setPreview({ open: true, service: { ...svc, driver: svc.driver ?? draft } })}
                    className={clsx(
                      "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                      canSend
                        ? "bg-green-600 text-white hover:bg-green-700"
                        : "bg-slate-200 text-slate-500 cursor-not-allowed"
                    )}
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send WhatsApp to Guest
                  </button>
                  <button
                    onClick={() => console.log("Copy details", svc)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Clipboard className="h-4 w-4" />
                    Copy Details
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {preview.open && preview.service && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setPreview({ open: false, service: null })}
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Message Preview</div>
                <div className="text-base font-semibold text-slate-900">{preview.service.title}</div>
              </div>
              <button
                onClick={() => setPreview({ open: false, service: null })}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 whitespace-pre-line">
              {buildMessage(preview.service)}
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => handleSend(preview.service!)}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" />
                Confirm Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const InputField = ({
  icon,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) => (
  <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-slate-200">
    {icon}
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none"
    />
  </div>
);

