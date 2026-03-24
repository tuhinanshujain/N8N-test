"use client";

// Intended use: inside /operations-new/bookings/[id] to request vendor payments

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, Upload, X } from "lucide-react";
import clsx from "clsx";

type BookingContext = { id: string; clientName: string };
type Supplier = { id: string; name: string };

const MOCK_BANK_ACCOUNTS = [
  { id: "ba1", label: "Taj Hotels - HDFC ****1121" },
  { id: "ba2", label: "Taj Hotels - UPI (taj@hdfcbank)" },
  { id: "ba3", label: "Taj Hotels - ICICI ****9091" },
];

type Urgency = "Standard" | "Urgent (24h)" | "Critical (Immediate)";

interface PaymentRequestDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bookingContext: BookingContext;
  prefilledSupplier?: Supplier;
  linkedBillId?: string;
}

export default function PaymentRequestDrawer({
  isOpen,
  onClose,
  bookingContext,
  prefilledSupplier,
  linkedBillId,
}: PaymentRequestDrawerProps) {
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [supplierId, setSupplierId] = useState(prefilledSupplier?.id || "");
  const [bankAccountId, setBankAccountId] = useState("");
  const [amount, setAmount] = useState<number | string>(0);
  const [paymentType, setPaymentType] = useState<"Advance / Token" | "Part Payment" | "Full & Final Settlement">(
    "Advance / Token"
  );
  const [dueDate, setDueDate] = useState(today);
  const [urgency, setUrgency] = useState<Urgency>("Standard");
  const [remarks, setRemarks] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefilledSupplier?.id) setSupplierId(prefilledSupplier.id);
  }, [prefilledSupplier]);

  if (!isOpen) return null;

  const amountNum = Number(amount) || 0;
  const collected = 100000;
  const paid = 40000;
  const availableFloat = collected - paid;
  const exceedsFloat = amountNum > availableFloat;
  const dueIsPastOrToday = dueDate && new Date(dueDate) <= new Date(today);

  const validate = () => {
    if (!supplierId) return "Select supplier";
    if (!bankAccountId) return "Select beneficiary account";
    if (amountNum <= 0) return "Amount must be greater than 0";
    if (urgency === "Critical (Immediate)" && !remarks.trim()) return "Remarks required for Critical urgency";
    return "";
  };

  const handleSubmit = () => {
    const err = validate();
    if (err) {
      setToastMsg(err);
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    console.log("Payment Request #PR-101 sent", {
      supplierId,
      bankAccountId,
      amount: amountNum,
      paymentType,
      dueDate,
      urgency,
      remarks,
      bookingContext,
      linkedBillId,
    });
    setToastMsg("Payment Request #PR-101 sent to Accounts Team.");
    setTimeout(() => setToastMsg(null), 3000);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div
        className={clsx(
          "w-full max-w-xl h-full overflow-y-auto bg-white shadow-2xl",
          urgency === "Critical (Immediate)" ? "border-l-4 border-l-red-500" : "border-l-4 border-l-slate-200"
        )}
      >
        <div className="w-full bg-slate-50/50 px-4 sm:px-6 py-4 space-y-4">
          <header className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">New Payment Request</div>
              <div className="text-lg font-semibold text-slate-900">Request funds for {bookingContext.id}</div>
              <div className="text-xs text-slate-500">Client: {bookingContext.clientName}</div>
              {linkedBillId && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  📎 Linked to Invoice #{linkedBillId}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="space-y-4">
            {/* Payee Details */}
            <Section title="Payee Details">
              <div className="space-y-3">
                <Field label="Pay To (Supplier)">
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    disabled={Boolean(prefilledSupplier)}
                    className={clsx(
                      "h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200",
                      prefilledSupplier ? "bg-slate-100 cursor-not-allowed" : "border-slate-200"
                    )}
                  >
                    {!prefilledSupplier && <option value="">Select supplier</option>}
                    {prefilledSupplier && (
                      <option value={prefilledSupplier.id}>{prefilledSupplier.name}</option>
                    )}
                    {!prefilledSupplier && (
                      <>
                        <option value="s1">Taj Hotels</option>
                        <option value="s2">Agoda</option>
                        <option value="s3">Local Transporter</option>
                      </>
                    )}
                  </select>
                </Field>

                <Field label="Beneficiary Account">
                  <select
                    value={bankAccountId}
                    onChange={(e) => setBankAccountId(e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  >
                    <option value="">Select account</option>
                    {MOCK_BANK_ACCOUNTS.map((acct) => (
                      <option key={acct.id} value={acct.id}>
                        {acct.label}
                      </option>
                    ))}
                  </select>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Select the vendor's bank account for this transfer.
                  </div>
                </Field>
              </div>
            </Section>

            {/* Financials */}
            <Section title="Payment Financials">
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Amount to Pay">
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                  <Field label="Currency">
                    <input
                      value="INR"
                      disabled
                      className="h-10 w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700"
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Payment Type">
                    <select
                      value={paymentType}
                      onChange={(e) =>
                        setPaymentType(e.target.value as "Advance / Token" | "Part Payment" | "Full & Final Settlement")
                      }
                      className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    >
                      <option value="Advance / Token">Advance / Token</option>
                      <option value="Part Payment">Part Payment</option>
                      <option value="Full & Final Settlement">Full & Final Settlement</option>
                    </select>
                  </Field>
                  <Field label="Due Date">
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className={clsx(
                        "h-10 w-full rounded-lg border px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200",
                        dueIsPastOrToday ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"
                      )}
                    />
                  </Field>
                </div>
              </div>
            </Section>

            {/* Urgency */}
            <Section title="Urgency & Justification">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  {["Standard", "Urgent (24h)", "Critical (Immediate)"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setUrgency(opt as Urgency)}
                      className={clsx(
                        "rounded-lg border px-3 py-2 text-sm font-semibold transition-colors",
                        urgency === opt
                          ? opt === "Critical (Immediate)"
                            ? "border-red-300 bg-red-50 text-red-700"
                            : opt === "Urgent (24h)"
                            ? "border-orange-200 bg-orange-50 text-orange-800"
                            : "border-slate-200 bg-slate-100 text-slate-800"
                          : "border-slate-200 text-slate-700 hover:bg-slate-50"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <Field label="Remarks / Note for Accounts">
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g., Guest is checking in now, please release immediately."
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  />
                  {urgency === "Critical (Immediate)" && !remarks.trim() && (
                    <div className="text-[11px] font-semibold text-red-600">Required for critical urgency</div>
                  )}
                </Field>
              </div>
            </Section>

            {/* Funds status */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Current Booking Fund Status
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm font-mono text-slate-900">
                <span>Total Collected: ₹ {collected.toLocaleString()}</span>
                <span className="text-slate-500">|</span>
                <span>Total Paid: ₹ {paid.toLocaleString()}</span>
                <span className="text-slate-500">|</span>
                <span className="text-green-700">Available Float: ₹ {availableFloat.toLocaleString()}</span>
              </div>
              {exceedsFloat && (
                <div className="mt-1 inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800">
                  <AlertTriangle className="h-4 w-4" />
                  Request exceeds collected funds from client!
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => console.log("Save Draft")}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className={clsx(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
                  urgency === "Critical (Immediate)"
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90"
                )}
              >
                <BadgeCheck className="h-4 w-4" />
                Send Request
              </button>
            </div>

            {toastMsg && (
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm p-3 text-sm text-slate-800 flex items-center gap-2">
                <Upload className="h-4 w-4 text-[#FF6A1A]" />
                {toastMsg}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="space-y-3 rounded-2xl border border-slate-200 bg-white shadow-sm p-4">
    <div className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</div>
    {children}
  </div>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <label className="text-xs font-semibold text-slate-700">{label}</label>
    {children}
  </div>
);
