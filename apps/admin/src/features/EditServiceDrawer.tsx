"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Icons } from "./Icons";
import { ServiceItem, ServiceType } from "../types";

export interface EditServiceDrawerProps {
  open: boolean;
  onClose: () => void;
  service: ServiceItem | null;
  onSave: (updated: ServiceItem) => void;
}

const badgeTone: Record<ServiceType, string> = {
  hotel: "bg-orange-50 text-primary-700 border-orange-200",
  flight: "bg-blue-50 text-blue-700 border-blue-200",
  activity: "bg-green-50 text-green-700 border-green-200",
  transfer: "bg-purple-50 text-purple-700 border-purple-200",
  meal: "bg-yellow-50 text-amber-700 border-yellow-200",
  other: "bg-gray-50 text-gray-700 border-gray-200",
};

const card = "border border-gray-200 rounded-xl p-4 bg-white shadow-sm";
const inputClass =
  "w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400";

export function EditServiceDrawer({ open, onClose, service, onSave }: EditServiceDrawerProps) {
  const [draft, setDraft] = useState<ServiceItem | null>(service);

  useEffect(() => {
    setDraft(service);
  }, [service, open]);

  const recomputeCost = (payload: ServiceItem["cost"]): ServiceItem["cost"] => {
    const { baseCost, taxPercent, markupPercent, adults, children } = payload;
    const baseWithTax = baseCost * (1 + (taxPercent || 0) / 100);
    const suggestedSelling = baseWithTax * (1 + (markupPercent || 0) / 100);
    const sellingAdult = payload.sellingAdult || suggestedSelling;
    const sellingChild = payload.sellingChild || suggestedSelling * 0.8;
    const total = sellingAdult * adults + sellingChild * children;
    return { ...payload, sellingAdult, sellingChild, total };
  };

  const updateCostField = (field: keyof ServiceItem["cost"], value: number) => {
    if (!draft) return;
    let nextCost = { ...draft.cost, [field]: value };
    if (["baseCost", "taxPercent", "markupPercent"].includes(field)) {
      nextCost = recomputeCost(nextCost);
    } else {
      const { sellingAdult, sellingChild, adults, children } = nextCost;
      const total = sellingAdult * adults + sellingChild * children;
      nextCost = { ...nextCost, total };
    }
    setDraft({ ...draft, cost: nextCost });
  };

  const costSummary = useMemo(() => {
    if (!draft) return { adult: 0, child: 0, total: 0 };
    const adult = draft.cost.sellingAdult * draft.cost.adults;
    const child = draft.cost.sellingChild * draft.cost.children;
    return { adult, child, total: adult + child };
  }, [draft]);

  if (!open || !draft) return null;

  const badgeClass = badgeTone[draft.type] || badgeTone.other;
  const disableSave = !draft.title || Number.isNaN(draft.cost.baseCost);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-md bg-white h-full shadow-2xl p-5 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Edit Service</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold text-gray-900">{draft.title || "Untitled Service"}</p>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${badgeClass}`}>
                {draft.type.charAt(0).toUpperCase() + draft.type.slice(1)}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">Update details and pricing</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
            <Icons.Close size={16} />
          </button>
        </div>

        {/* Service details */}
        <div className="space-y-4">
          <div>
            <p className="text-sm font-semibold text-gray-800 mb-2">Service details</p>
            <div className={card + " space-y-3"}>
              <div>
                <label className="text-xs text-gray-600 font-semibold">Title</label>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className={inputClass}
                  placeholder="Hotel XYZ – Deluxe Room"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 font-semibold">Description</label>
                <textarea
                  value={draft.description || ""}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className={`${inputClass} min-h-[80px]`}
                  placeholder="Notes, inclusions, timing..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Location</label>
                  <input
                    value={draft.location || ""}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    className={inputClass}
                    placeholder="City / Place"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Time</label>
                  <input
                    value={draft.time || ""}
                    onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                    className={inputClass}
                    placeholder="e.g. 09:00 AM – 12:00 PM"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600 font-semibold">Vendor</label>
                <input
                  value={draft.vendor || ""}
                  onChange={(e) => setDraft({ ...draft, vendor: e.target.value })}
                  className={inputClass}
                  placeholder="Supplier / Airline / Hotel chain"
                />
              </div>
              {draft.type === "flight" && (
                <div className="grid grid-cols-2 gap-3">
                  <input className={inputClass} placeholder="From (UI only)" />
                  <input className={inputClass} placeholder="To (UI only)" />
                </div>
              )}
              {draft.type === "activity" && (
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Category (optional)</label>
                  <select className={inputClass}>
                    <option>Sightseeing</option>
                    <option>Adventure</option>
                    <option>Cultural</option>
                    <option>Wellness</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Cost block */}
          <div>
            <p className="text-sm font-semibold text-gray-800 mb-2">Pricing & Costing</p>
            <div className={card + " space-y-3 bg-gray-50"}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Base Cost</label>
                  <input
                    type="number"
                    value={draft.cost.baseCost}
                    onChange={(e) => updateCostField("baseCost", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Tax %</label>
                  <input
                    type="number"
                    value={draft.cost.taxPercent}
                    onChange={(e) => updateCostField("taxPercent", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Markup %</label>
                  <input
                    type="number"
                    value={draft.cost.markupPercent}
                    onChange={(e) => updateCostField("markupPercent", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Selling / Adult</label>
                  <input
                    type="number"
                    value={draft.cost.sellingAdult}
                    onChange={(e) => updateCostField("sellingAdult", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Selling / Child</label>
                  <input
                    type="number"
                    value={draft.cost.sellingChild}
                    onChange={(e) => updateCostField("sellingChild", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Adults</label>
                  <input
                    type="number"
                    value={draft.cost.adults}
                    onChange={(e) => updateCostField("adults", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Children</label>
                  <input
                    type="number"
                    value={draft.cost.children}
                    onChange={(e) => updateCostField("children", Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 font-semibold">Total (auto)</label>
                  <input type="number" value={costSummary.total.toFixed(2)} readOnly className={inputClass + " bg-gray-100"} />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-2 text-sm text-gray-700 space-y-1">
                <div className="flex justify-between">
                  <span>Total for adults</span>
                  <span className="font-semibold text-gray-900">${costSummary.adult.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total for children</span>
                  <span className="font-semibold text-gray-900">${costSummary.child.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Service total</span>
                  <span>${costSummary.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-2 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
            Cancel
          </button>
          <button
            disabled={disableSave}
            onClick={() => {
              if (draft) onSave({ ...draft, cost: { ...draft.cost, total: costSummary.total } });
              onClose();
            }}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 disabled:opacity-60"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
