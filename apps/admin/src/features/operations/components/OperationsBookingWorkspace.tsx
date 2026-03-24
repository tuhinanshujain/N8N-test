import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Icons } from "../../Icons";
import OperationsTabs from "./OperationsTabs";
import { mockGetOperationsBooking, OperationsBooking } from "../../mockOperationsData";
import { OpsOverviewTab } from "./OpsOverviewTab";
import { OpsServicesTab } from "./OpsServicesTab";
import { OpsVouchersTab } from "./OpsVouchersTab";
import { OpsVendorCostsTab } from "./OpsVendorCostsTab";
import { OpsSuppliersTab } from "./OpsSuppliersTab";
import { OpsNotesTab } from "./OpsNotesTab";

interface OperationsBookingWorkspaceProps {
  bookingId?: string;
}

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

const formatRange = (start: string, end: string) => `${formatDate(start)} - ${formatDate(end)}`;

type OpsTabKey = "overview" | "services" | "vouchers" | "costs" | "suppliers" | "notes";

export const OperationsBookingWorkspace: React.FC<OperationsBookingWorkspaceProps> = ({ bookingId }) => {
  const params = useParams();
  const navigate = useNavigate();
  const effectiveId = bookingId || (params as any)?.bookingId;
  const [booking, setBooking] = useState<OperationsBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OpsTabKey>("overview");
  const [pendingScrollServiceId, setPendingScrollServiceId] = useState<string | null>(null);
  const [servicesSupplierFilter, setServicesSupplierFilter] = useState<string | null>(null);
  const [highlightedServiceIds, setHighlightedServiceIds] = useState<string[]>([]);

  useEffect(() => {
    if (!effectiveId) return;
    setLoading(true);
    mockGetOperationsBooking(effectiveId)
      .then((data) => setBooking(data ?? null))
      .finally(() => setLoading(false));
  }, [effectiveId]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!booking) {
    return (
      <div className="p-6 space-y-3">
        <p className="text-sm font-semibold text-gray-900">Booking not found.</p>
        <button
          onClick={() => navigate("/operations/bookings")}
          className="px-3 py-1.5 text-sm font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          Back to bookings
        </button>
      </div>
    );
  }

  const progressPct = Math.round((booking.bookedServices / booking.totalServices) * 100);
  const bookingCode = booking.proposalId || booking.id;

  return (
    <div className="px-6 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Icons.Home size={14} />
            <span>Home</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Operations</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Bookings</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">{bookingCode}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Operations - {booking.title}</h1>
        </div>
      </div>

      <OperationsTabs active="bookings" />

      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-col gap-4 md:flex-row md:justify-between md:items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-lg font-semibold text-gray-900">{booking.title}</h1>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full border border-gray-200 text-gray-700">
              {booking.opsStatus.replace("_", " ")}
            </span>
            <span className="text-xs text-gray-500">Booking ID: {bookingCode}</span>
          </div>
          <p className="text-xs text-gray-600">
            {booking.clientName} {"\u00b7"} {booking.destination} {"\u00b7"} {formatRange(booking.travelStart, booking.travelEnd)} {"\u00b7"} {booking.paxSummary}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-20">Progress</span>
            <div className="flex-1">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <span className="text-xs text-gray-500">
              {booking.bookedServices}/{booking.totalServices} booked
            </span>
          </div>
        </div>

        <div className="space-y-2 md:text-right">
          <div className="text-xs text-gray-600 text-left md:text-right">
            <p>
              Missing vouchers: <span className="font-medium text-amber-600">{booking.missingVouchers}</span>
            </p>
            <p>
              Overdue vendor payments: <span className="font-medium text-red-600">{booking.overduePayments}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 md:justify-end flex-wrap">
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={() => navigate(`/itineraries/${encodeURIComponent(bookingCode)}`)}
            >
              View itinerary
            </button>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              onClick={() => navigate("/operations/bookings")}
            >
              Back to bookings
            </button>
            <button className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600">
              Export ops sheet
            </button>
          </div>
          <p className="text-[11px] text-gray-500">
            Last updated {formatDate(booking.lastUpdated)} {"\u00b7"} Ops: {booking.opsOwner}
          </p>
        </div>
      </div>

      <div className="border-b border-slate-200 overflow-x-auto">
        <nav className="-mb-px flex flex-nowrap gap-4 text-sm">
          {[
            { id: "overview", label: "Overview & progress" },
            { id: "services", label: "Services & bookings" },
            { id: "vouchers", label: "Vouchers & tickets" },
            { id: "costs", label: "Vendor costs & payments" },
            { id: "suppliers", label: "Suppliers & contacts" },
            { id: "notes", label: "Notes & activity log" }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`pb-2 border-b-2 -mb-px px-1 transition ${
                activeTab === tab.id
                  ? "border-orange-500 text-orange-600 font-medium"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
              onClick={() => setActiveTab(tab.id as any)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-4">
        {activeTab === "overview" && (
          <OpsOverviewTab
            booking={booking}
            services={booking.services}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onJumpToService={(serviceId) => {
              setActiveTab("services");
              setPendingScrollServiceId(serviceId);
            }}
          />
        )}
        {activeTab === "services" && (
          <OpsServicesTab
            booking={booking}
            pendingScrollServiceId={pendingScrollServiceId}
            supplierFilter={servicesSupplierFilter}
            highlightedServiceIds={highlightedServiceIds}
            onServiceUpdated={(updatedService) =>
              setBooking((prev) =>
                !prev
                  ? prev
                  : (() => {
                      const nextServices = prev.services.map((s) => (s.id === updatedService.id ? updatedService : s));
                    return {
                      ...prev,
                      services: nextServices,
                      totalServices: nextServices.length,
                      bookedServices: nextServices.filter((s) => s.serviceStatus === "booked").length,
                      missingVouchers: nextServices.filter((s) => s.serviceStatus === "booked" && !s.hasVoucher).length,
                      overduePayments: nextServices.filter((s) => s.hasVendorPaymentIssue).length
                    };
                  })()
              )
            }
          />
        )}
        {activeTab === "vouchers" && (
          <OpsVouchersTab
            booking={booking}
            onServiceUpdated={(updatedService) =>
              setBooking((prev) =>
                !prev
                  ? prev
                  : {
                      ...prev,
                      services: prev.services.map((s) => (s.id === updatedService.id ? updatedService : s)),
                      totalServices: prev.services.length,
                      bookedServices: prev.services.filter((s) => s.serviceStatus === "booked").length,
                      missingVouchers: prev.services.filter((s) => s.serviceStatus === "booked" && !s.hasVoucher).length,
                      overduePayments: prev.services.filter((s) => s.hasVendorPaymentIssue).length
                    }
              )
            }
            onJumpToService={(serviceId) => {
              setActiveTab("services");
              setPendingScrollServiceId(serviceId);
              setHighlightedServiceIds([serviceId]);
            }}
          />
        )}
        {activeTab === "costs" && (
          <OpsVendorCostsTab
            booking={booking}
            onViewServicesForSupplier={(supplierId) => {
              setActiveTab("services");
              setPendingScrollServiceId(null);
              setServicesSupplierFilter(supplierId);
              const ids = booking.services.filter((s) => s.supplierId === supplierId).map((s) => s.id);
              setHighlightedServiceIds(ids);
            }}
            onViewInvoicesForSupplier={() => {
              setActiveTab("costs");
            }}
          />
        )}
        {activeTab === "suppliers" && (
          <OpsSuppliersTab
            booking={booking}
            onViewServicesInBooking={(supplierId) => {
              setActiveTab("services");
              setPendingScrollServiceId(null);
              setServicesSupplierFilter(supplierId);
              const ids = booking.services.filter((s) => s.supplierId === supplierId).map((s) => s.id);
              setHighlightedServiceIds(ids);
            }}
            onOpenSupplierWorkload={() => {
              navigate("/operations/supplier-workload");
            }}
          />
        )}
        {activeTab === "notes" && <OpsNotesTab booking={booking} />}
      </div>
    </div>
  );
};

export default OperationsBookingWorkspace;
