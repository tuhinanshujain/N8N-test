import type { OpsBooking, OpsQueueWorkerRequest, OpsQueueWorkerResult } from "../operations.types";

const daysUntil = (iso: string, nowMs: number) => {
  const targetMs = new Date(iso).getTime();
  const diff = targetMs - nowMs;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const matchesFilters = (
  booking: OpsBooking,
  filters: OpsQueueWorkerRequest["filters"],
  normalizedSearch: string,
  nowMs: number
) => {
  if (normalizedSearch) {
    const id = booking.id.toLowerCase();
    const client = booking.clientName.toLowerCase();
    const destination = booking.destination.toLowerCase();
    if (!id.includes(normalizedSearch) && !client.includes(normalizedSearch) && !destination.includes(normalizedSearch)) {
      return false;
    }
  }

  if (filters.agent !== "all" && booking.agentName !== filters.agent) return false;
  if (filters.payment !== "all" && booking.supplierPaymentStatus !== filters.payment) return false;
  if (filters.tab === "Departing This Week" && daysUntil(booking.travelStartDate, nowMs) > 7) return false;
  if (filters.tab === "Action Required" && booking.supplierPaymentStatus !== "Action Required") return false;
  if (filters.tab === "Completed" && (booking.servicesBooked < booking.servicesTotal || booking.vouchersUploaded < booking.servicesTotal)) return false;

  return true;
};

self.onmessage = (event: MessageEvent<OpsQueueWorkerRequest>) => {
  const payload = event.data;
  if (!payload) return;

  const nowMs = Date.now();
  const normalizedSearch = payload.filters.search.trim().toLowerCase();
  const filteredIds: string[] = [];

  let urgentCount = 0;
  let missingVouchers = 0;
  let fullyReady = 0;

  for (const booking of payload.bookings) {
    if (daysUntil(booking.travelStartDate, nowMs) <= 2) urgentCount += 1;
    if (booking.vouchersUploaded < booking.servicesBooked) missingVouchers += 1;
    if (booking.servicesBooked === booking.servicesTotal && booking.vouchersUploaded === booking.servicesTotal) fullyReady += 1;

    if (matchesFilters(booking, payload.filters, normalizedSearch, nowMs)) {
      filteredIds.push(booking.id);
    }
  }

  const result: OpsQueueWorkerResult = {
    requestId: payload.requestId,
    filteredIds,
    urgentCount,
    missingVouchers,
    fullyReady,
  };

  postMessage(result);
};
