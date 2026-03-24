"use client";

import React, { useMemo, useState } from "react";
import { Award, CheckCircle2, Mail, Plus, X } from "lucide-react";
import clsx from "clsx";

type ServiceData = {
  id: string;
  title: string;
  type: string;
  travelDate: string;
  sellingPrice: number;
};

type QuoteData = {
  serviceId: string;
  supplier: string;
  netCost: number;
  inclusions: string;
  refundPolicy: "Refundable" | "Non-Refundable";
  profit: number;
  margin: number;
};

type QuoteColumn = {
  id: string;
  supplier: string;
  netCost: string;
  inclusions: string;
  refundPolicy: "Refundable" | "Non-Refundable";
  winner?: boolean;
};

const MOCK_SUPPLIERS = ["Agoda", "TBO", "HotelBeds", "Direct Hotel", "Local Vendor"];

interface RFQComparisonDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  serviceData: ServiceData;
  onConfirmQuote: (quote: QuoteData) => void;
}

export default function RFQComparisonDrawer({
  isOpen,
  onClose,
  serviceData,
  onConfirmQuote,
}: RFQComparisonDrawerProps) {
  const [quotes, setQuotes] = useState<QuoteColumn[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState(MOCK_SUPPLIERS[0]);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  const bestNet = useMemo(() => {
    const numeric = quotes
      .map((q) => ({ id: q.id, val: Number(q.netCost) || Infinity }))
      .filter((q) => q.val > 0);
    if (!numeric.length) return null;
    const min = Math.min(...numeric.map((n) => n.val));
    return numeric.find((n) => n.val === min)?.id || null;
  }, [quotes]);

  const addQuoteColumn = () => {
    if (quotes.find((q) => q.supplier === selectedSupplier)) return;
    const id = `${selectedSupplier}-${quotes.length + 1}`;
    setQuotes((prev) => [
      ...prev,
      {
        id,
        supplier: selectedSupplier,
        netCost: "",
        inclusions: "",
        refundPolicy: "Refundable",
      },
    ]);
  };

  const updateQuote = (id: string, field: keyof QuoteColumn, value: string) => {
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  const handleSelectWinner = (id: string) => {
    const quote = quotes.find((q) => q.id === id);
    if (!quote) return;
    const net = Number(quote.netCost);
    if (!net || net <= 0) return;
    setWinnerId(id);
    setQuotes((prev) => prev.map((q) => ({ ...q, winner: q.id === id })));
  };

  const finalizeBooking = () => {
    if (!winnerId) return;
    const winner = quotes.find((q) => q.id === winnerId);
    if (!winner) return;
    const net = Number(winner.netCost);
    if (!net || net <= 0) return;
    const profit = serviceData.sellingPrice - net;
    const margin = net > 0 ? Math.round((profit / serviceData.sellingPrice) * 100) : 0;
    onConfirmQuote({
      serviceId: serviceData.id,
      supplier: winner.supplier,
      netCost: net,
      inclusions: winner.inclusions,
      refundPolicy: winner.refundPolicy,
      profit,
      margin,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-5xl bg-white shadow-2xl h-full overflow-y-auto">
        <div className="w-full bg-slate-50/50 px-4 sm:px-6 lg:px-8 xl:px-10 py-4 space-y-4">
          <header className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Vendor Quote Comparison
              </div>
              <div className="text-lg font-semibold text-slate-900">Compare rates for: {serviceData.title}</div>
              <div className="text-xs text-slate-500">
                Travel Date: {serviceData.travelDate} • Type: {serviceData.type}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-800">
                Client Price: ₹ {serviceData.sellingPrice.toLocaleString()}
              </span>
              <button
                onClick={onClose}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm p-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm font-semibold text-slate-800">Vendors</div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedSupplier}
                  onChange={(e) => setSelectedSupplier(e.target.value)}
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  {MOCK_SUPPLIERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  onClick={addQuoteColumn}
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#FF6A1A] hover:text-[#FF6A1A]"
                >
                  <Plus className="h-4 w-4" />
                  Add Vendor Quote
                </button>
              </div>
            </div>

            <div className="overflow-auto">
              <div className="min-w-[720px]">
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <div className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-200">
                    Feature
                  </div>
                  {quotes.map((quote) => {
                    const net = Number(quote.netCost) || 0;
                    const profit = serviceData.sellingPrice - net;
                    const margin = net > 0 ? Math.round((profit / serviceData.sellingPrice) * 100) : 0;
                    const isBest = bestNet === quote.id && net > 0;
                    const isWinner = winnerId === quote.id;

                    return (
                      <div
                        key={quote.id}
                        className={clsx(
                          "relative p-3 border-b border-slate-200",
                          isWinner && "bg-orange-50/60"
                        )}
                      >
                        {isWinner && (
                          <div className="absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#FF6A1A] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                            <Award className="h-3.5 w-3.5" />
                            Winner
                          </div>
                        )}
                        <div className="text-sm font-semibold text-slate-900">{quote.supplier}</div>
                        <div className="text-xs text-slate-500">Quote {quote.id}</div>
                      </div>
                    );
                  })}
                </div>

                {/* Net Cost */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Net Cost" />
                  {quotes.map((quote) => {
                    const net = Number(quote.netCost) || 0;
                    const isBest = bestNet === quote.id && net > 0;
                    return (
                      <div
                        key={`net-${quote.id}`}
                        className={clsx(
                          "p-3 border-b border-slate-200",
                          isBest ? "bg-green-50" : "bg-white"
                        )}
                      >
                        <input
                          type="number"
                          value={quote.netCost}
                          onChange={(e) => updateQuote(quote.id, "netCost", e.target.value)}
                          placeholder="₹ 0"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                        />
                        {isBest && (
                          <div className="mt-1 text-[11px] font-semibold text-green-700">Best Price</div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inclusions */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Inclusions" />
                  {quotes.map((quote) => (
                    <div key={`inc-${quote.id}`} className="p-3 border-b border-slate-200 bg-white">
                      <input
                        value={quote.inclusions}
                        onChange={(e) => updateQuote(quote.id, "inclusions", e.target.value)}
                        placeholder="e.g. Breakfast, Transfers"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      />
                    </div>
                  ))}
                </div>

                {/* Refund Policy */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Refund Policy" />
                  {quotes.map((quote) => (
                    <div key={`ref-${quote.id}`} className="p-3 border-b border-slate-200 bg-white">
                      <select
                        value={quote.refundPolicy}
                        onChange={(e) =>
                          updateQuote(quote.id, "refundPolicy", e.target.value as QuoteColumn["refundPolicy"])
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      >
                        <option value="Refundable">Refundable</option>
                        <option value="Non-Refundable">Non-Refundable</option>
                      </select>
                    </div>
                  ))}
                </div>

                {/* Profit */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Profit" />
                  {quotes.map((quote) => {
                    const net = Number(quote.netCost) || 0;
                    const profit = serviceData.sellingPrice - net;
                    const tone = profit >= 0 ? "text-green-700" : "text-red-600";
                    return (
                      <div key={`profit-${quote.id}`} className="p-3 border-b border-slate-200 bg-white">
                        <div className={clsx("text-sm font-semibold", tone)}>
                          ₹ {profit.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Margin */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Margin %" />
                  {quotes.map((quote) => {
                    const net = Number(quote.netCost) || 0;
                    const profit = serviceData.sellingPrice - net;
                    const margin = net > 0 ? Math.round((profit / serviceData.sellingPrice) * 100) : 0;
                    const tone = margin >= 0 ? "text-green-700" : "text-red-600";
                    return (
                      <div key={`margin-${quote.id}`} className="p-3 border-b border-slate-200 bg-white">
                        <div className={clsx("text-sm font-semibold", tone)}>{margin}%</div>
                      </div>
                    );
                  })}
                </div>

                {/* Action */}
                <div className="grid grid-cols-[220px_repeat(auto-fit,minmax(200px,1fr))]">
                  <CellLabel title="Action" />
                  {quotes.map((quote) => {
                    const netValid = Number(quote.netCost) > 0;
                    const isWinner = winnerId === quote.id;
                    return (
                      <div key={`action-${quote.id}`} className="p-3 border-b border-slate-200 bg-white">
                        <button
                          onClick={() => handleSelectWinner(quote.id)}
                          disabled={!netValid}
                          className={clsx(
                            "w-full inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                            isWinner
                              ? "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90"
                              : "border border-slate-300 text-slate-800 hover:bg-slate-50",
                            !netValid && "opacity-60 cursor-not-allowed"
                          )}
                        >
                          {isWinner ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Winner Selected
                            </>
                          ) : (
                            "Select Winner"
                          )}
                        </button>
                        {!netValid && (
                          <div className="mt-1 text-[11px] text-red-600">Enter Net Cost first</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              onClick={() => console.log("Send RFQ Email", quotes)}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Mail className="h-4 w-4" />
              Send RFQ Email
            </button>
            <button
              onClick={finalizeBooking}
              disabled={!winnerId}
              className={clsx(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
                winnerId
                  ? "bg-[#FF6A1A] text-white hover:bg-[#FF6A1A]/90"
                  : "bg-slate-200 text-slate-500 cursor-not-allowed"
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
              Finalize Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const CellLabel = ({ title }: { title: string }) => (
  <div className="p-3 text-sm font-semibold text-slate-800 border-b border-slate-200 bg-slate-50">{title}</div>
);

