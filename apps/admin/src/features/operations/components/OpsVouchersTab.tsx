import React, { useMemo, useState } from "react";
import { OperationsBooking, OpsService, OpsVoucherStatus } from "../../mockOperationsData";
import { OpsVoucherModal } from "./OpsServicesTab";

interface OpsVouchersTabProps {
  booking: OperationsBooking;
  onManageVoucher?: (service: OpsService) => void;
  onJumpToService?: (serviceId: string) => void;
  onServiceUpdated?: (service: OpsService) => void;
}

type VoucherStatusFilter = "all" | "pending" | "uploaded" | "shared";

const serviceTypeIconMap: Record<
  OpsService["type"],
  { emoji: string; label: string }
> = {
  flight: { emoji: "✈️", label: "Flight" },
  hotel: { emoji: "🏨", label: "Hotel" },
  transfer: { emoji: "🚐", label: "Transfer" },
  activity: { emoji: "🎡", label: "Activity" },
  meal: { emoji: "🍽️", label: "Meal" },
  other: { emoji: "🧾", label: "Other" },
};

function getVoucherStatus(service: OpsService): OpsVoucherStatus {
  return service.voucherStatus || "pending";
}

export const OpsVouchersTab: React.FC<OpsVouchersTabProps> = ({
  booking,
  onManageVoucher,
  onJumpToService,
  onServiceUpdated,
}) => {
  const services: OpsService[] = booking.services || [];

  const [statusFilter, setStatusFilter] = useState<VoucherStatusFilter>("all");
  const [search, setSearch] = useState("");
  const [voucherService, setVoucherService] = useState<OpsService | null>(null);

  const statusCounts = useMemo(
    () =>
      services.reduce(
        (acc, s) => {
          const st = getVoucherStatus(s);
          acc.all += 1;
          if (st === "pending") acc.pending += 1;
          if (st === "uploaded") acc.uploaded += 1;
          if (st === "shared") acc.shared += 1;
          return acc;
        },
        { all: 0, pending: 0, uploaded: 0, shared: 0 }
      ),
    [services]
  );

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((service) => {
      const st = getVoucherStatus(service);
      if (statusFilter !== "all" && st !== statusFilter) return false;

      if (q) {
        const loc = service.location || "";
        const ref = service.voucherRef || service.voucherFileName || "";
        if (
          !service.title.toLowerCase().includes(q) &&
          !loc.toLowerCase().includes(q) &&
          !ref.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [services, statusFilter, search]);

  const totalWithVoucher = services.filter((s) => s.hasVoucher || s.voucherStatus === "uploaded" || s.voucherStatus === "shared").length;
  const totalPending = services.filter((s) => (s.voucherStatus ?? "pending") === "pending").length;
  const totalShared = services.filter((s) => (s.voucherStatus ?? "pending") === "shared").length;

  const openVoucher = (service: OpsService) => {
    if (onManageVoucher) {
      onManageVoucher(service);
      return;
    }
    setVoucherService(service);
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <span className="text-base">🎫</span>
          <div>
            <h2 className="text-xs font-semibold">Vouchers & tickets</h2>
            <p className="text-[11px] text-muted-foreground">
              Track all flight, hotel and activity vouchers for this booking.
            </p>
          </div>
        </div>
        <div className="relative">
          <input
            className="h-8 text-xs border border-slate-200 rounded-lg pl-7 pr-2"
            placeholder="Search by title, location, ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">🔍</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Total services</p>
          <p className="text-sm font-semibold">{services.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Vouchers uploaded</p>
          <p className="text-sm font-semibold">
            {totalWithVoucher}/{services.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2">
          <p className="text-[11px] text-gray-500">Shared with client</p>
          <p className="text-sm font-semibold">
            {totalShared} shared · {totalPending} pending
          </p>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[10px]">
        {[
          { id: "all", label: "All statuses", emoji: "🎫", count: statusCounts.all },
          { id: "pending", label: "Pending", emoji: "⌛", count: statusCounts.pending },
          { id: "uploaded", label: "Uploaded", emoji: "✅", count: statusCounts.uploaded },
          { id: "shared", label: "Shared", emoji: "📤", count: statusCounts.shared },
        ].map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setStatusFilter(opt.id as VoucherStatusFilter)}
            className={`inline-flex items-center gap-1 px-2 py-[3px] rounded-full border ${
              statusFilter === opt.id
                ? "border-slate-900 bg-white text-slate-900"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <span>{opt.emoji}</span>
            <span>{opt.label}</span>
            <span className="ml-1 rounded-full bg-slate-100 px-1.5 py-[1px] text-[9px] text-slate-700">
              {opt.count}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        {filteredServices.length === 0 ? (
          <p className="text-[11px] text-muted-foreground border border-slate-200 rounded-xl px-3 py-2">
            No services match this voucher status filter.
          </p>
        ) : (
          filteredServices.map((service) => {
            const typeInfo = serviceTypeIconMap[service.type] ?? serviceTypeIconMap.other;

            const statusMeta = (() => {
              const st = getVoucherStatus(service);
              if (st === "pending") {
                if (!service.voucherFileName) {
                  return { emoji: "⏳", text: "Pending · No file" };
                }
                return { emoji: "⏳", text: "Pending · File not final" };
              }
              if (st === "uploaded" && !service.voucherSharedAt) {
                return { emoji: "✅", text: "Uploaded · Not shared" };
              }
              if (st === "shared") {
                return { emoji: "📤", text: "Shared with client" };
              }
              return { emoji: "⏳", text: "Pending" };
            })();

            const dateLabel = service.date
              ? new Date(service.date).toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                })
              : "No date";

            return (
              <div
                key={service.id}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 flex items-start gap-3 hover:shadow-sm transition-shadow"
              >
                <div className="mt-1 flex items-center justify-center w-7 h-7 rounded-lg bg-slate-50 text-base">
                  {typeInfo.emoji}
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToService?.(service.id)}
                  className="flex-1 text-left space-y-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-semibold truncate">
                      {service.title}
                    </p>
                    <span className="px-2 py-[1px] rounded-full bg-slate-100 text-[10px] text-slate-700">
                      {typeInfo.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                    <span>📅 {dateLabel}</span>
                    {service.location && <span>· 📍 {service.location}</span>}
                    {service.supplierName && <span>· 🤝 {service.supplierName}</span>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px]">
                    <span className="flex items-center gap-1 text-slate-700">
                      <span>{statusMeta.emoji}</span>
                      <span>{statusMeta.text}</span>
                    </span>
                    {service.voucherFileName && (
                      <span className="text-[10px] text-muted-foreground truncate max-w-[160px]">
                        File: {service.voucherFileName}
                      </span>
                    )}
                  </div>
                </button>

                <div className="flex flex-col items-end gap-1">
                  <button
                    type="button"
                    className="px-3 py-1.5 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
                    onClick={() => openVoucher(service)}
                  >
                    Manage voucher
                  </button>
                  <span className="px-2 py-[1px] rounded-full bg-slate-50 text-[9px] text-slate-600">
                    {statusMeta.text}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {!onManageVoucher && (
        <OpsVoucherModal
          open={!!voucherService}
          onClose={() => setVoucherService(null)}
          service={voucherService}
          booking={booking}
          onServiceUpdated={onServiceUpdated}
        />
      )}
    </div>
  );
};
