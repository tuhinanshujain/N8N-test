import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import { VirtualList } from "../../settings/components/VirtualList";
import {
  AccountsTransaction,
  TransactionMode,
  TransactionType,
  useMockAccountsTransactions,
} from "../../mockAccountsTransactions";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

type TypeFilter = "all" | TransactionType;
type ModeFilter = "all" | TransactionMode;
type RoleFilter = "all" | "clients" | "suppliers";
type DateFilter = "all" | "today" | "7d" | "30d" | "custom";

const IconButton: React.FC<{ label: string; onClick: () => void }> = ({
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500"
  >
    <Icons.Search size={14} />
  </button>
);

const exportTransactionsToCsv = async (rows: AccountsTransaction[]) => {
  const workerSource = `
    const csvEscape = (value) => {
      const str = String(value ?? "");
      return "\\"" + str.replace(/"/g, "\\"\\"") + "\\"" ;
    };

    self.onmessage = (event) => {
      const data = event.data || {};
      const rows = Array.isArray(data.rows) ? data.rows : [];
      const header = ["id","date","type","label","clientName","supplierName","bookingId","mode","amount","reference","note"];
      const csvRows = rows.map((r) => ([
        r.id,
        r.date,
        r.type,
        r.label || "",
        r.clientName || "",
        r.supplierName || "",
        r.bookingId || "",
        r.mode || "",
        r.amount ?? "",
        r.reference || "",
        r.note || ""
      ]));
      const csv = [header.join(","), ...csvRows.map((r) => r.map(csvEscape).join(","))].join("\\n");
      self.postMessage({ csv });
    };
  `;

  const { csv } = await new Promise<{ csv: string }>((resolve, reject) => {
    const blob = new Blob([workerSource], { type: "application/javascript" });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    worker.onmessage = (event) => {
      resolve(event.data as { csv: string });
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.onerror = (error) => {
      reject(error);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    worker.postMessage({ rows });
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "accounts-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
};

export const AccountsTransactionsPage: React.FC = () => {
  const router = useNavigate();
  const transactions = useMockAccountsTransactions();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [dateRangeFilter, setDateRangeFilter] = useState<DateFilter>("all");
  const [customDateRange, setCustomDateRange] = useState<{
    from?: string;
    to?: string;
  }>({});
  const [search, setSearch] = useState("");

  const now = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;

  const isWithinPresetRange = (dateStr: string, range: DateFilter) => {
    if (range === "all") return true;
    const d = new Date(dateStr);
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    if (range === "today") return d >= startOfToday;
    if (range === "7d") return d >= new Date(now.getTime() - 7 * msPerDay);
    if (range === "30d") return d >= new Date(now.getTime() - 30 * msPerDay);
    return true;
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (roleFilter === "clients" && !tx.clientId) return false;
      if (roleFilter === "suppliers" && !tx.supplierId) return false;
      if (modeFilter !== "all" && tx.mode !== modeFilter) return false;

      const d = new Date(tx.date);
      if (dateRangeFilter === "custom") {
        if (customDateRange.from && d < new Date(customDateRange.from))
          return false;
        if (customDateRange.to) {
          const toDate = new Date(customDateRange.to);
          toDate.setHours(23, 59, 59, 999);
          if (d > toDate) return false;
        }
      } else {
        if (!isWithinPresetRange(tx.date, dateRangeFilter)) return false;
      }

      const q = search.trim().toLowerCase();
      if (q) {
        const str = [
          tx.id,
          tx.label,
          tx.clientName,
          tx.supplierName,
          tx.bookingId,
          tx.reference,
          tx.note,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!str.includes(q)) return false;
      }
      return true;
    });
  }, [
    transactions,
    typeFilter,
    roleFilter,
    modeFilter,
    dateRangeFilter,
    customDateRange,
    search,
  ]);

  const resetFilters = () => {
    setTypeFilter("all");
    setModeFilter("all");
    setRoleFilter("all");
    setDateRangeFilter("30d");
    setCustomDateRange({});
    setSearch("");
  };

  const shouldVirtualize = filteredTransactions.length > 180;
  const rowHeight = 76;
  const listHeight = Math.min(
    650,
    Math.max(240, filteredTransactions.length * rowHeight)
  );

  const renderVirtualRow = (tx: AccountsTransaction) => {
    return (
      <div
        className="h-full grid grid-cols-[180px_240px_240px_160px_160px_140px_220px_120px] items-start px-4 py-3 text-sm border-t border-slate-100 hover:bg-slate-50/60 transition-colors [&>div]:pr-4"
      >
        <div className="align-top text-sm">
          <div className="font-medium">{new Date(tx.date).toLocaleDateString()}</div>
          <div className="text-muted-foreground">
            {new Date(tx.date).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
        <div className="align-top">
          <div className="flex items-center gap-1 text-sm">
            <span>
              {tx.type === "client-receipt" && "⬆️"}
              {tx.type === "vendor-payment" && "⬇️"}
              {tx.type === "expense" && "💸"}
              {tx.type === "adjustment" && "⚙️"}
            </span>
            <span className="font-medium">
              {tx.type === "client-receipt" && "Client receipt"}
              {tx.type === "vendor-payment" && "Vendor payment"}
              {tx.type === "expense" && "Expense"}
              {tx.type === "adjustment" && "Adjustment"}
            </span>
          </div>
          <div className="text-sm text-muted-foreground truncate max-w-[220px]">
            {tx.label}
          </div>
        </div>
        <div className="align-top text-sm">
          {tx.clientId && (
            <button
              type="button"
              className="block hover:underline"
              onClick={() => router(`/clients/${encodeURIComponent(tx.clientId!)}`)}
            >
              👤 {tx.clientName}
            </button>
          )}
          {tx.supplierId && (
            <button
              type="button"
              className="block hover:underline"
              onClick={() =>
                router(`/operations/suppliers/${encodeURIComponent(tx.supplierId!)}`)
              }
            >
              🏢 {tx.supplierName}
            </button>
          )}
          {!tx.clientId && !tx.supplierId && (
            <span className="text-sm text-muted-foreground">N/A</span>
          )}
        </div>
        <div className="align-top text-sm">
          {tx.bookingId ? (
            <button
              type="button"
              className="hover:underline"
              onClick={() =>
                router(`/operations/bookings/${encodeURIComponent(tx.bookingId)}`)
              }
            >
              🧾 {tx.bookingId}
            </button>
          ) : (
            <span className="text-sm text-muted-foreground">Not linked</span>
          )}
        </div>
        <div className="align-top text-sm">
          {tx.mode === "bank-transfer" && "🏦 Bank transfer"}
          {tx.mode === "cash" && "💵 Cash"}
          {tx.mode === "card" && "💳 Card"}
          {tx.mode === "upi" && "📲 UPI"}
          {tx.mode === "other" && "Other"}
        </div>
        <div className="align-top text-right">
          <div className="text-sm font-semibold">
            {tx.currency} {tx.amount.toLocaleString()}
          </div>
        </div>
        <div className="align-top text-sm text-muted-foreground">
          {tx.reference || <span className="text-slate-400">—</span>}
        </div>
        <div className="align-top">
          <div className="flex justify-end gap-2 text-slate-400">
            <IconButton
              label="View details"
              onClick={() => console.log("Open transaction detail drawer for", tx.id)}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">All transactions</h1>
            <p className="text-xs text-muted-foreground">
              Unified log of client receipts, vendor payments and expenses.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
              className="h-8 w-[150px] border border-slate-200 rounded-lg px-2"
            >
              <option value="all">All types</option>
              <option value="client-receipt">Client receipts</option>
              <option value="vendor-payment">Vendor payments</option>
              <option value="expense">Expenses</option>
              <option value="adjustment">Adjustments</option>
            </select>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
              className="h-8 w-[140px] border border-slate-200 rounded-lg px-2"
            >
              <option value="all">All parties</option>
              <option value="clients">Clients only</option>
              <option value="suppliers">Suppliers only</option>
            </select>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as ModeFilter)}
              className="h-8 w-[140px] border border-slate-200 rounded-lg px-2"
            >
              <option value="all">All modes</option>
              <option value="bank-transfer">Bank transfer</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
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

            {dateRangeFilter === "custom" && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="h-8 text-xs border border-slate-200 rounded-lg px-2"
                  value={customDateRange.from || ""}
                  onChange={(e) =>
                    setCustomDateRange((prev) => ({ ...prev, from: e.target.value }))
                  }
                />
                <span className="text-[10px] text-muted-foreground">to</span>
                <input
                  type="date"
                  className="h-8 text-xs border border-slate-200 rounded-lg px-2"
                  value={customDateRange.to || ""}
                  onChange={(e) =>
                    setCustomDateRange((prev) => ({ ...prev, to: e.target.value }))
                  }
                />
              </div>
            )}

            <button
              className="px-3 py-1.5 text-[11px] font-semibold bg-[#FF6A1A] text-white border border-orange-600 rounded-lg hover:bg-orange-700"
              onClick={() => router("/admin/accounts/new")}
            >
              New Transaction
            </button>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <div className="relative">
            <Icons.Search size={14} className="absolute left-2.5 top-2 text-slate-400" />
            <input
              className="h-8 w-[220px] text-xs border border-slate-200 rounded-lg pl-7 pr-2"
              placeholder="Search by label, party, booking, ref…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 py-2 text-[11px] text-muted-foreground">
          <span>
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </span>
          <button
            className="px-2 h-7 text-[10px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => exportTransactionsToCsv(filteredTransactions)}
          >
            Export
          </button>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-8 text-center text-[11px] text-muted-foreground">
            No transactions found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            {shouldVirtualize ? (
              <div className="min-w-[1460px]">
                <div className="grid grid-cols-[180px_240px_240px_160px_160px_140px_220px_120px] bg-slate-50 text-slate-500 px-4 py-3 text-xs font-medium [&>div]:pr-4">
                  <div>Date</div>
                  <div>Type</div>
                  <div>Client / Supplier</div>
                  <div>Booking</div>
                  <div>Mode</div>
                  <div className="text-right">Amount</div>
                  <div>Reference</div>
                  <div className="text-right pr-0">Actions</div>
                </div>
                <VirtualList
                  className="overflow-y-auto overflow-x-hidden"
                  height={listHeight}
                  items={filteredTransactions}
                  rowHeight={rowHeight}
                  renderRow={(tx) => renderVirtualRow(tx)}
                />
              </div>
            ) : (
              <table className="min-w-full border-collapse text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Client / Supplier</th>
                  <th className="px-4 py-3 text-left font-medium">Booking</th>
                  <th className="px-4 py-3 text-left font-medium">Mode</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Reference</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-4 py-3 align-top text-sm">
                      <div className="font-medium">
                        {new Date(tx.date).toLocaleDateString()}
                      </div>
                      <div className="text-muted-foreground">
                        {new Date(tx.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-1 text-sm">
                        <span>
                          {tx.type === "client-receipt" && "⬆️"}
                          {tx.type === "vendor-payment" && "⬇️"}
                          {tx.type === "expense" && "💸"}
                          {tx.type === "adjustment" && "⚙️"}
                        </span>
                        <span className="font-medium">
                          {tx.type === "client-receipt" && "Client receipt"}
                          {tx.type === "vendor-payment" && "Vendor payment"}
                          {tx.type === "expense" && "Expense"}
                          {tx.type === "adjustment" && "Adjustment"}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground truncate max-w-[220px]">
                        {tx.label}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-sm">
                      {tx.clientId && (
                        <button
                          type="button"
                          className="block hover:underline"
                          onClick={() =>
                            router(`/clients/${encodeURIComponent(tx.clientId!)}`)
                          }
                        >
                          👤 {tx.clientName}
                        </button>
                      )}
                      {tx.supplierId && (
                        <button
                          type="button"
                          className="block hover:underline"
                          onClick={() =>
                            router(
                              `/operations/suppliers/${encodeURIComponent(
                                tx.supplierId!
                              )}`
                            )
                          }
                        >
                          🏢 {tx.supplierName}
                        </button>
                      )}
                      {!tx.clientId && !tx.supplierId && (
                        <span className="text-sm text-muted-foreground">
                          N/A
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top text-sm">
                      {tx.bookingId ? (
                        <button
                          type="button"
                          className="hover:underline"
                          onClick={() =>
                            router(
                              `/operations/bookings/${encodeURIComponent(
                                tx.bookingId
                              )}`
                            )
                          }
                        >
                          🧾 {tx.bookingId}
                        </button>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          Not linked
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top text-sm">
                      {tx.mode === "bank-transfer" && "🏦 Bank transfer"}
                      {tx.mode === "cash" && "💵 Cash"}
                      {tx.mode === "card" && "💳 Card"}
                      {tx.mode === "upi" && "📲 UPI"}
                      {tx.mode === "other" && "Other"}
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="text-sm font-semibold">
                        {tx.currency} {tx.amount.toLocaleString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-sm text-muted-foreground">
                      {tx.reference || <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex justify-end gap-2 text-slate-400">
                        <IconButton
                          label="View details"
                          onClick={() =>
                            console.log("Open transaction detail drawer for", tx.id)
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>
        )}
      </section>
    </div>
    
  );
};

export default AccountsTransactionsPage;
