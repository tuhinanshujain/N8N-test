import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../../Icons";
import { ClientLedgerRow, useMockClientLedger } from "../../mockClientLedger";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export const AccountsClientLedgerPage: React.FC = () => {
  const router = useNavigate();
  const ledger = useMockClientLedger();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "outstanding" | "clear">("all");

  const filtered = useMemo(() => {
    return ledger.filter((row) => {
      if (statusFilter === "outstanding" && row.outstanding <= 0) return false;
      if (statusFilter === "clear" && row.outstanding !== 0) return false;

      const q = search.trim().toLowerCase();
      if (q && !row.clientName.toLowerCase().includes(q)) return false;

      return true;
    });
  }, [ledger, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Client ledger</h1>
          <p className="text-xs text-muted-foreground">
            View balances, outstanding amounts and payments for all clients.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="h-8 w-[150px] border border-slate-200 rounded-lg px-2 text-xs"
          >
            <option value="all">All clients</option>
            <option value="outstanding">Outstanding only</option>
            <option value="clear">Fully paid</option>
          </select>

          <input
            className="h-8 w-[220px] text-xs border border-slate-200 rounded-lg px-2"
            placeholder="Search by client name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/admin/accounts/new")}
          >
            + Record payment
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-slate-100 py-2 text-[11px] text-muted-foreground">
          <span>
            Showing {filtered.length} of {ledger.length} clients
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-8 text-center text-[11px] text-muted-foreground">
            No clients found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Client</th>
                  <th className="px-4 py-2 text-right font-medium">Total invoiced</th>
                  <th className="px-4 py-2 text-right font-medium">Total received</th>
                  <th className="px-4 py-2 text-right font-medium">Outstanding</th>
                  <th className="px-4 py-2 text-center font-medium">Bookings</th>
                  <th className="px-4 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row: ClientLedgerRow) => (
                  <tr
                    key={row.clientId}
                    className="border-t border-slate-100 hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-4 py-2 align-top">
                      <button
                        type="button"
                        onClick={() => router(`/clients/${encodeURIComponent(row.clientId)}`)}
                        className="text-[11px] font-medium hover:underline flex items-center gap-1"
                      >
                        👤 {row.clientName}
                      </button>
                    </td>
                    <td className="px-4 py-2 align-top text-right font-semibold">
                      USD {row.totalInvoiced.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 align-top text-right">
                      USD {row.totalReceived.toLocaleString()}
                    </td>
                    <td
                      className={classNames(
                        "px-4 py-2 align-top text-right font-semibold",
                        row.outstanding > 0 ? "text-amber-600" : "text-emerald-600"
                      )}
                    >
                      {row.outstanding > 0 ? "USD " : ""}
                      {row.outstanding.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 align-top text-center text-[11px]">
                      {row.bookingCount}
                    </td>
                    <td className="px-4 py-2 align-top text-right">
                      <div className="flex justify-end gap-2 text-[11px] text-primary">
                        <button
                          className="hover:underline"
                          onClick={() =>
                            router(`/admin/accounts/client-ledger/${encodeURIComponent(row.clientId)}`)
                          }
                        >
                          View ledger →
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AccountsClientLedgerPage;
