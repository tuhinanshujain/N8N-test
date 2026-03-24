"use client";

import React, { useMemo, useState } from "react";
import {
  Bed,
  Car,
  CheckCircle2,
  Clock3,
  FilePlus,
  Plane,
  Ticket,
} from "lucide-react";
import clsx from "clsx";
import OfflineBookingDrawer from "../booking/OfflineBookingDrawer";
import RFQComparisonDrawer from "../rfq/RFQComparisonDrawer";

type ServiceType = "Transfer" | "Hotel" | "Flight" | "Activity";
type ServiceStatus = "Pending" | "Quoted" | "Booked" | "Cancelled";

interface ServiceSupplier {
  name: string;
  confNumber: string;
  netCost: number;
  paymentDue?: string;
}

interface ItineraryService {
  id: string;
  day: number;
  date: string;
  type: ServiceType;
  title: string;
  details?: string;
  status: ServiceStatus;
  supplier: ServiceSupplier | null;
  paxNotes?: string;
}

const MOCK_ITINERARY_SERVICES: ItineraryService[] = [
  {
    id: "SVC-101",
    day: 1,
    date: "12 Dec 2025",
    type: "Transfer",
    title: "Private Transfer: Airport to Hotel",
    details: "SUV • Large boot space",
    status: "Pending",
    supplier: null,
    paxNotes: "Client requested large boot space",
  },
  {
    id: "SVC-102",
    day: 1,
    date: "12 Dec 2025",
    type: "Hotel",
    title: "Atlantis The Palm - Ocean Suite",
    details: "2 Nights • Breakfast Included",
    status: "Booked",
    supplier: { name: "Agoda", confNumber: "AG-8821", netCost: 52000, paymentDue: "10 Dec 2025" },
  },
  {
    id: "SVC-103",
    day: 2,
    date: "13 Dec 2025",
    type: "Activity",
    title: "Ubud Day Tour (Private)",
    details: "Guide + Lunch • 8 hrs",
    status: "Quoted",
    supplier: { name: "Local Vendor", confNumber: "LCL-551", netCost: 8200 },
  },
  {
    id: "SVC-104",
    day: 3,
    date: "14 Dec 2025",
    type: "Flight",
    title: "DPS → SIN • SQ-503",
    details: "Economy • 4 Pax",
    status: "Pending",
    supplier: null,
  },
  {
    id: "SVC-105",
    day: 4,
    date: "15 Dec 2025",
    type: "Transfer",
    title: "Hotel ➝ Airport",
    details: "MPV • 2hrs",
    status: "Booked",
    supplier: { name: "Local Vendor", confNumber: "DRV-2190", netCost: 3600, paymentDue: "14 Dec 2025" },
  },
  {
    id: "SVC-106",
    day: 4,
    date: "15 Dec 2025",
    type: "Activity",
    title: "Sunset Dinner Cruise",
    details: "Includes beverages",
    status: "Cancelled",
    supplier: null,
  },
];

const typeIcons: Record<ServiceType, React.ReactNode> = {
  Transfer: <Car className="h-4 w-4" />,
  Hotel: <Bed className="h-4 w-4" />,
  Flight: <Plane className="h-4 w-4" />,
  Activity: <Ticket className="h-4 w-4" />,
};

const statusBadge = (status: ServiceStatus) => {
  switch (status) {
    case "Booked":
      return "bg-green-100 text-green-700 border-green-200";
    case "Quoted":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
};

const borderColor = (status: ServiceStatus) => {
  switch (status) {
    case "Booked":
      return "border-l-4 border-l-green-500";
    case "Quoted":
      return "border-l-4 border-l-blue-400";
    case "Cancelled":
      return "border-l-4 border-l-red-400";
    default:
      return "border-l-4 border-l-slate-300";
  }
};

const supplierOptions = ["Agoda", "HotelDirect", "TBO", "Local Vendor"];

export default function ServiceFulfillmentBoard() {
  const [services, setServices] = useState<ItineraryService[]>(MOCK_ITINERARY_SERVICES);
  const [filter, setFilter] = useState<"all" | "hotel" | "transport">("all");
  const [selectedServiceForBooking, setSelectedServiceForBooking] = useState<ItineraryService | null>(null);
  const [isOfflineOpen, setIsOfflineOpen] = useState(false);
  const [isRfqOpen, setIsRfqOpen] = useState(false);

  const grouped = useMemo(() => {
    const filtered = services.filter((s) => {
      if (filter === "hotel") return s.type === "Hotel";
      if (filter === "transport") return s.type === "Transfer";
      return true;
    });

    return filtered.reduce<Record<string, ItineraryService[]>>((acc, svc) => {
      const key = `Day ${svc.day} • ${svc.date}`;
      acc[key] = acc[key] || [];
      acc[key].push(svc);
      return acc;
    }, {});
  }, [services, filter]);

  const summary = useMemo(() => {
    const total = services.length;
    const booked = services.filter((s) => s.status === "Booked").length;
    const pending = services.filter((s) => s.status === "Pending").length;
    return { total, booked, pending };
  }, [services]);

  const handleBookingSuccess = (serviceId: string, payload?: Partial<ServiceSupplier>) => {
    setServices((prev) =>
      prev.map((svc) =>
        svc.id === serviceId
          ? {
              ...svc,
              status: "Booked",
              supplier: payload
                ? {
                    name: payload.name || svc.supplier?.name || "Vendor",
                    confNumber: payload.confNumber || svc.supplier?.confNumber || "PNR",
                    netCost: payload.netCost ?? svc.supplier?.netCost ?? 0,
                    paymentDue: payload.paymentDue || svc.supplier?.paymentDue,
                  }
                : svc.supplier,
            }
          : svc
      )
    );
    setSelectedServiceForBooking(null);
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-slate-700 font-semibold">
          Total Services: {summary.total} | Booked: {summary.booked} | Pending: {summary.pending}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            <option value="all">All Types</option>
            <option value="hotel">Hotels Only</option>
            <option value="transport">Transport Only</option>
          </select>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
            <FilePlus className="h-4 w-4 text-[#FF6A1A]" />
            Add Ad-hoc Service
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped)
          .sort()
          .map(([dayLabel, items]) => (
            <div key={dayLabel} className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Clock3 className="h-4 w-4 text-slate-500" />
                {dayLabel}
              </div>
              <div className="grid grid-cols-12 gap-3">
                {items.map((svc) => (
                  <div
                    key={svc.id}
                    className={clsx(
                      "col-span-12 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md",
                      "grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_240px] md:items-center",
                      borderColor(svc.status)
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                        {typeIcons[svc.type]}
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-slate-900">{svc.title}</div>
                        {svc.details && <div className="text-xs text-slate-600">{svc.details}</div>}
                        {svc.paxNotes && (
                          <div className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-2 py-1 text-[11px] font-semibold text-orange-800 border border-orange-200">
                            Note: {svc.paxNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 text-sm min-w-[180px] text-center md:text-left md:justify-self-center">
                      <span className={clsx("inline-flex justify-center items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border", statusBadge(svc.status))}>
                        {svc.status === "Pending" && "To Book"}
                        {svc.status === "Booked" && (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Booked
                          </>
                        )}
                        {svc.status === "Quoted" && "Quoted"}
                        {svc.status === "Cancelled" && "Cancelled"}
                      </span>
                      {svc.supplier && (
                        <div className="text-xs text-slate-600">
                          Via: <span className="font-semibold text-slate-900">{svc.supplier.name}</span> •{" "}
                          {svc.supplier.confNumber} • ₹{svc.supplier.netCost.toLocaleString()}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 justify-center md:justify-end">
                      {svc.status === "Pending" ? (
                        <button
                          onClick={() => {
                            setSelectedServiceForBooking(svc);
                            setIsOfflineOpen(true);
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#FF6A1A] px-3 py-2 text-sm font-semibold text-[#FF6A1A] hover:bg-[#FF6A1A]/10"
                        >
                          Mark as Booked
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedServiceForBooking(svc);
                            setIsOfflineOpen(true);
                          }}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit Booking
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setSelectedServiceForBooking(svc);
                          setIsRfqOpen(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Compare Quotes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
      </div>

      <OfflineBookingDrawer
        isOpen={isOfflineOpen && Boolean(selectedServiceForBooking)}
        onClose={() => {
          setIsOfflineOpen(false);
          setSelectedServiceForBooking(null);
        }}
        serviceItem={{
          title: selectedServiceForBooking?.title || "",
          date: selectedServiceForBooking?.date || "",
          paxCount: "N/A",
          type: (selectedServiceForBooking?.type as any) || "Transfer",
        }}
        onSuccess={() => {
          if (selectedServiceForBooking) handleBookingSuccess(selectedServiceForBooking.id);
          setIsOfflineOpen(false);
        }}
      />
      <RFQComparisonDrawer
        isOpen={isRfqOpen && Boolean(selectedServiceForBooking)}
        onClose={() => {
          setIsRfqOpen(false);
          setSelectedServiceForBooking(null);
        }}
        serviceData={
          selectedServiceForBooking
            ? {
                id: selectedServiceForBooking.id,
                title: selectedServiceForBooking.title,
                type: selectedServiceForBooking.type,
                travelDate: selectedServiceForBooking.date,
                sellingPrice: 10000,
              }
            : {
                id: "",
                title: "",
                type: "Hotel",
                travelDate: "",
                sellingPrice: 0,
              }
        }
        onConfirmQuote={() => {
          if (selectedServiceForBooking) handleBookingSuccess(selectedServiceForBooking.id);
          setIsRfqOpen(false);
        }}
      />
    </div>
  );
}
