import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Search, Users } from "lucide-react";
import OperationsLayout from "../components/OperationsLayout";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Separator,
} from "../components/OpsPrimitives";
import { useOperationsBookings } from "../operations.queries";
import { getOpsQueueFilters, saveOpsQueueFilters } from "../operations.storage";
import type { OpsBooking, OpsQueueFilterTab, OpsQueueWorkerResult, PaymentStatus } from "../operations.types";

type RowComponentProps<T> = {
  index: number;
  style: CSSProperties;
} & T;

type SimpleListProps<T> = {
  rowCount: number;
  rowHeight: number;
  rowComponent: React.ComponentType<RowComponentProps<T>>;
  rowProps: T;
  style?: CSSProperties;
};

const List = <T,>({ rowCount, rowHeight, rowComponent: RowComponent, rowProps, style }: SimpleListProps<T>) => {
  const mergedStyle: CSSProperties = {
    overflowY: "auto",
    ...style,
  };

  return (
    <div style={mergedStyle}>
      {Array.from({ length: rowCount }).map((_, index) => (
        <RowComponent key={index} index={index} style={{ height: rowHeight }} {...rowProps} />
      ))}
    </div>
  );
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
  });

const daysUntil = (iso: string) => {
  const now = new Date();
  const target = new Date(iso);
  const diff = target.getTime() - now.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const urgencyBadge = (date: string) => {
  const days = daysUntil(date);
  if (days <= 2) return <Badge className="bg-red-100 text-red-700">Urgent</Badge>;
  if (days <= 7) return <Badge className="bg-orange-100 text-orange-700">Upcoming</Badge>;
  return null;
};

const paymentPill = (status: PaymentStatus) => {
  const map: Record<PaymentStatus, string> = {
    Settled: "bg-green-100 text-green-700",
    Partial: "bg-blue-100 text-blue-700",
    "Action Required": "bg-red-100 text-red-700",
  };
  return <Badge className={map[status]}>{status}</Badge>;
};

const ProgressBar = ({
  value,
  color,
  height = "h-2",
}: {
  value: number;
  color: string;
  height?: string;
}) => (
  <div className={`w-full bg-slate-100 rounded-full ${height}`}>
    <div className={`rounded-full ${height}`} style={{ width: `${Math.min(100, value)}%`, backgroundColor: color }} />
  </div>
);

const bookedColor = "#2563EB";
const voucherWarning = "#F97316";
const voucherReady = "#22C55E";

const filterTabs: OpsQueueFilterTab[] = ["All Active", "Departing This Week", "Action Required", "Completed"];

const BOOKING_ROW_HEIGHT = 116;

type BookingRowData = {
  bookings: OpsBooking[];
};

const BookingRow = ({ index, style, bookings }: RowComponentProps<BookingRowData>) => {
  const booking = bookings[index];
  if (!booking) return null;

  const rowStyle = {
    ...style,
    width: "100%",
  } as CSSProperties;

  const bookedPct = (booking.servicesBooked / booking.servicesTotal) * 100;
  const voucherPct = (booking.vouchersUploaded / booking.servicesTotal) * 100;
  const voucherColor = booking.vouchersUploaded < booking.servicesBooked ? voucherWarning : voucherReady;
  const isGroup = booking.paxCount > 10;

  return (
    <div style={rowStyle} role="row" className="px-4">
      <div className="grid h-full grid-cols-[1.3fr_140px_1fr_1fr_160px_160px] items-center gap-2 border-b border-slate-100 py-3 text-sm hover:bg-slate-50/70">
        <div className="align-top whitespace-nowrap">
          <div className="flex items-center gap-2">
            {isGroup && (
              <Badge className="bg-purple-100 text-purple-700 flex items-center gap-1">
                <Users className="h-3 w-3" />
                Group
              </Badge>
            )}
          </div>
          <div className="font-semibold text-slate-900">{booking.id}</div>
          <div className="text-xs text-slate-600">{booking.clientName}</div>
          <div className="text-[11px] text-slate-500">{booking.paxCount} Pax · {booking.destination}</div>
        </div>

        <div className="align-top whitespace-nowrap">
          <div className="font-medium text-slate-900">{formatDate(booking.travelStartDate)}</div>
          <div className="text-[11px] text-slate-500">{booking.travelDuration}</div>
          <div className="mt-1">{urgencyBadge(booking.travelStartDate)}</div>
        </div>

        <div className="align-top w-full">
          <div className="text-[11px] text-slate-600 mb-1">
            {booking.servicesBooked}/{booking.servicesTotal} Services booked
          </div>
          <ProgressBar value={bookedPct} color={bookedPct === 100 ? "#22C55E" : bookedColor} />
        </div>

        <div className="align-top w-full">
          <div className="text-[11px] text-slate-600 mb-1">
            {booking.vouchersUploaded}/{booking.servicesTotal} Vouchers
          </div>
          <ProgressBar value={voucherPct} color={voucherColor} height="h-1.5" />
        </div>

        <div className="align-top whitespace-nowrap">{paymentPill(booking.supplierPaymentStatus)}</div>

        <div className="align-top text-right">
          <div className="flex justify-end gap-2">
            <Link to={`/admin/operations/bookings/${booking.id}`}>
              <Button size="sm" className="bg-[#FF6A1A] hover:bg-orange-600 text-white text-xs w-full sm:w-auto">
                Manage
              </Button>
            </Link>

            <Button variant="outline" size="icon" className="h-8 w-8 self-end sm:self-auto">
              <Eye className="h-4 w-4 text-slate-600" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function OperationsQueuePage() {
  const { data: bookings = [] } = useOperationsBookings();
  const [tab, setTab] = useState<OpsQueueFilterTab>("All Active");
  const [search, setSearch] = useState("");
  const [agent, setAgent] = useState<string>("all");
  const [payment, setPayment] = useState<PaymentStatus | "all">("all");
  const [filteredIds, setFilteredIds] = useState<string[]>([]);
  const [urgentCount, setUrgentCount] = useState(0);
  const [missingVouchers, setMissingVouchers] = useState(0);
  const [fullyReady, setFullyReady] = useState(0);
  const [workerFailed, setWorkerFailed] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);

  const computeSync = (source: OpsBooking[]) => {
    const nowMs = Date.now();
    const q = search.trim().toLowerCase();
    const nextFilteredIds: string[] = [];

    let nextUrgent = 0;
    let nextMissing = 0;
    let nextReady = 0;

    for (const booking of source) {
      const travelDays = Math.floor((new Date(booking.travelStartDate).getTime() - nowMs) / (1000 * 60 * 60 * 24));
      if (travelDays <= 2) nextUrgent += 1;
      if (booking.vouchersUploaded < booking.servicesBooked) nextMissing += 1;
      if (booking.servicesBooked === booking.servicesTotal && booking.vouchersUploaded === booking.servicesTotal) nextReady += 1;

      if (q) {
        const id = booking.id.toLowerCase();
        const client = booking.clientName.toLowerCase();
        const destination = booking.destination.toLowerCase();
        if (!id.includes(q) && !client.includes(q) && !destination.includes(q)) {
          continue;
        }
      }
      if (agent !== "all" && booking.agentName !== agent) continue;
      if (payment !== "all" && booking.supplierPaymentStatus !== payment) continue;
      if (tab === "Departing This Week" && travelDays > 7) continue;
      if (tab === "Action Required" && booking.supplierPaymentStatus !== "Action Required") continue;
      if (tab === "Completed" && (booking.servicesBooked < booking.servicesTotal || booking.vouchersUploaded < booking.servicesTotal)) continue;

      nextFilteredIds.push(booking.id);
    }

    setFilteredIds(nextFilteredIds);
    setUrgentCount(nextUrgent);
    setMissingVouchers(nextMissing);
    setFullyReady(nextReady);
  };

  useEffect(() => {
    let isMounted = true;
    getOpsQueueFilters().then((saved) => {
      if (!saved || !isMounted) return;
      setTab((saved.tab as OpsQueueFilterTab) || "All Active");
      setSearch(saved.search || "");
      setAgent(saved.agent || "all");
      setPayment((saved.payment as PaymentStatus | "all") || "all");
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    saveOpsQueueFilters({ tab, search, agent, payment });
  }, [tab, search, agent, payment, bookings]);

  useEffect(() => {
    const worker = new Worker(new URL("../workers/operationsQueue.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<OpsQueueWorkerResult>) => {
      if (event.data.requestId !== requestIdRef.current) return;
      setFilteredIds(event.data.filteredIds);
      setUrgentCount(event.data.urgentCount);
      setMissingVouchers(event.data.missingVouchers);
      setFullyReady(event.data.fullyReady);
    };

    worker.onerror = () => {
      setWorkerFailed(true);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const nextRequestId = requestIdRef.current + 1;
    requestIdRef.current = nextRequestId;
    if (workerFailed || !workerRef.current) {
      computeSync(bookings);
      return;
    }

    workerRef.current.postMessage({
      requestId: nextRequestId,
      bookings,
      filters: { tab, search, agent, payment },
    });
  }, [bookings, tab, search, agent, payment, workerFailed]);

  const bookingMap = useMemo(() => new Map(bookings.map((booking) => [booking.id, booking])), [bookings]);
  const filtered = useMemo(() => {
    return filteredIds.map((id) => bookingMap.get(id)).filter(Boolean) as OpsBooking[];
  }, [filteredIds, bookingMap]);

  const listHeight = Math.min(560, Math.max(BOOKING_ROW_HEIGHT, filtered.length * BOOKING_ROW_HEIGHT));

  return (
    <OperationsLayout>
      <div className="space-y-4 pt-4">
        <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-900">Operations Queue</h1>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-red-600 font-semibold">🔥 Urgent (48h): {urgentCount}</span>
                <span className="text-orange-600 font-semibold">📄 Missing vouchers: {missingVouchers}</span>
                <span className="text-green-600 font-semibold">✅ Fully ready: {fullyReady}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Track itinerary fulfillment, vouchers, and upcoming departures.
            </p>
          </div>
        </header>

        <Card className="rounded-2xl shadow-sm border-slate-200 sticky top-0 lg:top-4 z-10">
          <CardContent className="p-3 flex flex-col lg:flex-row gap-3">
            <div className="flex gap-2 overflow-x-auto whitespace-nowrap">
              {filterTabs.map((t) => (
                <Button
                  key={t}
                  variant={tab === t ? "default" : "outline"}
                  size="sm"
                  className={`text-xs ${tab === t ? "bg-[#FF6A1A] hover:bg-orange-600 text-white" : ""}`}
                  onClick={() => setTab(t)}
                >
                  {t}
                </Button>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:ml-auto w-full lg:w-auto">
              <div className="relative w-full lg:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-2 top-2.5" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Booking Ref, Client, or Destination..."
                  className="pl-8 h-9 w-full text-xs"
                />
              </div>

              <Select
                className="h-9 w-full lg:w-auto rounded-md border border-slate-200 bg-white px-2 text-xs"
                value={agent}
                onChange={(e) => setAgent(e.target.value)}
              >
                <option value="all">All agents</option>
                <option value="Rahul Sales">Rahul Sales</option>
                <option value="Neha Ops">Neha Ops</option>
                <option value="Alex Ops">Alex Ops</option>
              </Select>

              <Select
                className="h-9 w-full lg:w-auto rounded-md border border-slate-200 bg-white px-2 text-xs"
                value={payment}
                onChange={(e) => setPayment(e.target.value as PaymentStatus | "all")}
              >
                <option value="all">All payment status</option>
                <option value="Settled">Settled</option>
                <option value="Partial">Partial</option>
                <option value="Action Required">Action Required</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-slate-200">
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-sm font-semibold text-slate-900">Ops bookings</CardTitle>
            <p className="text-xs text-slate-500">Booked vs vouchers vs payments.</p>
          </CardHeader>

          <Separator />

          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[900px]" role="table" aria-label="Ops bookings">
                <div className="grid grid-cols-[1.3fr_140px_1fr_1fr_160px_160px] items-center gap-2 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600">
                  <div className="whitespace-nowrap">Booking / Client</div>
                  <div className="whitespace-nowrap">Departure</div>
                  <div className="whitespace-nowrap">Fulfillment</div>
                  <div className="whitespace-nowrap">Documentation</div>
                  <div className="whitespace-nowrap">Supplier finance</div>
                  <div className="text-right whitespace-nowrap">Actions</div>
                </div>

                {filtered.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-slate-500">No bookings found for current filters.</div>
                ) : (
                  <List
                    rowCount={filtered.length}
                    rowHeight={BOOKING_ROW_HEIGHT}
                    rowComponent={BookingRow}
                    rowProps={{ bookings: filtered }}
                    overscanCount={6}
                    style={{ height: listHeight }}
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </OperationsLayout>
  );
}
