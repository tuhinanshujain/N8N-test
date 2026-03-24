import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "./Icons";

type ServiceType = "hotel" | "flight" | "activity" | "transfer" | "meal" | "other";

interface PublicServiceItem {
  type: ServiceType;
  title: string;
  description?: string;
  time?: string;
  location?: string;
}

interface PublicDayPlan {
  index: number;
  title: string;
  date?: string;
  summary?: string;
  services: PublicServiceItem[];
}

interface PublicItineraryView {
  id: string;
  shareId: string;
  packageTitle: string;
  destinationSummary: string;
  durationLabel: string;
  travelDates?: string;
  paxSummary: string;
  status: "draft" | "sent" | "approved" | "revised";
  days: PublicDayPlan[];
  cost?: {
    totalForAllPax: number;
    currency: string;
    perPax?: number;
    perAdult?: number;
    perChild?: number;
    notes?: string;
  };
  inclusions?: string[];
  exclusions?: string[];
  terms?: string[];
  notes?: string[];
  agency: {
    name: string;
    logoUrl?: string;
    phone?: string;
    email?: string;
    website?: string;
    whatsappNumber?: string;
  };
  client?: {
    name?: string;
  };
}

const serviceIcon = (type: ServiceType) => {
  switch (type) {
    case "flight":
      return <Icons.Plane className="w-4 h-4 text-primary-500" />;
    case "hotel":
      return <Icons.Hotel className="w-4 h-4 text-primary-500" />;
    case "activity":
      return <Icons.Activity className="w-4 h-4 text-primary-500" />;
    case "transfer":
      return <Icons.Transfer className="w-4 h-4 text-primary-500" />;
    case "meal":
      return <Icons.More className="w-4 h-4 text-primary-500" />;
    default:
      return <Icons.More className="w-4 h-4 text-primary-500" />;
  }
};

const currency = (value: number, code = "USD") =>
  new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(value);

const getPublicItineraryMock = (shareId: string): PublicItineraryView => ({
  id: "ITY-2025-001",
  shareId,
  packageTitle: "Bali 5D4N Highlights",
  destinationSummary: "Bali, Indonesia",
  durationLabel: "5 Days / 4 Nights",
  travelDates: "15–19 Mar 2025",
  paxSummary: "2 Adults, 1 Child",
  status: "sent",
  days: [
    {
      index: 1,
      title: "Arrival & Beach Time",
      date: "2025-03-15",
      summary: "Arrive, check-in, relax by the beach, and welcome dinner",
      services: [
        {
          type: "transfer",
          title: "Private SUV Airport Pickup",
          description: "Ngurah Rai Airport → Seminyak hotel",
          time: "10:30 AM",
          location: "Denpasar"
        },
        {
          type: "hotel",
          title: "Check-in: Seminyak Beachfront Resort",
          description: "Deluxe Room with breakfast",
          time: "02:00 PM",
          location: "Seminyak"
        },
        {
          type: "meal",
          title: "Sunset Dinner at Jimbaran Bay",
          description: "Seafood platter by the beach",
          time: "07:00 PM",
          location: "Jimbaran"
        }
      ]
    },
    {
      index: 2,
      title: "Ubud Culture & Rice Terraces",
      date: "2025-03-16",
      services: [
        {
          type: "activity",
          title: "Tegenungan Waterfall & Coffee Plantation",
          description: "Guided stops with tastings",
          time: "09:00 AM",
          location: "Ubud"
        },
        {
          type: "activity",
          title: "Tegallalang Rice Terrace Walk",
          description: "Scenic stroll and swing",
          time: "12:30 PM",
          location: "Tegallalang"
        },
        {
          type: "meal",
          title: "Lunch with Jungle View",
          description: "Local Balinese cuisine",
          time: "01:30 PM",
          location: "Ubud"
        }
      ]
    },
    {
      index: 3,
      title: "Nusa Penida Day Trip",
      date: "2025-03-17",
      services: [
        {
          type: "activity",
          title: "Snorkeling at Crystal Bay",
          description: "Gear, boat, instructor included",
          time: "08:30 AM",
          location: "Nusa Penida"
        },
        {
          type: "activity",
          title: "Kelingking & Broken Beach Visit",
          description: "Private car on the island",
          time: "12:00 PM",
          location: "Nusa Penida"
        }
      ]
    }
  ],
  cost: {
    totalForAllPax: 1250,
    currency: "USD",
    perPax: 416,
    perAdult: 450,
    perChild: 350,
    notes: "Prices include taxes and standard service charges."
  },
  inclusions: ["Hotel stay with breakfast", "All private transfers", "Island tour with snorkeling", "English-speaking guide"],
  exclusions: ["International flights", "Personal expenses", "Optional travel insurance"],
  terms: ["50% advance to confirm", "Balance due 7 days before travel", "Free date change up to 5 days before arrival"],
  notes: ["Please share passport copies for ferry tickets", "Let us know dietary preferences"],
  agency: {
    name: "Travnet Journeys",
    logoUrl: "https://dummyimage.com/120x40/ff6a1a/ffffff&text=Travnet",
    phone: "+1 555-010-2025",
    email: "support@travnet.io",
    website: "https://travnet.io",
    whatsappNumber: "+15550102025"
  },
  client: {
    name: "Sarah Johnson"
  }
});

const SectionCard: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = "" }) => (
  <section className={`bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sm:p-6 ${className}`}>
    <h2 className="text-lg font-semibold text-slate-900 mb-3">{title}</h2>
    {children}
  </section>
);

const PublicItineraryShare: React.FC = () => {
  const { shareId = "" } = useParams<{ shareId: string }>();
  const [changeOpen, setChangeOpen] = useState(false);
  const [changeText, setChangeText] = useState("");

  const data = useMemo(() => getPublicItineraryMock(shareId || "demo"), [shareId]);

  const handleApprove = () => {
    console.log("approve clicked", data.shareId);
  };

  const handleRequestChanges = () => {
    console.log("request changes", changeText);
    setChangeOpen(false);
    setChangeText("");
  };

  const whatsappLink = data.agency.whatsappNumber
    ? `https://wa.me/${data.agency.whatsappNumber.replace(/\D/g, "")}?text=Hi%20I%20am%20reviewing%20my%20itinerary%20(${data.packageTitle})`
    : "#";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b bg-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            {data.agency.logoUrl && <img src={data.agency.logoUrl} alt={data.agency.name} className="h-10 object-contain" />}
            <div>
              <p className="text-sm font-semibold text-slate-900">{data.agency.name}</p>
              <p className="text-xs text-slate-500">Powered by Travnet</p>
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="text-base font-semibold">{data.packageTitle}</p>
            <p className="text-sm text-slate-600">{data.destinationSummary}</p>
            <p className="text-xs text-slate-500">
              {data.durationLabel}
              {data.travelDates ? ` • ${data.travelDates}` : ""}
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-4 space-y-5 pb-24">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Review your trip plan</p>
            <p className="text-xs text-slate-600">Approve as-is or request quick edits from your agent.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button onClick={handleApprove} className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold shadow-sm hover:bg-primary-600">
              Approve itinerary
            </button>
            <button
              onClick={() => setChangeOpen(true)}
              className="px-4 py-2 rounded-lg border border-primary-200 text-primary-700 text-sm font-semibold bg-white hover:bg-primary-50"
            >
              Request changes
            </button>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              WhatsApp agent
            </a>
          </div>
        </div>

        <SectionCard title="Trip Overview">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-slate-500">Package</p>
              <p className="font-semibold">{data.packageTitle}</p>
            </div>
            <div>
              <p className="text-slate-500">Destination</p>
              <p className="font-semibold">{data.destinationSummary}</p>
            </div>
            <div>
              <p className="text-slate-500">Duration</p>
              <p className="font-semibold">{data.durationLabel}</p>
            </div>
            <div>
              <p className="text-slate-500">Travelers</p>
              <p className="font-semibold">{data.paxSummary}</p>
            </div>
            {data.travelDates && (
              <div>
                <p className="text-slate-500">Travel Dates</p>
                <p className="font-semibold">{data.travelDates}</p>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard title="Day-wise Itinerary">
          <div className="space-y-4">
            {data.days.map((day) => (
              <div key={day.index} className="border border-slate-200 rounded-xl p-4 shadow-xs bg-white">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Day {day.index} – {day.title}</p>
                    {day.date && <p className="text-xs text-slate-500">{day.date}</p>}
                    {day.summary && <p className="text-xs text-slate-600 mt-1">{day.summary}</p>}
                  </div>
                </div>
                <ul className="space-y-2">
                  {day.services.map((srv, idx) => (
                    <li key={`${srv.title}-${idx}`} className="flex items-start gap-3 text-sm">
                      <div className="mt-1">{serviceIcon(srv.type)}</div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {srv.title} {srv.time ? <span className="text-xs text-slate-500">• {srv.time}</span> : null}
                        </p>
                        {srv.location && <p className="text-xs text-slate-600">{srv.location}</p>}
                        {srv.description && <p className="text-xs text-slate-600 mt-0.5">{srv.description}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </SectionCard>

        {data.cost && (
          <SectionCard title="Cost Summary">
            <div className="space-y-2 text-sm">
              <p className="font-semibold">Total for all travelers: {currency(data.cost.totalForAllPax, data.cost.currency)}</p>
              {data.cost.perPax && <p className="text-slate-700">Per person: {currency(data.cost.perPax, data.cost.currency)}</p>}
              {data.cost.perAdult && <p className="text-slate-700">Per adult: {currency(data.cost.perAdult, data.cost.currency)}</p>}
              {data.cost.perChild && <p className="text-slate-700">Per child: {currency(data.cost.perChild, data.cost.currency)}</p>}
              {data.cost.notes && <p className="text-xs text-slate-500">{data.cost.notes}</p>}
            </div>
          </SectionCard>
        )}

        {data.inclusions && data.inclusions.length > 0 && (
          <SectionCard title="Inclusions">
            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
              {data.inclusions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </SectionCard>
        )}

        {data.exclusions && data.exclusions.length > 0 && (
          <SectionCard title="Exclusions">
            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
              {data.exclusions.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </SectionCard>
        )}

        {data.terms && data.terms.length > 0 && (
          <SectionCard title="Terms & Conditions">
            <ol className="list-decimal list-inside text-sm text-slate-700 space-y-1">
              {data.terms.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
          </SectionCard>
        )}

        {data.notes && data.notes.length > 0 && (
          <SectionCard title="Important Notes">
            <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
              {data.notes.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </SectionCard>
        )}

        <SectionCard title="Need help?" className="mb-20">
          <div className="text-sm text-slate-700 space-y-1">
            <p className="font-semibold">Contact your travel expert</p>
            <p>{data.agency.name}</p>
            {data.agency.phone && (
              <p>
                Phone: <a className="text-primary-600" href={`tel:${data.agency.phone}`}>{data.agency.phone}</a>
              </p>
            )}
            {data.agency.email && (
              <p>
                Email: <a className="text-primary-600" href={`mailto:${data.agency.email}`}>{data.agency.email}</a>
              </p>
            )}
            {data.agency.website && (
              <p>
                Website: <a className="text-primary-600" href={data.agency.website} target="_blank" rel="noreferrer">{data.agency.website}</a>
              </p>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Request changes dialog */}
      {changeOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Request changes</h3>
              <button onClick={() => setChangeOpen(false)} className="text-slate-500 hover:text-slate-700">
                <Icons.Close size={16} />
              </button>
            </div>
            <p className="text-sm text-slate-600">Tell us what you would like to adjust.</p>
            <textarea
              value={changeText}
              onChange={(e) => setChangeText(e.target.value)}
              rows={4}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-100"
              placeholder="Example: Please add a kid-friendly activity on Day 2 and move the dinner to Day 3."
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setChangeOpen(false)} className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={handleRequestChanges}
                className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold shadow-sm hover:bg-primary-600"
                disabled={!changeText.trim()}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sticky bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-4 py-3 flex sm:hidden gap-2 z-40">
        <button onClick={handleApprove} className="flex-1 px-3 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold shadow-sm">
          Approve
        </button>
        <button onClick={() => setChangeOpen(true)} className="flex-1 px-3 py-2 rounded-lg border border-primary-200 text-primary-700 text-sm font-semibold bg-white">
          Request
        </button>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          className="px-3 py-2 rounded-lg text-sm font-semibold text-primary-600"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
};

export default PublicItineraryShare;
