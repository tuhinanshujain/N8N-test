import React, { useMemo, useState } from "react";
import {
  Calendar,
  Download,
  Edit,
  FileText,
  Mail,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Eye,
} from "lucide-react";
import CreateInvoiceDrawer from "../invoices/CreateInvoiceDrawer";

type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Draft" | "Partially Paid";

interface Invoice {
  id: string;
  bookingRef: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  balance: number;
  status: InvoiceStatus;
  paymentMode?: string;
}

const mockInvoices: Invoice[] = [
  {
    id: "INV-2025-001",
    bookingRef: "BKG-9821",
    clientName: "Farhan Rangrez",
    issueDate: "Dec 01, 2025",
    dueDate: "Dec 15, 2025",
    amount: 45000,
    balance: 0,
    status: "Paid",
    paymentMode: "Bank Transfer",
  },
  {
    id: "INV-2025-002",
    bookingRef: "BKG-9822",
    clientName: "Sarah Smith",
    issueDate: "Dec 02, 2025",
    dueDate: "Dec 16, 2025",
    amount: 52000,
    balance: 12000,
    status: "Partially Paid",
    paymentMode: "Credit Card",
  },
  {
    id: "INV-2025-003",
    bookingRef: "BKG-9823",
    clientName: "Ahmed Khan",
    issueDate: "Dec 03, 2025",
    dueDate: "Dec 10, 2025",
    amount: 31000,
    balance: 31000,
    status: "Pending",
  },
  {
    id: "INV-2025-004",
    bookingRef: "BKG-9824",
    clientName: "Priya Patel",
    issueDate: "Nov 28, 2025",
    dueDate: "Dec 05, 2025",
    amount: 27500,
    balance: 27500,
    status: "Overdue",
    paymentMode: "Bank Transfer",
  },
  {
    id: "INV-2025-005",
    bookingRef: "BKG-9825",
    clientName: "Michael Chen",
    issueDate: "Dec 04, 2025",
    dueDate: "Dec 20, 2025",
    amount: 64000,
    balance: 0,
    status: "Paid",
    paymentMode: "UPI",
  },
  {
    id: "INV-2025-006",
    bookingRef: "BKG-9826",
    clientName: "Alex Morgan",
    issueDate: "Dec 06, 2025",
    dueDate: "Dec 22, 2025",
    amount: 39000,
    balance: 39000,
    status: "Draft",
  },
  {
    id: "INV-2025-007",
    bookingRef: "BKG-9827",
    clientName: "Neha Gupta",
    issueDate: "Nov 30, 2025",
    dueDate: "Dec 12, 2025",
    amount: 52000,
    balance: 22000,
    status: "Partially Paid",
    paymentMode: "Bank Transfer",
  },
  {
    id: "INV-2025-008",
    bookingRef: "BKG-9828",
    clientName: "Akshay Rao",
    issueDate: "Dec 07, 2025",
    dueDate: "Dec 18, 2025",
    amount: 28500,
    balance: 28500,
    status: "Pending",
    paymentMode: "Cash",
  },
  {
    id: "INV-2025-009",
    bookingRef: "BKG-9829",
    clientName: "Lisa Thompson",
    issueDate: "Nov 25, 2025",
    dueDate: "Dec 04, 2025",
    amount: 47000,
    balance: 47000,
    status: "Overdue",
    paymentMode: "Bank Transfer",
  },
  {
    id: "INV-2025-010",
    bookingRef: "BKG-9830",
    clientName: "David Rodriguez",
    issueDate: "Dec 08, 2025",
    dueDate: "Dec 25, 2025",
    amount: 33000,
    balance: 0,
    status: "Paid",
    paymentMode: "Credit Card",
  },
];

const statusBadgeClass = (status: InvoiceStatus) => {
  switch (status) {
    case "Paid":
      return "bg-green-100 text-green-700";
    case "Overdue":
      return "bg-red-100 text-red-700";
    case "Partially Paid":
      return "bg-blue-100 text-blue-700";
    case "Pending":
      return "bg-amber-100 text-amber-700";
    case "Draft":
    default:
      return "bg-slate-100 text-slate-700";
  }
};

const currency = (amount: number, currencyCode = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode }).format(amount);

const InvoiceStatusBadge = ({ status }: { status: InvoiceStatus }) => (
  <span className={`rounded-full px-2 py-[3px] text-[11px] font-semibold ${statusBadgeClass(status)}`}>{status}</span>
);

type DateFilter = "all" | "today" | "7d" | "30d" | "custom";

const AccountsInvoicesPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>("All");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dateRangeFilter, setDateRangeFilter] = useState<DateFilter>("all");
  const [customDateRange, setCustomDateRange] = useState<{
    from?: string;
    to?: string;
  }>({});
  const [openRow, setOpenRow] = useState<number | null>(null);

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setDateRangeFilter("all");
    setCustomDateRange({});
  };

  const filteredInvoices = useMemo(() => {
    return mockInvoices.filter((inv) => {
      if (statusFilter !== "All" && inv.status !== statusFilter) return false;
      if (
        search &&
        !inv.clientName.toLowerCase().includes(search.toLowerCase()) &&
        !inv.id.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">All invoices</h1>
          <p className="text-xs text-muted-foreground">Manage and track client invoices, payments, and outstanding balances.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm"
          >
            <option value="All">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Draft">Draft</option>
          </select>

          <select
            value={dateRangeFilter}
            onChange={(e) => setDateRangeFilter(e.target.value as DateFilter)}
            className="h-8 w-[150px] border border-slate-200 rounded-lg px-2"
          >
            <option value="all">All time</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="custom">Custom…</option>
          </select>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client or invoice #..."
            className="h-8 w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-300 focus:outline-none"
          />

          {dateRangeFilter === "custom" && (
            <>
              <input
                type="date"
                className="h-8 text-xs border border-slate-200 rounded-lg px-2"
                value={customDateRange.from || ""}
                onChange={(e) =>
                  setCustomDateRange((prev) => ({ ...prev, from: e.target.value }))
                }
              />
              <input
                type="date"
                className="h-8 text-xs border border-slate-200 rounded-lg px-2"
                value={customDateRange.to || ""}
                onChange={(e) =>
                  setCustomDateRange((prev) => ({ ...prev, to: e.target.value }))
                }
              />
            </>
          )}

          <button
            className="h-8 px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={resetFilters}
          >
            Reset
          </button>

          <button className="h-8 p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600">
            <FileText className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="h-8 inline-flex items-center gap-2 rounded-lg bg-[#FF6A1A] px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
          >
            <Plus className="h-4 w-4" />
            Create Invoice
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="border-b border-slate-100 py-3 text-[12px] text-muted-foreground">
          Showing {filteredInvoices.length} of {mockInvoices.length} invoices
        </div>

        {filteredInvoices.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-muted-foreground">
            <FileText className="h-8 w-8 text-slate-400" />
            <p className="text-sm font-semibold text-slate-800">No invoices found</p>
            <p className="text-xs text-muted-foreground">Create your first invoice to get started.</p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-[#FF6A1A] px-3 py-2 text-xs font-semibold text-white hover:bg-orange-700"
            >
              <Plus className="h-4 w-4" />
              Create invoice
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2 text-left font-semibold">Invoice #</th>
                  <th className="px-4 py-2 text-left font-semibold">Status</th>
                  <th className="px-4 py-2 text-left font-semibold">Client</th>
                  <th className="px-4 py-2 text-left font-semibold">Dates</th>
                  <th className="px-4 py-2 text-right font-semibold">Amount</th>
                  <th className="px-4 py-2 text-right font-semibold">Balance</th>
                  <th className="px-4 py-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv, index) => (
                  <tr key={inv.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2 font-semibold text-slate-800">
                      <a href={`/admin/accounts/invoices/${inv.id}`} className="hover:underline">
                        {inv.id}
                      </a>
                    </td>
                    <td className="px-4 py-2">
                      <InvoiceStatusBadge status={inv.status} />
                    </td>
                    <td className="px-4 py-2">
                      <p className="font-medium text-slate-800">{inv.clientName}</p>
                      <p className="text-[11px] text-muted-foreground">{inv.bookingRef}</p>
                    </td>
                    <td className="px-4 py-2 text-[11px] text-slate-700">
                      <p>Issued: {inv.issueDate}</p>
                      <p className="text-muted-foreground">Due: {inv.dueDate}</p>
                    </td>
                    <td className="px-4 py-2 text-right font-semibold text-slate-800">
                      {currency(inv.amount)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {inv.balance === 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-[3px] text-[11px] font-semibold text-green-700">
                          <span role="img" aria-label="cleared">
                            ✅
                          </span>
                          Cleared
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700">{currency(inv.balance)}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="relative inline-block text-left">
                        <button
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                          onClick={() => setOpenRow(openRow === index ? null : index)}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                        {/* Static menu for mock UI */}
                        {openRow === index && (
                          <div className="absolute right-0 mt-2 w-44 origin-top-right rounded-lg border border-slate-200 bg-white shadow-lg ring-1 ring-black/5 z-50">
                            <button className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-700 hover:bg-slate-50">
                              <Eye className="h-4 w-4" /> View Details
                            </button>
                            <button className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-700 hover:bg-slate-50">
                              <Edit className="h-4 w-4" /> Edit Invoice
                            </button>
                            <button className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-700 hover:bg-slate-50">
                              <Download className="h-4 w-4" /> Download PDF
                            </button>
                            {(inv.status === "Overdue" || inv.status === "Pending") && (
                              <button className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-slate-700 hover:bg-slate-50">
                                <Mail className="h-4 w-4" /> Send Reminder
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateInvoiceDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
};

export default AccountsInvoicesPage;
