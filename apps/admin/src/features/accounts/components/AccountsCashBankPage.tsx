import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMockCashBankAccounts, CashBankAccount } from "../../mockCashBank";

const classNames = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

export function AccountsCashBankPage() {
  const router = useNavigate();
  const accounts = useMockCashBankAccounts();

  const [range, setRange] = useState<"this-month" | "last-month" | "ytd" | "custom">("this-month");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Cash &amp; Bank overview
          </h1>
          <p className="text-xs text-muted-foreground">
            Snapshot of balances across all accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            className="h-8 w-[160px] text-xs rounded-lg border border-slate-200 px-2"
            value={range}
            onChange={(e) => setRange(e.target.value as typeof range)}
          >
            <option value="this-month">This month</option>
            <option value="last-month">Last month</option>
            <option value="ytd">Year to date</option>
            <option value="custom">Custom…</option>
          </select>

          {range === "custom" && (
            <>
              <input
                type="date"
                className="h-8 text-xs rounded-lg border border-slate-200 px-2"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <input
                type="date"
                className="h-8 text-xs rounded-lg border border-slate-200 px-2"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </>
          )}

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
            onClick={() => {
              setRange("this-month");
              setFromDate("");
              setToDate("");
            }}
            type="button"
          >
            Reset
          </button>

          <button
            className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            onClick={() => router("/admin/accounts/new")}
          >
            + Record transaction
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {accounts.map((acc) => (
          <AccountCard key={acc.id} acc={acc} />
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-xs space-y-2">
        <p className="text-[11px] font-medium flex items-center gap-1">
          🔔 Upcoming payouts &amp; receivables
        </p>
        <p className="text-[10px] text-muted-foreground">
          (Mock-only preview; future integration with operations & invoicing.)
        </p>

        <ul className="mt-2 space-y-2 text-[11px]">
          <li>• 💸 Vendor payout: Bali DMC — INR 85,000 on 7 Apr</li>
          <li>• 💸 Hotel settlement: Hilton Dubai — INR 45,000 on 12 Apr</li>
          <li>• 💰 Client receivable: Priya Sharma — INR 60,000 due</li>
        </ul>
      </section>

      <div className="flex justify-between mt-4 mb-8">
        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-200 rounded-lg hover:bg-gray-50"
          onClick={() => router("/admin/accounts")}
        >
          ← Back to Accounts
        </button>

        <button
          className="px-3 py-1.5 text-[11px] font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          onClick={() => router("/admin/accounts/new")}
        >
          + Record transaction
        </button>
      </div>
    </div>
  );
}

function AccountCard({ acc }: { acc: CashBankAccount }) {
  const emoji =
    acc.type === "bank" ? "🏦" : acc.type === "cash" ? "💵" : "🌐";

  const totalFlow = acc.credits + acc.debits || 1;
  const creditPct = (acc.credits / totalFlow) * 100;
  const debitPct = (acc.debits / totalFlow) * 100;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold flex items-center gap-1">
          {emoji} {acc.name}
        </p>
        <span className="text-[10px] text-muted-foreground uppercase">
          {acc.currency}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <AccountStat label="Opening" value={acc.opening} currency={acc.currency} />
        <AccountStat label="Credits" value={acc.credits} currency={acc.currency} tone="positive" />
        <AccountStat label="Debits" value={acc.debits} currency={acc.currency} tone="warning" />
        <AccountStat label="Closing" value={acc.closing} currency={acc.currency} tone="highlight" />
      </div>

      <div className="mt-2 h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
        <div className="bg-emerald-400" style={{ width: `${creditPct}%` }} />
        <div className="bg-red-400" style={{ width: `${debitPct}%` }} />
      </div>
      <p className="text-[10px] text-muted-foreground text-right">
        Credits vs Debits trend
      </p>
    </div>
  );
}

function AccountStat({
  label,
  value,
  currency,
  tone,
}: {
  label: string;
  value: number;
  currency: string;
  tone?: "positive" | "warning" | "highlight";
}) {
  const toneClass =
    tone === "positive"
      ? "text-emerald-600"
      : tone === "warning"
      ? "text-amber-600"
      : tone === "highlight"
      ? "text-blue-600"
      : "text-slate-700";

  return (
    <div>
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className={classNames("text-[13px] font-semibold", toneClass)}>
        {currency} {value.toLocaleString()}
      </p>
    </div>
  );
}

export default AccountsCashBankPage;
