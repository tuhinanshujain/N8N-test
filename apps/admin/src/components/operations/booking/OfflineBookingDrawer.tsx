"use client";

// Intended use: inside /operations-new/bookings/[id] Trip Command Center

import React, { useEffect, useMemo, useState } from "react";
import { CalendarDays, FileUp, Phone, X } from "lucide-react";
import clsx from "clsx";

type ServiceItem = {
  title: string;
  date?: string;
  paxCount?: string;
  type?: "Flight" | "Hotel" | "Activity" | "Transfer" | string;
};

interface OfflineBookingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  serviceItem?: ServiceItem;
  onSuccess: (bookingDetails: any) => void;
}

const MOCK_SUPPLIERS = [
  { id: "s1", name: "Agoda" },
  { id: "s2", name: "TBO Holidays" },
  { id: "s3", name: "Direct - Hotel" },
  { id: "s4", name: "Local Transporter" },
];

const paymentTermsOptions = [
  "Prepaid",
  "Pay at Hotel",
  "Credit - 7 Days",
  "Credit - 30 Days",
] as const;

const sourceOptions = ["Phone", "Email", "Portal", "WhatsApp"] as const;

export default function OfflineBookingDrawer({
  isOpen,
  onClose,
  serviceItem,
  onSuccess,
}: OfflineBookingDrawerProps) {
  const today = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [supplierId, setSupplierId] = useState(MOCK_SUPPLIERS[0].id);
  const [source, setSource] = useState<typeof sourceOptions[number]>("Phone");
  const [confirmationNumber, setConfirmationNumber] = useState("");
  const [bookingDate, setBookingDate] = useState(today);
  const [supplierContact, setSupplierContact] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [netCost, setNetCost] = useState<number | string>("");
  const [currency, setCurrency] = useState("INR");
  const [paymentTerms, setPaymentTerms] = useState<typeof paymentTermsOptions[number]>("Prepaid");
  const [paymentDue, setPaymentDue] = useState(today);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (paymentTerms === "Prepaid") setPaymentDue(today);
  }, [paymentTerms, today]);

  if (!isOpen) return null;

  const labelForConfirmation =
    serviceItem?.type === "Flight"
      ? "PNR"
      : serviceItem?.type === "Hotel"
      ? "Booking ID"
      : "Confirmation Number";

  const validate = () => {
    if (!supplierId) return "Supplier is required";
    if (!confirmationNumber) return `${labelForConfirmation} is required`;
    if (!netCost || Number(netCost) <= 0) return "Net cost must be greater than 0";
    return "";
  };

  const handleSubmit = () => {
    const err = validate();
    if (err) {
      alert(err);
      return;
    }
    onSuccess({
      supplierId,
      source,
      confirmationNumber,
      bookingDate,
      supplierContact,
      supplierPhone,
      netCost: Number(netCost),
      currency,
      paymentTerms,
      paymentDue,
      notes,
    });
    onClose();
    setConfirmationNumber("");
    setSupplierContact("");
    setSupplierPhone("");
    setNetCost("");
    setNotes("");
    setPaymentTerms("Prepaid");
    setPaymentDue(today);
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md h-full overflow-y-auto bg-white shadow-2xl">
        <div className="w-full bg-slate-50/50 px-4 sm:px-6 py-4 space-y-4">
          <header className="flex items-start justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Record Offline Booking
              </div>
              <div className="text-lg font-semibold text-slate-900">
                Enter confirmation details for: {serviceItem?.title || "Service"}
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-3 text-sm text-slate-700">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-500" />
              <div>
                <div className="font-semibold text-slate-900">{serviceItem?.date || "Date not set"}</div>
                <div className="text-xs text-slate-500">
                  Pax: {serviceItem?.paxCount || "N/A"} • Type: {serviceItem?.type || "Service"}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <Section title="Supplier Details">
              <div className="space-y-3">
                <Field label="Supplier">
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                  >
                    {MOCK_SUPPLIERS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Source">
                  <div className="grid grid-cols-4 gap-2">
                    {sourceOptions.map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setSource(src)}
                        className={clsx(
                          "rounded-lg border px-3 py-2 text-sm font-semibold",
                          source === src
                            ? "border-[#FF6A1A] text-[#FF6A1A] bg-[#FF6A1A]/10"
                            : "border-slate-200 text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {src}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </Section>

            <Section title="Confirmation Data">
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label={labelForConfirmation}>
                    <input
                      value={confirmationNumber}
                      onChange={(e) => setConfirmationNumber(e.target.value)}
                      placeholder={`Enter ${labelForConfirmation}`}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>

                  <Field label="Booking Date">
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Supplier Contact Person">
                    <input
                      value={supplierContact}
                      onChange={(e) => setSupplierContact(e.target.value)}
                      placeholder="Name"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                  <Field label="Supplier Phone">
                    <div className="flex items-center rounded-lg border border-slate-200 bg-white">
                      <span className="px-2 text-xs text-slate-500">+91</span>
                      <input
                        value={supplierPhone}
                        onChange={(e) => setSupplierPhone(e.target.value.replace(/[^0-9+]/g, ""))}
                        placeholder="Number"
                        className="flex-1 rounded-r-lg px-3 py-2 text-sm text-slate-800 focus:outline-none"
                      />
                    </div>
                  </Field>
                </div>
              </div>
            </Section>

            <Section title="Financials">
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Net Cost (Buy Rate)">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={netCost}
                        onChange={(e) => setNetCost(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      />
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      >
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>
                  </Field>

                  <Field label="Payment Terms">
                    <select
                      value={paymentTerms}
                      onChange={(e) => setPaymentTerms(e.target.value as typeof paymentTermsOptions[number])}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    >
                      {paymentTermsOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Payment Due Date">
                    <input
                      type="date"
                      value={paymentDue}
                      onChange={(e) => setPaymentDue(e.target.value)}
                      disabled={paymentTerms === "Prepaid"}
                      className={clsx(
                        "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200",
                        paymentTerms === "Prepaid" && "bg-slate-100 cursor-not-allowed"
                      )}
                    />
                  </Field>
                  <Field label="Internal Notes">
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add remarks for finance/ops"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                </div>
              </div>
            </Section>

            <Section title="Attach Proof / Voucher">
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                <div className="flex flex-col items-center gap-2">
                  <FileUp className="h-5 w-5 text-slate-500" />
                  <div className="font-semibold text-slate-800">Upload PDF or Screenshot</div>
                  <div className="text-xs text-slate-500">Drag & drop or click to browse</div>
                  <button
                    type="button"
                    className="mt-2 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Browse Files
                  </button>
                </div>
              </div>
            </Section>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FF6A1A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#FF6A1A]/90"
              >
                <Phone className="h-4 w-4" />
                Mark as Booked
              </button>
            </div>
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
    <div className="text-xs font-semibold text-slate-700">{label}</div>
    {children}
  </div>
);
