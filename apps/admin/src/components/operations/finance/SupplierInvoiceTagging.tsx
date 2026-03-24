"use client";

import React, { useMemo, useState } from "react";
import { BadgeCheck, FileText, UploadCloud, X } from "lucide-react";
import clsx from "clsx";

type ServiceItem = {
  id: string;
  name: string;
  supplier: string;
  expectedCost: number;
};

const MOCK_PENDING_SERVICES: ServiceItem[] = [
  { id: "s1", name: "Hotel Atlantis - 2 Nights", supplier: "Agoda", expectedCost: 25000 },
  { id: "s2", name: "Airport Transfer", supplier: "Local Cabs", expectedCost: 1200 },
  { id: "s3", name: "Day Tour - City Highlights", supplier: "Local Cabs", expectedCost: 3200 },
  { id: "s4", name: "Resort Upgrade - Night 2", supplier: "Agoda", expectedCost: 5200 },
];

const suppliers = Array.from(new Set(MOCK_PENDING_SERVICES.map((s) => s.supplier)));

const Badge = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <span
    className={clsx(
      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
      className
    )}
  >
    {children}
  </span>
);

export default function SupplierInvoiceTagging() {
  const [billFile, setBillFile] = useState<{ name: string } | null>(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [billTotal, setBillTotal] = useState<number>(0);
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [selectedServices, setSelectedServices] = useState<Record<string, number>>({});
  const [varianceReason, setVarianceReason] = useState("Exchange Rate Diff");
  const [submitted, setSubmitted] = useState(false);

  const filteredServices = useMemo(() => {
    if (supplierFilter === "all") return MOCK_PENDING_SERVICES;
    return MOCK_PENDING_SERVICES.filter((s) => s.supplier === supplierFilter);
  }, [supplierFilter]);

  const taggedTotal = useMemo(
    () => Object.entries(selectedServices).reduce((sum, [, alloc]) => sum + (Number(alloc) || 0), 0),
    [selectedServices]
  );
  const variance = billTotal - taggedTotal;
  const varianceMatch = variance === 0;

  const toggleSelect = (svc: ServiceItem) => {
    setSelectedServices((prev) => {
      const next = { ...prev };
      if (next[svc.id] !== undefined) {
        delete next[svc.id];
      } else {
        next[svc.id] = svc.expectedCost;
      }
      return next;
    });
  };

  const updateAllocated = (svcId: string, value: number) => {
    setSelectedServices((prev) => ({ ...prev, [svcId]: value }));
  };

  const handleSubmit = () => {
    if (!varianceMatch) return;
    setSubmitted(true);
    console.log("Submit to Accounts", {
      billFile,
      invoiceNumber,
      invoiceDate,
      billTotal,
      selectedServices,
      varianceReason,
    });
    setTimeout(() => setSubmitted(false), 2000);
  };

  const billUploaded = Boolean(billFile);

  return (
    <div className="min-h-screen w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4">
      <div className="grid grid-cols-12 gap-4">
        {/* Left: Bill Viewer */}
        <div className="col-span-12 lg:col-span-5">
          <div className="h-[600px] rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-slate-900">Vendor Invoice</div>
                <div className="text-xs text-slate-500">Upload and capture bill metadata.</div>
              </div>
              <Badge className="bg-blue-50 text-blue-700 border-blue-200">Finance Link</Badge>
            </div>

            {!billUploaded ? (
              <div
                onClick={() => setBillFile({ name: "Inv_Agoda_9921.pdf" })}
                className="flex h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-sm text-slate-600 hover:border-[#FF6A1A] hover:bg-orange-50/40"
              >
                <UploadCloud className="h-6 w-6 text-slate-500" />
                <div className="mt-2 font-semibold">Drop Vendor Invoice Here</div>
                <div className="text-xs text-slate-500">PDF / Image</div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    <span className="text-sm font-semibold text-slate-900">{billFile?.name}</span>
                  </div>
                  <button
                    onClick={() => setBillFile(null)}
                    className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="h-40 rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">
                  PDF Preview Placeholder
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Invoice Number">
                    <input
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="INV-9921"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                  <Field label="Invoice Date">
                    <input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-200"
                    />
                  </Field>
                </div>
                <Field label="Total Bill Amount">
                  <input
                    type="number"
                    value={billTotal || ""}
                    onChange={(e) => setBillTotal(Number(e.target.value))}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </Field>
              </div>
            )}
          </div>
        </div>

        {/* Right: Service Linkage */}
        <div className="col-span-12 lg:col-span-7">
          <div className="h-[600px] rounded-2xl border border-slate-200 bg-white shadow-sm p-0 flex flex-col">
            <div className="border-b border-slate-200 px-4 py-3 flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-slate-900">Link Bill to Services</div>
                <div className="text-xs text-slate-500">Select supplier to narrow results.</div>
              </div>
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                <option value="all">All Suppliers</option>
                {suppliers.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-auto px-4 py-3 space-y-2">
              <div className="grid grid-cols-[60px_1fr_120px_140px] items-center text-[12px] font-semibold text-slate-600 uppercase tracking-wide px-2">
                <div>Select</div>
                <div>Service</div>
                <div className="text-right">Expected</div>
                <div className="text-right">Allocated</div>
              </div>
              {filteredServices.map((svc) => {
                const isChecked = selectedServices[svc.id] !== undefined;
                const allocated = selectedServices[svc.id] ?? svc.expectedCost;
                const over = allocated > svc.expectedCost;
                return (
                  <div
                    key={svc.id}
                    className="grid grid-cols-[60px_1fr_120px_140px] items-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm"
                  >
                    <div className="flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelect(svc)}
                        className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A]"
                      />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{svc.name}</div>
                      <div className="text-[11px] text-slate-500">Supplier: {svc.supplier}</div>
                    </div>
                    <div className="text-right font-mono text-slate-800">₹ {svc.expectedCost.toLocaleString()}</div>
                    <div className="flex items-center justify-end gap-1">
                      <input
                        type="number"
                        value={allocated}
                        onChange={(e) => updateAllocated(svc.id, Number(e.target.value))}
                        disabled={!isChecked}
                        className={clsx(
                          "w-24 rounded-lg border bg-white px-2 py-1 text-right text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-200",
                          over ? "border-orange-300" : "border-slate-200",
                          !isChecked && "bg-slate-100 cursor-not-allowed"
                        )}
                      />
                      {over && <Badge className="bg-orange-100 text-orange-800 border-orange-200">Over</Badge>}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sticky footer */}
            <div className="border-t border-slate-200 px-4 py-3 bg-white">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-sm font-mono text-slate-900">
                  <div>Bill Total: ₹ {billTotal.toLocaleString()}</div>
                  <div className="text-slate-500">|</div>
                  <div>Tagged: ₹ {taggedTotal.toLocaleString()}</div>
                  <div className="text-slate-500">|</div>
                  <div>
                    Variance:{" "}
                    <span className={varianceMatch ? "text-green-700" : "text-red-600"}>
                      ₹ {variance.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!varianceMatch && (
                    <select
                      value={varianceReason}
                      onChange={(e) => setVarianceReason(e.target.value)}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                    >
                      <option>Exchange Rate Diff</option>
                      <option>Extra Meal Added</option>
                      <option>Supplier Error</option>
                      <option>Other Adjustment</option>
                    </select>
                  )}
                  {varianceMatch ? (
                    <button
                      onClick={handleSubmit}
                      disabled={!billUploaded || submitted}
                      className={clsx(
                        "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold",
                        billUploaded
                          ? "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90"
                          : "bg-slate-200 text-slate-500 cursor-not-allowed"
                      )}
                    >
                      <BadgeCheck className="h-4 w-4" />
                      {submitted ? "Submitted" : "Submit to Accounts"}
                    </button>
                  ) : (
                    <Badge className="bg-red-100 text-red-700 border-red-200">
                      Mismatch of ₹ {variance.toLocaleString()}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1">
    <div className="text-xs font-semibold text-slate-700">{label}</div>
    {children}
  </div>
);

