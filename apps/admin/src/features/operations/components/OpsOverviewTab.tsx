import React, { useEffect, useMemo, useState } from "react";
import { OperationsBooking, OpsService, OpsServiceType } from "../../mockOperationsData";

const ProgressBar: React.FC<{ value: number; barClassName?: string }> = ({ value, barClassName }) => (
  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
    <div className={`h-full ${barClassName || "bg-primary-500"}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
);

const formatOpsStatus = (status: string) => status.replace("_", " ");

type OpsOverviewTabProps = {
  booking: OperationsBooking;
  services: OpsService[];
  onNavigateTab?: (tab: "overview" | "services" | "vouchers" | "costs" | "suppliers" | "notes") => void;
  onJumpToService?: (serviceId: string) => void;
};

const categoryLabels: { id: OpsServiceType; label: string }[] = [
  { id: "flight", label: "Flights" },
  { id: "hotel", label: "Hotels" },
  { id: "activity", label: "Sightseeing & activities" },
  { id: "transfer", label: "Transfers" },
  { id: "meal", label: "Meals" },
  { id: "other", label: "Other" }
];

export const OpsOverviewTab: React.FC<OpsOverviewTabProps> = ({ booking, services, onNavigateTab, onJumpToService }) => {
  const serviceList: OpsService[] = services || [];

  const categoryProgress = categoryLabels.map((cat) => {
    const catServices = serviceList.filter((s) => s.type === cat.id);
    const total = catServices.length;
    const booked = catServices.filter((s) => s.serviceStatus === "booked").length;
    const inProgress = catServices.filter((s) => s.serviceStatus === "in_progress").length;
    return {
      ...cat,
      total,
      booked,
      inProgress,
      notStarted: catServices.filter((s) => s.serviceStatus === "not_started").length
    };
  });

  const totalBooked = serviceList.filter((s) => s.serviceStatus === "booked").length;
  const totalInProgress = serviceList.filter((s) => s.serviceStatus === "in_progress").length;
  const totalNotStarted = serviceList.filter((s) => s.serviceStatus === "not_started").length;

  const now = new Date();
  const upcomingDeadlines = serviceList
    .filter((s) => s.serviceStatus !== "booked")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5)
    .map((s) => {
      const date = new Date(s.date);
      const daysDiff = Math.round((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      let dateLabel = "";
      if (daysDiff < 0) dateLabel = `Was ${Math.abs(daysDiff)} days ago`;
      else if (daysDiff === 0) dateLabel = "Today";
      else if (daysDiff === 1) dateLabel = "Tomorrow";
      else dateLabel = `In ${daysDiff} days`;
      return {
        id: s.id,
        serviceId: s.id,
        label: s.title,
        type: s.type,
        dateLabel,
        categoryLabel: categoryLabels.find((c) => c.id === s.type)?.label || "Task",
        isOverdue: daysDiff < 0
      };
    });

  const flights = categoryProgress.find((c) => c.id === "flight");
  const hotels = categoryProgress.find((c) => c.id === "hotel");

  const baseChecklist = [
    {
      id: "chk-flights",
      label: "All flights booked & ticketed",
      done: (flights?.total || 0) > 0 && flights?.total === flights?.booked
    },
    {
      id: "chk-hotels",
      label: "All hotels confirmed and vouchers uploaded",
      done: (hotels?.total || 0) > 0 && hotels?.total === hotels?.booked && booking.missingVouchers === 0
    },
    {
      id: "chk-payments",
      label: "All vendor advances & balances cleared",
      done: booking.overduePayments === 0
    },
    {
      id: "chk-client",
      label: "All vouchers shared with client",
      done: false
    }
  ];

  const [checklistState, setChecklistState] = useState(baseChecklist);

  useEffect(() => {
    setChecklistState(baseChecklist);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking.id]);

  const toggleChecklist = (id: string) => {
    setChecklistState((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const totalServicesText = useMemo(
    () => `${booking.bookedServices}/${booking.totalServices} services booked for this trip.`,
    [booking.bookedServices, booking.totalServices]
  );

  const riskStats = {
    missingVouchers: booking.missingVouchers,
    overdueVendorPayments: booking.overduePayments,
    opsStatusLabel: formatOpsStatus(booking.opsStatus),
    opsStatusDescription: `${totalBooked} booked · ${totalInProgress} in progress · ${totalNotStarted} not started`
  };

  const categoryCards = categoryProgress.map((cat) => ({
    id: cat.id,
    label: cat.label,
    emoji:
      cat.id === "flight"
        ? "✈️"
        : cat.id === "hotel"
        ? "🏨"
        : cat.id === "activity"
        ? "🎡"
        : cat.id === "transfer"
        ? "🚐"
        : cat.id === "meal"
        ? "🍽️"
        : "🧾",
    barColor:
      cat.id === "flight"
        ? "bg-orange-500"
        : cat.id === "hotel"
        ? "bg-amber-500"
        : cat.id === "activity"
        ? "bg-sky-500"
        : cat.id === "transfer"
        ? "bg-violet-500"
        : cat.id === "meal"
        ? "bg-rose-500"
        : "bg-slate-400",
    booked: cat.booked,
    total: cat.total,
    onClick: () => onNavigateTab?.("services")
  }));

  const riskCards = [
    {
      id: "missingVouchers",
      emoji: "🎫",
      title: `${riskStats.missingVouchers} vouchers missing`,
      description: "Make sure all flights, hotels and activities have vouchers before travel.",
      toneClass:
        riskStats.missingVouchers > 0
          ? "border-amber-300 bg-amber-50/80 text-amber-800"
          : "border-emerald-200 bg-emerald-50/80 text-emerald-800",
      onClick: () => onNavigateTab?.("vouchers")
    },
    {
      id: "overdueVendorPayments",
      emoji: "💰",
      title: `${riskStats.overdueVendorPayments} overdue vendor payments`,
      description: "Clear pending payments to avoid supplier issues.",
      toneClass:
        riskStats.overdueVendorPayments > 0
          ? "border-red-300 bg-red-50/80 text-red-800"
          : "border-emerald-200 bg-emerald-50/80 text-emerald-800",
      onClick: () => onNavigateTab?.("costs")
    },
    {
      id: "opsStatus",
      emoji: "📊",
      title: `Ops status: ${riskStats.opsStatusLabel}`,
      description: riskStats.opsStatusDescription,
      toneClass: "border-slate-200 bg-slate-50/80 text-slate-800",
      onClick: () => onNavigateTab?.("overview")
    }
  ];

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Progress breakdown</h2>
        <p className="text-[11px] text-gray-500">{totalServicesText}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {categoryCards.map((card) => {
          const pct = card.total > 0 ? (card.booked / card.total) * 100 : 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
              className="group text-left rounded-xl border border-slate-200 bg-white px-3 py-2 hover:border-orange-300 hover:bg-orange-50/40 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1">
                  <span className="text-sm">{card.emoji}</span>
                  <span className="text-[11px] font-medium">{card.label}</span>
                </div>
                <span className="text-[10px] text-gray-500">
                  {card.booked}/{card.total} booked
                </span>
              </div>
              <ProgressBar value={pct} barClassName={card.barColor} />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section className="rounded-2xl border border-slate-200 bg-white px-3 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-sm">⏰</span>
              <h3 className="text-xs font-semibold">Upcoming deadlines</h3>
            </div>
            <span className="text-[10px] text-gray-500">Based on travel dates and vendor terms.</span>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-[11px] text-gray-500">No upcoming deadlines for this trip.</p>
          ) : (
            <ul className="space-y-1.5">
              {upcomingDeadlines.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToService?.(item.serviceId)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 text-left text-xs hover:bg-slate-50 hover:border-slate-200"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-[10px] text-gray-500">{item.dateLabel}</span>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="rounded-full bg-slate-100 px-2 py-[1px] text-[10px] text-slate-700">
                        {item.categoryLabel}
                      </span>
                      {item.isOverdue && (
                        <span className="text-[10px] text-red-600 flex items-center gap-1">⚠️ Overdue</span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white px-3 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-sm">⚠️</span>
              <h3 className="text-xs font-semibold">Risks & alerts</h3>
            </div>
            <p className="text-[10px] text-gray-500">Quick shortcuts to fix issues for this booking.</p>
          </div>

          <div className="space-y-1.5">
            {riskCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className={`w-full flex flex-col items-start gap-0.5 rounded-lg border px-2 py-1.5 text-left text-[11px] hover:shadow-sm transition-shadow ${card.toneClass}`}
              >
                <div className="flex items-center gap-1">
                  <span>{card.emoji}</span>
                  <span className="font-medium">{card.title}</span>
                </div>
                <p className="text-[10px] opacity-90">{card.description}</p>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="text-sm">✅</span>
            <h3 className="text-xs font-semibold">Ops checklist</h3>
          </div>
          <p className="text-[11px] text-gray-500">Internal tasks visible only to the operations team.</p>
        </div>
        <ul className="space-y-1">
          {checklistState.map((item) => (
            <li key={item.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50">
              <button
                type="button"
                onClick={() => toggleChecklist(item.id)}
                className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] ${
                  item.done ? "bg-orange-500 border-orange-500 text-white" : "border-slate-300"
                }`}
              >
                {item.done ? "\u2713" : ""}
              </button>
              <span className={`text-xs ${item.done ? "line-through text-gray-400" : "text-gray-800"}`}>
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default OpsOverviewTab;
