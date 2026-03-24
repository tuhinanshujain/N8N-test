import React, { useEffect, useMemo, useState } from "react";
import {
  mockOpsSuppliers,
  mockOpsVendorInvoices,
  mockOpsVendorPayments,
  mockUpdateOpsService,
  mockUpdateOpsVendorInvoice,
  mockUpsertVendorInvoice,
  mockAddVendorPayment,
  mockUpdateOpsServiceVoucher,
  OperationsBooking,
  OpsService,
  OpsServiceStatus,
  OpsServiceType,
  OpsVendorInvoice,
  OpsVendorInvoiceStatus,
  OpsVendorPaymentMethod,
  OpsVoucherStatus
} from "../../mockOperationsData";

const ProgressBar: React.FC<{ value: number }> = ({ value }) => (
  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
    <div className="h-full bg-primary-500" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
);

interface OpsServicesTabProps {
  booking: OperationsBooking;
  onServiceUpdated?: (service: OpsService) => void;
  pendingScrollServiceId?: string | null;
  supplierFilter?: string | null;
  highlightedServiceIds?: string[];
}

export const OpsServicesTab: React.FC<OpsServicesTabProps> = ({
  booking,
  onServiceUpdated,
  pendingScrollServiceId,
  supplierFilter,
  highlightedServiceIds = []
}) => {
  const services: OpsService[] = booking.services || [];
  const [supplierFilterLocal, setSupplierFilterLocal] = useState<string | null>(supplierFilter ?? null);

  useEffect(() => {
    setSupplierFilterLocal(supplierFilter ?? null);
  }, [supplierFilter]);

  const filteredServices = supplierFilterLocal
    ? services.filter((s) => s.supplierId === supplierFilterLocal)
    : services;

  const servicesByDay = filteredServices.reduce((acc, service) => {
    const key = service.dayNumber || 0;
    if (!acc[key]) acc[key] = [];
    acc[key].push(service);
    return acc;
  }, {} as Record<number, OpsService[]>);

  const sortedDayNumbers = useMemo(
    () => Object.keys(servicesByDay).map(Number).sort((a, b) => a - b),
    [servicesByDay]
  );

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [bulkDrawerOpen, setBulkDrawerOpen] = useState(false);
  const [bookingDrawerService, setBookingDrawerService] = useState<OpsService | null>(null);
  const [voucherService, setVoucherService] = useState<OpsService | null>(null);
  const [invoiceService, setInvoiceService] = useState<OpsService | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<OpsVendorInvoice | null>(null);
  const supplierOptions = useMemo(() => {
    const ids = Array.from(new Set(services.map((s) => s.supplierId).filter(Boolean))) as string[];
    return ids
      .map((id) => {
        const meta = mockOpsSuppliers.find((s) => s.id === id);
        return { id, name: meta?.name || services.find((s) => s.supplierId === id)?.supplierName || id };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [services]);

  const toggleServiceSelection = (serviceId: string) => {
    setSelectedServiceIds((prev) => (prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId]));
  };

  const toggleDaySelection = (serviceIdsForDay: string[]) => {
    const allSelected = serviceIdsForDay.every((id) => selectedServiceIds.includes(id));
    setSelectedServiceIds((prev) => {
      if (allSelected) {
        return prev.filter((id) => !serviceIdsForDay.includes(id));
      }
      const set = new Set(prev);
      serviceIdsForDay.forEach((id) => set.add(id));
      return Array.from(set);
    });
  };

  const handleBulkClearSelection = () => setSelectedServiceIds([]);

  const handleBulkMarkBooked = async () => {
    for (const serviceId of selectedServiceIds) {
      const updated = await mockUpdateOpsService(booking.id, serviceId, { serviceStatus: "booked" });
      if (updated && onServiceUpdated) {
        onServiceUpdated(updated);
      }
    }
    setSelectedServiceIds([]);
  };

  const openServiceDrawer = (service: OpsService) => {
    setBookingDrawerService(service);
  };

  const openVoucherModal = (service: OpsService) => {
    setVoucherService(service);
  };

  const openInvoiceDrawer = (service: OpsService) => {
    setInvoiceService(service);
  };

  const invoicesForBooking = useMemo(
    () => mockOpsVendorInvoices.filter((inv) => inv.bookingId === booking.id),
    [booking.id]
  );

  const getPrimaryInvoiceForService = (service: OpsService): OpsVendorInvoice | null => {
    const list = invoicesForBooking.filter((inv) => inv.serviceIds?.includes(service.id));
    if (service.vendorInvoiceId) {
      const match = list.find((inv) => inv.id === service.vendorInvoiceId);
      if (match) return match;
    }
    return list[0] || null;
  };

  const hasSelection = selectedServiceIds.length > 0;
  const selectedCount = selectedServiceIds.length;

  const handleViewServicesFromInvoice = (args: { supplierId: string; serviceIds: string[] }) => {
    if (args.serviceIds?.length) {
      setSupplierFilterLocal(args.supplierId || null);
      setSelectedServiceIds(args.serviceIds);
      const first = args.serviceIds[0];
      requestAnimationFrame(() => {
        const el = document.getElementById(`service-${first}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  };

  useEffect(() => {
    if (pendingScrollServiceId) {
      const el = document.getElementById(`service-${pendingScrollServiceId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [pendingScrollServiceId, services]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Services & bookings</h2>
        <p className="text-[11px] text-gray-500">
          Day-wise list of all services to be booked and tracked by the operations team.
        </p>
      </div>

      {hasSelection && (
        <div className="mb-3 rounded-xl border border-orange-200 bg-orange-50/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm" aria-hidden="true">
              *
            </span>
            <div>
              <p className="text-xs font-semibold">
                Bulk actions for {selectedCount} service{selectedCount !== 1 && "s"}
              </p>
              <p className="text-[11px] text-orange-700">
                Quickly assign the same supplier, status and reference to multiple services.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
              onClick={() => setBulkDrawerOpen(true)}
            >
              Assign supplier & status
            </button>
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={handleBulkMarkBooked}
            >
              Mark as booked
            </button>
            <button
              type="button"
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-slate-600"
              onClick={handleBulkClearSelection}
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-[11px]">
          <label className="text-slate-600">Supplier filter:</label>
          <select
            className="h-8 text-xs border border-slate-200 rounded-lg px-2"
            value={supplierFilterLocal ?? ""}
            onChange={(e) => setSupplierFilterLocal(e.target.value || null)}
          >
            <option value="">All suppliers</option>
            {supplierOptions.map((sup) => (
              <option key={sup.id} value={sup.id}>
                {sup.name}
              </option>
            ))}
          </select>
          {supplierFilterLocal && (
            <button
              type="button"
              className="text-[10px] underline text-slate-600 underline-offset-2"
              onClick={() => setSupplierFilterLocal(null)}
            >
              Clear
            </button>
          )}
        </div>
        {highlightedServiceIds.length > 0 && (
          <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-[2px] rounded-full">
            Highlighting {highlightedServiceIds.length} service{highlightedServiceIds.length !== 1 && "s"}
          </span>
        )}
      </div>

      {sortedDayNumbers.length === 0 ? (
        <p className="text-xs text-gray-500">
          No services found for this booking. Once an itinerary is attached, services will appear here.
        </p>
      ) : (
        <div className="space-y-3">
          {sortedDayNumbers.map((day) => (
            <OpsServicesDaySection
              key={day}
              dayNumber={day}
              services={servicesByDay[day]}
              onOpenService={openServiceDrawer}
              onOpenVoucher={openVoucherModal}
              onOpenInvoice={openInvoiceDrawer}
              onOpenPayment={(invoice) => setPaymentInvoice(invoice)}
              selectedServiceIds={selectedServiceIds}
              toggleDaySelection={() => toggleDaySelection(servicesByDay[day].map((s) => s.id))}
              toggleServiceSelection={toggleServiceSelection}
              getPrimaryInvoiceForService={getPrimaryInvoiceForService}
              highlightedServiceIds={highlightedServiceIds}
            />
          ))}
        </div>
      )}

      <OpsServiceBookingDrawer
        open={!!bookingDrawerService}
        onClose={() => setBookingDrawerService(null)}
        service={bookingDrawerService}
        booking={booking}
        onServiceUpdated={onServiceUpdated}
        onOpenVoucher={openVoucherModal}
        onOpenInvoice={openInvoiceDrawer}
      />

      <OpsVoucherModal
        open={!!voucherService}
        onClose={() => setVoucherService(null)}
        service={voucherService}
        booking={booking}
        onServiceUpdated={onServiceUpdated}
      />

      <OpsVendorInvoiceDrawer
        open={!!invoiceService}
        onClose={() => setInvoiceService(null)}
        service={invoiceService}
        booking={booking}
        onServiceUpdated={onServiceUpdated}
        onOpenPayment={(_, invoiceId) => {
          const inv = invoicesForBooking.find((i) => i.id === invoiceId) || null;
          setPaymentInvoice(inv);
        }}
        onViewServices={handleViewServicesFromInvoice}
      />

      <OpsVendorPaymentDrawer
        open={!!paymentInvoice}
        onClose={() => setPaymentInvoice(null)}
        booking={booking}
        invoice={paymentInvoice}
        onUpdated={async () => {
          if (onServiceUpdated && paymentInvoice) {
            for (const id of paymentInvoice.serviceIds || []) {
              const updated = await mockUpdateOpsService(booking.id, id, {});
              if (updated) onServiceUpdated(updated);
            }
          }
        }}
      />
      <OpsBulkServiceAssignmentDrawer
        booking={booking}
        selectedServiceIds={selectedServiceIds}
        open={bulkDrawerOpen}
        onClose={() => setBulkDrawerOpen(false)}
        onApplied={() => {
          setBulkDrawerOpen(false);
          setSelectedServiceIds([]);
        }}
        onServiceUpdated={onServiceUpdated}
      />
    </div>
  );
};

export default OpsServicesTab;

interface OpsServicesDaySectionProps {
  dayNumber: number;
  services: OpsService[];
  onOpenService: (service: OpsService) => void;
  onOpenVoucher: (service: OpsService) => void;
  onOpenInvoice: (service: OpsService) => void;
  onOpenPayment: (invoice: OpsVendorInvoice) => void;
  selectedServiceIds: string[];
  toggleDaySelection: () => void;
  toggleServiceSelection: (id: string) => void;
  getPrimaryInvoiceForService: (service: OpsService) => OpsVendorInvoice | null;
  highlightedServiceIds?: string[];
}

function OpsServicesDaySection({
  dayNumber,
  services,
  onOpenService,
  onOpenVoucher,
  onOpenInvoice,
  onOpenPayment,
  selectedServiceIds,
  toggleDaySelection,
  toggleServiceSelection,
  getPrimaryInvoiceForService,
  highlightedServiceIds = []
}: OpsServicesDaySectionProps) {
  const first = services[0];
  const date = first?.date ? new Date(first.date) : null;
  const total = services.length;
  const booked = services.filter((s) => s.serviceStatus === "booked").length;

  const progressPct = total === 0 ? 0 : Math.round((booked / total) * 100);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200/70 bg-white rounded-t-xl">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold">Day {dayNumber}</span>
          {date && (
            <span className="text-[11px] text-gray-500">
              {date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-32">
            <ProgressBar value={progressPct} />
          </div>
          <span className="text-[11px] text-gray-500">
            {booked}/{total} booked
          </span>
          <button
            type="button"
            onClick={toggleDaySelection}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-[2px] text-[10px] text-slate-600 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              readOnly
              checked={services.every((s) => selectedServiceIds.includes(s.id))}
              className="h-3 w-3 rounded border-slate-300"
            />
            <span>Select day</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-200">
        {services.map((service) => (
          <OpsServiceRow
            key={service.id}
            service={service}
            onOpen={() => onOpenService(service)}
            onOpenVoucher={() => onOpenVoucher(service)}
            onOpenInvoice={() => onOpenInvoice(service)}
            onOpenPayment={() => {
              const inv = getPrimaryInvoiceForService(service);
              if (inv) onOpenPayment(inv);
            }}
            selected={selectedServiceIds.includes(service.id)}
            onToggleSelect={() => toggleServiceSelection(service.id)}
            primaryInvoice={getPrimaryInvoiceForService(service)}
            serviceHasInvoice={!!getPrimaryInvoiceForService(service)}
            serviceHasOutstandingPayment={
              !!getPrimaryInvoiceForService(service) && getPrimaryInvoiceForService(service)?.status !== "paid"
            }
            isHighlighted={highlightedServiceIds.includes(service.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface OpsServiceRowProps {
  service: OpsService;
  onOpen: () => void;
  onOpenVoucher: () => void;
  onOpenInvoice: () => void;
  onOpenPayment: () => void;
  selected: boolean;
  onToggleSelect: () => void;
  primaryInvoice?: OpsVendorInvoice | null;
  serviceHasInvoice?: boolean;
  serviceHasOutstandingPayment?: boolean;
  isHighlighted?: boolean;
}

function OpsServiceRow({
  service,
  onOpen,
  onOpenVoucher,
  onOpenInvoice,
  onOpenPayment,
  selected,
  onToggleSelect,
  primaryInvoice,
  serviceHasInvoice,
  serviceHasOutstandingPayment,
  isHighlighted
}: OpsServiceRowProps) {
  const serviceTypeMap: Record<OpsService["type"], { emoji: string; bg: string; text: string }> = {
    flight: { emoji: "\u2708\uFE0F", bg: "bg-blue-50", text: "text-blue-700" },
    hotel: { emoji: "\uD83C\uDFE8", bg: "bg-amber-50", text: "text-amber-700" },
    transfer: { emoji: "\uD83D\uDE90", bg: "bg-violet-50", text: "text-violet-700" },
    activity: { emoji: "\uD83C\uDFA1", bg: "bg-sky-50", text: "text-sky-700" },
    meal: { emoji: "\uD83C\uDF7D\uFE0F", bg: "bg-rose-50", text: "text-rose-700" },
    other: { emoji: "\uD83E\uDDFE", bg: "bg-slate-50", text: "text-slate-700" }
  };

  const statusChip: Record<OpsServiceStatus | "pending", { label: string; class: string }> = {
    not_started: { label: "Not started", class: "bg-slate-100 text-slate-600" },
    in_progress: { label: "In progress", class: "bg-blue-100 text-blue-700" },
    booked: { label: "Booked", class: "bg-emerald-100 text-emerald-700" },
    cancelled: { label: "Cancelled", class: "bg-red-100 text-red-700" },
    pending: { label: "Pending", class: "bg-amber-100 text-amber-700" }
  };

  const typeConfig = serviceTypeMap[service.type] || serviceTypeMap.other;
  const statusConfig = statusChip[(service.serviceStatus as any) || "pending"] || statusChip.pending;
  const supplierMeta = mockOpsSuppliers.find((s) => s.id === service.supplierId);
  const supplierLabel = supplierMeta?.name || service.supplierName || "Unassigned";
  const dateLabel = service.date
    ? new Date(service.date).toLocaleDateString(undefined, { day: "2-digit", month: "short" })
    : "No date";
  const timeLabel = (service as any).startTime || service.timeInfo;
  const paxLabel = service.paxSummary ? `Pax: ${service.paxSummary}` : "";
  const highlight = (service as any).updatedAt
    ? Date.now() - new Date((service as any).updatedAt).getTime() < 4000
    : false;
  const invoiceActive = serviceHasInvoice || !!primaryInvoice;
  const paymentActive = serviceHasOutstandingPayment;
  const hasVoucher = service.hasVoucher || service.voucherStatus === "uploaded" || service.voucherStatus === "shared";

  return (
    <div
      id={`service-${service.id}`}
      className={`rounded-xl border border-slate-200 bg-white px-3 py-2 flex items-start gap-3 hover:shadow-sm transition-shadow ${
        selected ? "ring-2 ring-orange-300" : ""
      } ${highlight ? "bg-emerald-50 border-emerald-300 shadow-sm" : ""} ${
        isHighlighted ? "ring-2 ring-emerald-400" : ""
      }`}
    >
      <div className="flex flex-col items-center pt-1 gap-2">
        <input
          type="checkbox"
          className="h-3.5 w-3.5 rounded border-slate-300"
          checked={selected}
          onChange={onToggleSelect}
        />
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center text-base ${typeConfig.bg} ${typeConfig.text}`}
        >
          {typeConfig.emoji}
        </div>
      </div>

      <div className="flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold">{service.title}</p>
          <span className={`px-2 py-[1px] rounded-full text-[10px] font-medium ${statusConfig.class}`}>
            {statusConfig.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
          <span>\uD83D\uDCC5 {dateLabel}</span>
          {timeLabel && <span> \u00B7 \u23F0 {timeLabel}</span>}
          {service.location && <span> \u00B7 \uD83D\uDCCD {service.location}</span>}
          {paxLabel && <span> \u00B7 \uD83D\uDC65 {paxLabel}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-slate-500">Supplier:</span>
          <span className="px-2 py-[1px] rounded-lg bg-slate-100 text-slate-700">{supplierLabel}</span>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {hasVoucher && <span className="text-emerald-600 flex items-center gap-1">\uD83C\uDFAB Uploaded</span>}
          {service.hasVendorInvoice && (
            <span className="text-blue-600 flex items-center gap-1">\uD83E\uDDFE Invoice</span>
          )}
          {service.hasVendorPaymentIssue && (
            <span className="text-red-600 flex items-center gap-1">\uD83D\uDCB0 Payment pending</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          className="px-3 py-1 text-[11px] font-semibold bg-orange-500 hover:bg-orange-600 text-white rounded-lg h-7"
          onClick={onOpen}
          type="button"
        >
          \u270F\uFE0F Book / edit
        </button>
        <button
          className="h-7 w-7 text-[15px] rounded-lg hover:bg-slate-50 border border-transparent"
          onClick={onOpenVoucher}
          type="button"
        >
          \uD83C\uDFAB
        </button>
        <button
          className={`h-7 w-7 text-[15px] rounded-lg hover:bg-slate-50 border border-transparent ${
            invoiceActive ? "text-blue-600" : ""
          }`}
          onClick={onOpenInvoice}
          type="button"
        >
          \uD83E\uDDFE
        </button>
        <button
          className={`h-7 w-7 text-[15px] rounded-lg hover:bg-slate-50 border border-transparent ${
            !primaryInvoice ? "opacity-40 cursor-not-allowed" : paymentActive ? "text-amber-600" : ""
          }`}
          onClick={onOpenPayment}
          type="button"
          disabled={!primaryInvoice}
        >
          \uD83D\uDCB0
        </button>
      </div>
    </div>
  );
}

interface OpsServiceBookingDrawerProps {
  open: boolean;
  onClose: () => void;
  service: OpsService | null;
  booking: OperationsBooking;
  onServiceUpdated?: (service: OpsService) => void;
  onOpenVoucher?: (service: OpsService) => void;
  selectedServiceIds?: string[];
  onRequestCreateInvoice?: (args: { supplierId: string; serviceIds: string[] }) => void;
}

function OpsServiceBookingDrawer({
  open,
  onClose,
  service,
  booking,
  onServiceUpdated,
  onOpenVoucher,
  selectedServiceIds = [],
  onRequestCreateInvoice
}: OpsServiceBookingDrawerProps) {
  const [form, setForm] = useState<Partial<OpsService> | null>(null);
  const [saving, setSaving] = useState(false);
  const [applyScope, setApplyScope] = useState<"single" | "sameType" | "selected">("single");
  const [alsoCreateInvoice, setAlsoCreateInvoice] = useState(false);

  useEffect(() => {
    if (service) {
      setForm({
        supplierId: service.supplierId,
        supplierName: service.supplierName,
        bookingRef: service.bookingRef ?? "",
        bookedCategory: service.bookedCategory ?? "",
        notes: service.notes ?? "",
        serviceStatus: service.serviceStatus,
        vendorCurrency: service.vendorCurrency ?? "USD",
        vendorNetAmount: service.vendorNetAmount ?? 0,
        vendorTaxAmount: service.vendorTaxAmount ?? 0,
        vendorTotalAmount:
          service.vendorTotalAmount ?? (service.vendorNetAmount ?? 0) + (service.vendorTaxAmount ?? 0)
      });
    } else {
      setForm(null);
    }
  }, [service]);

  const updateField = <K extends keyof OpsService>(key: K, value: OpsService[K]) => {
    setForm((prev) => ({
      ...(prev || {}),
      [key]: value
    }));
  };

  const handleSave = async () => {
    if (!service || !form || !form.supplierId) return;
    const allServices = booking.services || [];
    const selectedSet = new Set(selectedServiceIds || []);
    const sameTypeServices = allServices.filter((s) => s.type === service.type && s.serviceStatus !== "cancelled");
    const selectedServices = allServices.filter((s) => selectedSet.has(s.id));

    let impactedServices: OpsService[] = [service];
    if (applyScope === "sameType") impactedServices = sameTypeServices;
    else if (applyScope === "selected" && selectedServices.length > 0) impactedServices = selectedServices;

    setSaving(true);
    try {
      for (const s of impactedServices) {
        const updated = await mockUpdateOpsService(booking.id, s.id, form);
        if (updated && onServiceUpdated) {
          onServiceUpdated(updated);
        }
      }
      if (alsoCreateInvoice && onRequestCreateInvoice && form.supplierId) {
        onRequestCreateInvoice({
          supplierId: form.supplierId,
          serviceIds: impactedServices.map((s) => s.id)
        });
      }
      setSaving(false);
      onClose();
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  if (!open || !service || !form) return null;

  const suppliers = mockOpsSuppliers;
  const selectedSupplier = suppliers.find((s) => s.id === form.supplierId);

  const formattedDate = new Date(service.date).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const typeIconMap: Record<OpsService["type"], { emoji: string; label: string }> = {
    flight: { emoji: "\u2708\uFE0F", label: "Flight" },
    hotel: { emoji: "\uD83C\uDFE8", label: "Hotel" },
    transfer: { emoji: "\uD83D\uDE90", label: "Transfer" },
    activity: { emoji: "\uD83C\uDFA1", label: "Activity" },
    meal: { emoji: "\uD83C\uDF7D\uFE0F", label: "Meal" },
    other: { emoji: "\uD83E\uDDFE", label: "Other" }
  };
  const typeConfig = typeIconMap[service.type];

  const selectedSet = new Set(selectedServiceIds || []);
  const sameTypeServices = (booking.services || []).filter((s) => s.type === service.type && s.serviceStatus !== "cancelled");
  const selectedServices = (booking.services || []).filter((s) => selectedSet.has(s.id));

  let impactedServices: OpsService[] = [service];
  if (applyScope === "sameType") impactedServices = sameTypeServices;
  else if (applyScope === "selected" && selectedServices.length > 0) impactedServices = selectedServices;

  const impactedCount = impactedServices.length;
  const dates = impactedServices
    .map((s) => (s.date ? new Date(s.date) : null))
    .filter((d): d is Date => !!d)
    .sort((a, b) => a.getTime() - b.getTime());
  const formatShort = (d: Date) => d.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
  let dateSummary = "with this supplier & status.";
  if (dates.length === 1) dateSummary = `on ${formatShort(dates[0])} with this supplier & status.`;
  else if (dates.length > 1) dateSummary = `between ${formatShort(dates[0])} and ${formatShort(dates[dates.length - 1])} with this supplier & status.`;
  const impactText = `Will update ${impactedCount} ${typeConfig.label.toLowerCase()} service${impactedCount !== 1 ? "s" : ""} ${dateSummary}`;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-lg h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col ml-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-base">{typeConfig.emoji}</span>
            <span>Book {typeConfig.label}</span>
          </div>
          <p className="text-[11px] text-gray-500">Update supplier and booking details for this {typeConfig.label.toLowerCase()}.</p>
          <p className="text-[11px] text-gray-500">
            {booking.title} - Day {service.dayNumber} - {formattedDate}
          </p>
        </div>

        <div className="px-4 py-3 space-y-4 text-xs flex-1 overflow-y-auto">
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Supplier & status</h3>
            <div className="space-y-1">
              <label className="block text-[11px] text-gray-500">Supplier</label>
              <select
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.supplierId ?? ""}
                onChange={(e) => {
                  const sup = suppliers.find((s) => s.id === e.target.value);
                  updateField("supplierId", e.target.value as any);
                  updateField("supplierName", sup?.name || "");
                }}
              >
                <option value="">Select supplier</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name}
                  </option>
                ))}
              </select>
              {selectedSupplier && (
                <p className="text-[11px] text-gray-500 mt-1">
                  {selectedSupplier.contactName ? `${selectedSupplier.contactName} - ` : ""}
                  {selectedSupplier.phone || selectedSupplier.email}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Booking status</label>
                <select
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.serviceStatus ?? service.serviceStatus}
                  onChange={(e) => updateField("serviceStatus", e.target.value as OpsServiceStatus)}
                >
                  <option value="not_started">Not started</option>
                  <option value="in_progress">In progress</option>
                  <option value="booked">Booked</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Booking reference (PNR / confirmation)</label>
                <input
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.bookingRef ?? ""}
                  onChange={(e) => updateField("bookingRef", e.target.value as any)}
                  placeholder="e.g. ABC123, H-456789"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Booked category / room / class</label>
              <input
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.bookedCategory ?? ""}
                onChange={(e) => updateField("bookedCategory", e.target.value as any)}
                placeholder="Deluxe Sea View, Economy, SUV, etc."
              />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Vendor cost</h3>
            <div className="grid grid-cols-4 gap-3 items-end">
              <div className="col-span-1">
                <label className="block text-[11px] text-gray-500 mb-1">Currency</label>
                <input
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.vendorCurrency ?? "USD"}
                  onChange={(e) => updateField("vendorCurrency", e.target.value.toUpperCase() as any)}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Net amount</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.vendorNetAmount ?? 0}
                  onChange={(e) => updateField("vendorNetAmount", Number(e.target.value) as any)}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Tax</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.vendorTaxAmount ?? 0}
                  onChange={(e) => updateField("vendorTaxAmount", Number(e.target.value) as any)}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Total</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={
                    form.vendorTotalAmount ?? (form.vendorNetAmount ?? 0) + (form.vendorTaxAmount ?? 0)
                  }
                  onChange={(e) => updateField("vendorTotalAmount", Number(e.target.value) as any)}
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1">Internal notes</h3>
            <textarea
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs"
              value={form.notes ?? ""}
              onChange={(e) => updateField("notes", e.target.value as any)}
              placeholder="Special requests, supplier conditions, cancellation policy, etc."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={() => service && onOpenVoucher && onOpenVoucher(service)}
            >
              Manage voucher
            </button>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={() => service && onOpenInvoice && onOpenInvoice(service)}
            >
              Vendor invoice
            </button>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-60"
              onClick={() => service && form?.invoiceId && onOpenPayment && onOpenPayment(service, form.invoiceId)}
              disabled={!form?.invoiceId}
            >
              Vendor payment
            </button>
            <span className="text-[10px] text-gray-500">These buttons will open detailed drawers in later steps.</span>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save booking"}
          </button>
        </div>
      </div>
    </div>
  );
}

export interface OpsVoucherModalProps {
  open: boolean;
  onClose: () => void;
  service: OpsService | null;
  booking: OperationsBooking;
  onServiceUpdated?: (service: OpsService) => void;
}

export function OpsVoucherModal({ open, onClose, service, booking, onServiceUpdated }: OpsVoucherModalProps) {
  const [fileName, setFileName] = useState("");
  const [status, setStatus] = useState<OpsVoucherStatus>("pending");
  const [sharedNote, setSharedNote] = useState("");
  const [markShared, setMarkShared] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!service) return;
    setFileName(service.voucherFileName || "");
    const st = (service.voucherStatus as OpsVoucherStatus) || (service.hasVoucher ? "uploaded" : "pending");
    setStatus(st);
    setSharedNote(service.voucherSharedNote || "");
    setMarkShared(st === "shared" || !!service.voucherSharedAt);
  }, [service]);

  useEffect(() => {
    if (status === "shared") setMarkShared(true);
  }, [status]);

  const handleSave = async () => {
    if (!service) return;
    setSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const patch: Partial<OpsService> = {
        voucherStatus: status,
        voucherFileName: fileName || null,
        hasVoucher: status !== "pending"
      };
      if (!service.voucherUploadedAt && fileName) {
        patch.voucherUploadedAt = nowIso;
      }
      if (markShared) {
        patch.voucherStatus = "shared";
        patch.voucherSharedAt = nowIso;
        patch.voucherSharedNote = sharedNote || null;
      } else {
        if (service.voucherStatus === "shared") {
          patch.voucherStatus = "uploaded";
        }
        patch.voucherSharedAt = null;
        patch.voucherSharedNote = sharedNote || null;
      }

      await mockUpdateOpsServiceVoucher(booking.id, service.id, patch);
      const refreshed = await mockUpdateOpsService(booking.id, service.id, {}); // fetch updated service via same store
      if (refreshed && onServiceUpdated) onServiceUpdated(refreshed);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  if (!open || !service) return null;

  const formattedDate = new Date(service.date).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col ml-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-base">🎫</span>
            <span>Manage voucher</span>
          </div>
          <p className="text-[11px] text-gray-500">
            Upload and track the voucher status for this service. Clients see only the final voucher.
          </p>
          <div className="text-[11px] text-gray-600 mt-1">
            <p className="font-medium">{service.title}</p>
            <p className="text-gray-500">
              Day {service.dayNumber} · {formattedDate} · {service.type}
            </p>
          </div>
        </div>

        <div className="px-4 py-3 space-y-3 text-xs flex-1 overflow-y-auto">
          <section className="space-y-1">
            <p className="text-[11px] font-medium">Voucher status</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "pending", label: "Pending", emoji: "⏳", className: "bg-slate-100 text-slate-700" },
                { id: "uploaded", label: "Uploaded", emoji: "📄", className: "bg-blue-100 text-blue-700" },
                { id: "shared", label: "Shared with client", emoji: "📤", className: "bg-emerald-100 text-emerald-700" }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatus(opt.id as OpsVoucherStatus)}
                  className={`inline-flex items-center gap-1 px-2 py-[3px] rounded-full border text-[10px] ${
                    status === opt.id ? "border-slate-900 bg-white" : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-1">
            <p className="text-[11px] font-medium">Voucher file</p>
            <div className="flex items-center gap-2">
              <input
                className="h-8 text-xs flex-1 border border-slate-200 rounded-lg px-2"
                placeholder="e.g. Bali-Day2-Transfer-Voucher.pdf"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
              <button
                type="button"
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Attach…
              </button>
            </div>
            <p className="text-[10px] text-gray-500">
              For now, this is just a file name placeholder. Integrate real file upload later.
            </p>
          </section>

          <section className="space-y-2 mt-1">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2">
              <div className="flex flex-col gap-0.5">
                <p className="text-[11px] font-medium flex items-center gap-1">📤 Mark as shared with client</p>
                <p className="text-[10px] text-gray-500">
                  Use this when you have emailed or WhatsApp’d this voucher to the client or agent.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMarkShared((prev) => !prev)}
                className={`inline-flex items-center justify-center h-6 px-2 rounded-full border text-[10px] ${
                  markShared ? "bg-emerald-50 border-emerald-400 text-emerald-700" : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                {markShared ? "Shared" : "Not shared"}
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium">Note for internal reference</label>
              <textarea
                rows={3}
                className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                placeholder="e.g. Shared on WhatsApp group with lead + spouse; client requested printed copy at hotel reception."
                value={sharedNote}
                onChange={(e) => setSharedNote(e.target.value)}
              />
            </div>
          </section>
        </div>

        <div className="px-4 pb-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : "Save voucher"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface OpsVendorInvoiceDrawerProps {
  open: boolean;
  onClose: () => void;
  booking: OperationsBooking;
  invoice?: OpsVendorInvoice | null;
  service?: OpsService | null;
  onServiceUpdated?: (service: OpsService) => void;
  onOpenPayment?: (service: OpsService, invoiceId: string) => void;
  initialSupplierId?: string;
  initialServiceIds?: string[];
  onViewServices?: (args: { supplierId: string; serviceIds: string[] }) => void;
}

function InvoiceCoverageSummary({ services, selectedServiceIds }: { services: OpsService[]; selectedServiceIds: string[] }) {
  const count = selectedServiceIds.length;
  if (count === 0) return <div className="text-[10px] text-gray-500">💼 No services linked yet</div>;
  const linked = services.filter((s) => selectedServiceIds.includes(s.id));
  const dates = linked
    .map((s) => (s.date ? new Date(s.date) : null))
    .filter((d): d is Date => !!d)
    .sort((a, b) => a.getTime() - b.getTime());
  let range = "";
  if (dates.length > 0) {
    const first = dates[0];
    const last = dates[dates.length - 1];
    const fmt = (d: Date) => d.toLocaleDateString(undefined, { day: "2-digit", month: "short" });
    range = first.getTime() === last.getTime() ? fmt(first) : `${fmt(first)} – ${fmt(last)}`;
  }
  return (
    <div className="text-[10px] text-slate-700 flex flex-col items-end">
      <span className="font-medium">
        Covers {count} service{count !== 1 ? "s" : ""}
      </span>
      {range && <span className="text-gray-500">{range}</span>}
    </div>
  );
}

type ServiceFilter = "all" | "flight" | "hotel" | "transfer" | "activity" | "meal" | "other";

function OpsVendorInvoiceDrawer({
  open,
  onClose,
  booking,
  invoice,
  service,
  onServiceUpdated,
  onOpenPayment,
  initialSupplierId,
  initialServiceIds,
  onViewServices
}: OpsVendorInvoiceDrawerProps) {
  const allServices = booking.services || [];
  const [supplierId, setSupplierId] = useState<string>(invoice?.supplierId || initialSupplierId || service?.supplierId || "");
  const supplierName =
    mockOpsSuppliers.find((s) => s.id === supplierId)?.name || service?.supplierName || invoice?.supplierName || supplierId;

  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    invoice?.serviceIds || initialServiceIds || (service ? [service.id] : [])
  );
  const [form, setForm] = useState({
    invoiceNumber: invoice?.invoiceNumber || "",
    invoiceDate: invoice?.invoiceDate || new Date().toISOString().slice(0, 10),
    currency: invoice?.currency || "USD",
    netAmount: invoice?.netAmount || 0,
    taxAmount: invoice?.taxAmount || 0,
    totalAmount: invoice?.totalAmount || 0,
    dueDate: invoice?.dueDate || new Date().toISOString().slice(0, 10),
    status: invoice?.status || ("unpaid" as OpsVendorInvoiceStatus),
    fileName: invoice?.fileName || ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSupplierId(invoice?.supplierId || initialSupplierId || service?.supplierId || "");
    setSelectedServiceIds(invoice?.serviceIds || initialServiceIds || (service ? [service.id] : []));
    setForm({
      invoiceNumber: invoice?.invoiceNumber || "",
      invoiceDate: invoice?.invoiceDate || new Date().toISOString().slice(0, 10),
      currency: invoice?.currency || "USD",
      netAmount: invoice?.netAmount || 0,
      taxAmount: invoice?.taxAmount || 0,
      totalAmount: invoice?.totalAmount || 0,
      dueDate: invoice?.dueDate || new Date().toISOString().slice(0, 10),
      status: invoice?.status || ("unpaid" as OpsVendorInvoiceStatus),
      fileName: invoice?.fileName || ""
    });
  }, [invoice, service, initialSupplierId, initialServiceIds]);

  const filteredServices = allServices.filter((s) => {
    if (serviceFilter !== "all" && s.type !== serviceFilter) return false;
    return true;
  });

  const servicesByDay = filteredServices.reduce<Record<string, { dayNumber: number; date: string | null; items: OpsService[] }>>(
    (acc, s) => {
      const key = `day-${s.dayNumber || 0}-${s.date || "no-date"}`;
      if (!acc[key]) acc[key] = { dayNumber: s.dayNumber || 0, date: s.date || null, items: [] };
      acc[key].items.push(s);
      return acc;
    },
    {}
  );

  const toggleServiceSelection = (id: string) => {
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));
  };

  const toggleDayServiceSelection = (ids: string[]) => {
    const allSelected = ids.every((id) => selectedServiceIds.includes(id));
    setSelectedServiceIds((prev) => {
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      const set = new Set(prev);
      ids.forEach((id) => set.add(id));
      return Array.from(set);
    });
  };

  const handleSelectAllForSupplier = () => {
    if (!supplierId) return;
    const supplierServices = allServices.filter((s) => s.supplierId === supplierId && s.serviceStatus !== "cancelled");
    setSelectedServiceIds(supplierServices.map((s) => s.id));
  };

  const handleSave = async () => {
    if (!supplierId) return;
    setSaving(true);
    try {
      const payload = {
        supplierId,
        supplierName,
        invoiceNumber: form.invoiceNumber,
        invoiceDate: form.invoiceDate,
        currency: form.currency,
        netAmount: form.netAmount,
        taxAmount: form.taxAmount,
        totalAmount: form.totalAmount,
        dueDate: form.dueDate,
        status: form.status,
        fileName: form.fileName,
        serviceIds: selectedServiceIds
      };
      if (invoice) {
        await mockUpdateOpsVendorInvoice(booking.id, invoice.id, payload);
      } else {
        await mockUpsertVendorInvoice(booking.id, null, payload);
      }
      if (service && onServiceUpdated) {
        onServiceUpdated(service);
      }
      setSaving(false);
      onClose();
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-2xl h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col ml-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-base">💼</span>
            <span>{invoice ? "Edit vendor invoice" : "Create vendor invoice"}</span>
          </div>
          <p className="text-[11px] text-gray-500">
            Link one invoice to multiple services for this booking, and keep finance in sync with operations.
          </p>
        </div>

        <div className="px-4 pb-2 border-b border-slate-200 text-[11px] flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="font-medium">{booking.title}</span>
            <span className="text-gray-500">
              {booking.clientName} · {booking.destination}
            </span>
          </div>
          <InvoiceCoverageSummary services={allServices} selectedServiceIds={selectedServiceIds} />
        </div>

        <div className="px-4 py-3 space-y-4 text-xs flex-1 overflow-y-auto">
          <div className="space-y-1">
            <label className="block text-[11px] text-gray-500 mb-1">Supplier</label>
            <input
              className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
              value={supplierName}
              onChange={(e) => setSupplierId(e.target.value)}
              placeholder="Supplier name"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Invoice number</label>
              <input
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.invoiceNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, invoiceNumber: e.target.value }))}
                placeholder="e.g. INV-2025-001"
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Invoice date</label>
              <input
                type="date"
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.invoiceDate}
                onChange={(e) => setForm((prev) => ({ ...prev, invoiceDate: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Invoice amount</h3>
            <div className="grid grid-cols-4 gap-3 items-end">
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Currency</label>
                <input
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.currency}
                  onChange={(e) => setForm((prev) => ({ ...prev, currency: e.target.value.toUpperCase() }))}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Net</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.netAmount}
                  onChange={(e) => setForm((prev) => ({ ...prev, netAmount: Number(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Tax</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.taxAmount}
                  onChange={(e) => setForm((prev) => ({ ...prev, taxAmount: Number(e.target.value) || 0 }))}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Total</label>
                <input
                  type="number"
                  className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                  value={form.totalAmount || form.netAmount + form.taxAmount}
                  onChange={(e) => setForm((prev) => ({ ...prev, totalAmount: Number(e.target.value) || 0 }))}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Due date</label>
              <input
                type="date"
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.dueDate}
                onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Status</label>
              <select
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as OpsVendorInvoiceStatus }))}
              >
                <option value="unpaid">Unpaid</option>
                <option value="partially_paid">Partially paid</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Invoice file</label>
            <div className="flex items-center gap-2">
              <input
                className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
                value={form.fileName}
                onChange={(e) => setForm((prev) => ({ ...prev, fileName: e.target.value }))}
                placeholder="invoice.pdf"
              />
              <button
                className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, fileName: "vendor-invoice.pdf" }))}
              >
                Pick file
              </button>
            </div>
            <p className="text-[10px] text-gray-500">File upload is simulated - only the file name is stored.</p>
          </div>

          <section className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium">Services covered by this invoice</p>
                <p className="text-[10px] text-gray-500">Select all services that are billed together on this vendor invoice.</p>
              </div>
              <button
                type="button"
                className="text-[10px] text-slate-600 underline-offset-2 hover:underline"
                onClick={handleSelectAllForSupplier}
              >
                Select all from this supplier
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              {[
                { id: "all", label: "All types" },
                { id: "flight", label: "Flights ✈️" },
                { id: "hotel", label: "Hotels 🏨" },
                { id: "transfer", label: "Transfers 🚐" },
                { id: "activity", label: "Activities 🎡" },
                { id: "meal", label: "Meals 🍽️" },
                { id: "other", label: "Other 🧾" }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setServiceFilter(opt.id as ServiceFilter)}
                  className={`px-2 py-[3px] rounded-full border ${
                    serviceFilter === opt.id
                      ? "bg-white border-slate-900 text-slate-900"
                      : "bg-white/60 border-slate-200 text-slate-600"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-2 max-h-64 overflow-auto space-y-2">
              {Object.entries(servicesByDay)
                .sort((a, b) => a[1].dayNumber - b[1].dayNumber)
                .map(([key, group]) => {
                  const ids = group.items.map((s) => s.id);
                  const allSelected = ids.every((id) => selectedServiceIds.includes(id));
                  const partiallySelected = !allSelected && ids.some((id) => selectedServiceIds.includes(id));
                  const dateLabel = group.date
                    ? new Date(group.date).toLocaleDateString(undefined, { day: "2-digit", month: "short" })
                    : "No date";
                  return (
                    <div key={key} className="rounded-lg border border-slate-200 bg-white px-2 py-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleDayServiceSelection(ids)}
                          className="flex items-center gap-1 text-[11px] font-medium"
                        >
                          <input
                            type="checkbox"
                            className="h-3 w-3 rounded border-slate-300"
                            readOnly
                            checked={allSelected}
                            aria-checked={partiallySelected ? "mixed" : allSelected}
                          />
                          <span>
                            Day {group.dayNumber} · {dateLabel}
                          </span>
                        </button>
                      </div>

                      <div className="space-y-1">
                        {group.items.map((s) => {
                          const checked = selectedServiceIds.includes(s.id);
                          const isForSupplier = supplierId && s.supplierId === supplierId;
                          return (
                            <label
                              key={s.id}
                              className="flex items-start gap-2 text-[11px] cursor-pointer rounded-md px-1 py-[3px] hover:bg-slate-50"
                            >
                              <input
                                type="checkbox"
                                className="mt-[3px] h-3 w-3 rounded border-slate-300"
                                checked={checked}
                                onChange={() => toggleServiceSelection(s.id)}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1">
                                  <span className="font-medium truncate">{s.title}</span>
                                  {isForSupplier && (
                                    <span className="px-1.5 py-[1px] rounded-full bg-emerald-50 text-[10px] text-emerald-700 border border-emerald-200">
                                      This supplier
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-500 truncate">
                                  {s.location || booking.destination} · {s.type}
                                </p>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>

          <div className="px-1 text-[10px] flex items-center justify-between gap-2">
            <p className="text-gray-500">
              💡 Tip: link all relevant services so P&L and supplier payments stay accurate.
            </p>
            <button
              type="button"
              disabled={!supplierId || selectedServiceIds.length === 0}
              onClick={() => supplierId && selectedServiceIds.length > 0 && onViewServices?.({ supplierId, serviceIds: selectedServiceIds })}
              className={`text-[10px] underline-offset-2 ${
                !supplierId || selectedServiceIds.length === 0
                  ? "text-slate-400 cursor-not-allowed"
                  : "text-slate-700 hover:underline"
              }`}
            >
              View these services
            </button>
          </div>
        </div>

        <div className="px-4 pb-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving..." : invoice ? "Update invoice" : "Create invoice"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface OpsVendorPaymentDrawerProps {
  open: boolean;
  onClose: () => void;
  booking: OperationsBooking;
  invoice: OpsVendorInvoice | null;
  onUpdated?: () => Promise<void> | void;
}

function OpsVendorPaymentDrawer({ open, onClose, booking, invoice, onUpdated }: OpsVendorPaymentDrawerProps) {
  const previousPayments = invoice
    ? mockOpsVendorPayments.filter((p) => p.invoiceId === invoice.id && p.bookingId === invoice.bookingId)
    : [];
  const paidAmount = previousPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const balanceBefore = invoice ? (invoice.totalAmount || 0) - paidAmount : 0;

  const [amount, setAmount] = useState<number | string>("");
  const [paymentDate, setPaymentDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState("");
  const [method, setMethod] = useState<OpsVendorPaymentMethod>("bank_transfer");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setAmount("");
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setReference("");
    setMethod("bank_transfer");
  }, [invoice, open]);

  if (!open || !invoice) return null;

  const numericAmount = Number(amount) || 0;
  const newBalance = Math.max(balanceBefore - numericAmount, 0);

  const handleSave = async () => {
    if (!invoice) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    setSaving(true);
    try {
      await mockAddVendorPayment(booking.id, invoice.id, {
        supplierId: invoice.supplierId,
        amount: amt,
        currency: invoice.currency,
        paymentDate,
        method,
        reference: reference || undefined,
        notes: undefined
      });
      await onUpdated?.();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col ml-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className="text-base">💳</span>
            <span>Record vendor payment</span>
          </div>
          <p className="text-[11px] text-gray-500">
            Add a payment made to the vendor. The P&L and vendor balance will update immediately.
          </p>
        </div>

        <div className="px-4 pb-2 border-b border-slate-200 text-[11px]">
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 flex items-center justify-between gap-2">
            <div>
              <p className="font-medium flex items-center gap-1">💼 Invoice {invoice.invoiceNumber}</p>
              <p className="text-[10px] text-gray-500">
                Total: {invoice.currency} {invoice.totalAmount} · Paid: {invoice.currency} {paidAmount}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-500">Balance before</p>
              <p className="text-xs font-semibold text-slate-800">
                {invoice.currency} {balanceBefore}
              </p>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 space-y-4 text-xs flex-1 overflow-y-auto">
          <section className="space-y-1">
            <label className="text-[11px] font-medium">Payment amount</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                className="h-8 text-xs flex-1 border border-slate-200 rounded-lg px-2"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50 h-7"
                  onClick={() => setAmount(balanceBefore)}
                >
                  Full
                </button>
                <button
                  type="button"
                  className="px-2 py-1 text-[10px] font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50 h-7"
                  onClick={() => setAmount(balanceBefore / 2)}
                >
                  50%
                </button>
              </div>
            </div>
            <p className="text-[10px] text-gray-500">
              New balance after payment:{" "}
              <span className="font-semibold text-slate-700">
                {invoice.currency} {newBalance}
              </span>
            </p>
          </section>

          <section className="space-y-1">
            <label className="text-[11px] font-medium">Payment date</label>
            <input
              type="date"
              className="h-8 text-xs border border-slate-200 rounded-lg px-2"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </section>

          <section className="space-y-1">
            <label className="text-[11px] font-medium">Reference / mode</label>
            <input
              className="h-8 text-xs border border-slate-200 rounded-lg px-2"
              placeholder="UPI / Bank transfer / Cash / etc."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </section>

          <section className="space-y-1">
            <label className="text-[11px] font-medium">Method</label>
            <select
              className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
              value={method}
              onChange={(e) => setMethod(e.target.value as OpsVendorPaymentMethod)}
            >
              <option value="bank_transfer">Bank transfer</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </select>
          </section>
        </div>

        <div className="px-4 pb-4 flex items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : "Record payment"}
          </button>
        </div>
      </div>
    </div>
  );
}


interface OpsBulkServiceAssignmentDrawerProps {
  booking: OperationsBooking;
  selectedServiceIds: string[];
  open: boolean;
  onClose: () => void;
  onApplied?: () => void;
  onServiceUpdated?: (service: OpsService) => void;
}

function OpsBulkServiceAssignmentDrawer({
  booking,
  selectedServiceIds,
  open,
  onClose,
  onApplied,
  onServiceUpdated
}: OpsBulkServiceAssignmentDrawerProps) {
  const selectedServices = booking.services.filter((s) => selectedServiceIds.includes(s.id));
  const total = selectedServices.length;
  const byType: Record<string, number> = {};
  selectedServices.forEach((s) => {
    byType[s.type] = (byType[s.type] || 0) + 1;
  });

  const [supplierId, setSupplierId] = useState<string | undefined>();
  const [status, setStatus] = useState<OpsServiceStatus>("booked");
  const [bookingRef, setBookingRef] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) {
      setSupplierId(undefined);
      setStatus("booked");
      setBookingRef("");
      setNotes("");
    }
  }, [open]);

  const handleApply = async () => {
    if (!supplierId || selectedServiceIds.length === 0) return;
    setSaving(true);
    const supplierName = mockOpsSuppliers.find((s) => s.id === supplierId)?.name || supplierId;
    try {
      for (const serviceId of selectedServiceIds) {
        const updated = await mockUpdateOpsService(booking.id, serviceId, {
          supplierId,
          supplierName,
          serviceStatus: status,
          bookingRef: bookingRef || "",
          notes: notes || ""
        });
        if (updated && onServiceUpdated) {
          onServiceUpdated(updated);
        }
      }
      if (onApplied) {
        onApplied();
      }
    } finally {
      setSaving(false);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col ml-auto">
        <div className="px-4 py-3 border-b border-slate-200">
          <p className="text-sm font-semibold">Bulk assign supplier & status</p>
          <p className="text-[11px] text-gray-500">
            Apply the same supplier and booking status to multiple services in this trip.
          </p>
        </div>

        <div className="px-4 pb-3 pt-2 space-y-3 text-xs flex-1 overflow-y-auto">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 space-y-1">
            <p className="font-medium">
              {total} service{total !== 1 && "s"} selected
            </p>
            <p className="text-[11px] text-gray-500">
              {Object.entries(byType)
                .map(([type, count]) => `${count}x ${type}`)
                .join(" · ")}
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium flex items-center gap-1">
              Supplier <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
              value={supplierId ?? ""}
              onChange={(e) => setSupplierId(e.target.value || undefined)}
            >
              <option value="">Choose a vendor...</option>
              {mockOpsSuppliers.map((sup) => (
                <option key={sup.id} value={sup.id}>
                  {sup.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium">Booking status</label>
            <select
              className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
              value={status}
              onChange={(e) => setStatus(e.target.value as OpsServiceStatus)}
            >
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="booked">Booked</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium">Supplier reference (optional)</label>
            <input
              className="w-full h-8 border border-gray-200 rounded-lg px-2 text-xs"
              placeholder="e.g. CONF-TRF-2025-001"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-medium">Internal notes (optional)</label>
            <textarea
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs"
              placeholder="Notes for other ops or finance team members..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <p className="text-[10px] text-gray-500">
            This will update all selected services in the Services & bookings board. You can still edit individual services later.
          </p>
        </div>

        <div className="px-4 pb-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
            onClick={handleApply}
            disabled={saving || !supplierId || total === 0}
          >
            {saving ? "Applying..." : `Apply to ${total} service${total !== 1 ? "s" : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}













