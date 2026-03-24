"use client";

import React, { useMemo, useState } from 'react';
import { Icons } from '../../Icons';
import { ServiceItem, ServiceType } from '../../../types';

type DayWithServices = { services: ServiceItem[] };
export type ItinerarySummary = {
  destinationNotes?: string;
  flights?: string;
  hotelOptions?: string;
  transfers?: string;
  sightseeing?: string;
  inclusions?: string;
  exclusions?: string;
  otherNotes?: string;
  costCurrency?: string;
  baseCost?: number;
  taxes?: number;
  serviceFees?: number;
  markup?: number;
};
type ItineraryLite = {
  pax: { adults: number; children: number };
  days: DayWithServices[];
  summary?: ItinerarySummary;
  globalMarginPercent?: number;
  globalServiceFee?: number;
};

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';
const inputClass =
  'w-full mt-1 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400';

const mapCategory = (type: ServiceType): 'hotel' | 'flight' | 'activity' | 'transfer' | 'meal' | 'other' => {
  if (type === 'hotel' || type === 'lodging') return 'hotel';
  if (type === 'flight') return 'flight';
  if (['activity', 'tour', 'concert', 'theater', 'note', 'map'].includes(type)) return 'activity';
  if (['transfer', 'transportation', 'car', 'cruise', 'rail', 'directions', 'ferry', 'parking'].includes(type)) return 'transfer';
  if (type === 'meal' || type === 'restaurant') return 'meal';
  return 'other';
};

export interface ItineraryCostSummaryProps {
  itinerary: ItineraryLite;
  services?: ServiceItem[];
  onChangeGlobalMargin?: (margin: number) => void;
  onChangeServiceFee?: (fee: number) => void;
}

export const ItineraryCostSummary: React.FC<ItineraryCostSummaryProps> = ({
  itinerary,
  services,
  onChangeGlobalMargin,
  onChangeServiceFee
}) => {
  const [localMargin, setLocalMargin] = useState(itinerary.globalMarginPercent ?? 0);
  const [localFee, setLocalFee] = useState(itinerary.globalServiceFee ?? 0);
  const [costSource, setCostSource] = useState<'summary' | 'daywise'>('daywise');

  const allServices: ServiceItem[] = useMemo(() => {
    if (services) return services;
    return itinerary.days.flatMap((d) => d.services || []);
  }, [services, itinerary.days]);

  const totals = useMemo(() => {
    const categories = { sightseeing: 0, flight: 0, hotel: 0, transfer: 0, activity: 0, meal: 0, other: 0 };
    let rawSubtotal = 0;

    if (costSource === 'summary' && itinerary.summary) {
      const baseCost = itinerary.summary.baseCost ?? 0;
      const taxes = itinerary.summary.taxes ?? 0;
      const serviceFees = itinerary.summary.serviceFees ?? 0;
      const markup = itinerary.summary.markup ?? 0;

      rawSubtotal = baseCost + taxes + serviceFees + markup;
      categories.sightseeing = markup;
      categories.flight = baseCost;
      categories.hotel = taxes;
      categories.transfer = serviceFees;
      // keep other categories as 0 to clearly separate from daywise.
    } else {
      allServices.forEach((srv) => {
        const total = srv.cost.sellingAdult * srv.cost.adults + srv.cost.sellingChild * srv.cost.children;
        const bucket = mapCategory(srv.type);
        categories[bucket] += total;
        rawSubtotal += total;
      });
    }

    const marginAmt = rawSubtotal * (localMargin / 100);
    const grandTotal = rawSubtotal + marginAmt + (localFee || 0);
    const paxTotal = (itinerary.pax?.adults || 0) + (itinerary.pax?.children || 0);
    const perPax = paxTotal ? grandTotal / paxTotal : 0;
    const perAdult = paxTotal ? grandTotal / paxTotal : 0;
    const perChild = paxTotal ? grandTotal / paxTotal : 0;

    return { categories, rawSubtotal, marginAmt, grandTotal, perPax, perAdult, perChild };
  }, [allServices, localMargin, localFee, itinerary.pax, itinerary.summary, costSource]);

  return (
    <aside className={`${cardClass} p-5 h-fit space-y-4`}>
      <div className="flex items-center gap-2">
        <span className="p-2 rounded-full bg-orange-50 text-primary-600 border border-orange-100">
          <Icons.DollarSign size={16} />
        </span>
        <div>
          <h3 className="text-base font-bold text-gray-900">Cost Summary</h3>
          <p className="text-xs text-gray-500">Live overview of itinerary costing</p>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-600">Calculate cost from</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <label
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer ${
              costSource === 'summary' ? 'border-orange-200 bg-orange-50 text-primary-700' : 'border-gray-100 bg-gray-50 text-gray-600'
            }`}
          >
            <input
              type="radio"
              name="cost-source"
              className="accent-primary-500"
              checked={costSource === 'summary'}
              onChange={() => setCostSource('summary')}
            />
            Summary tab
          </label>
          <label
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer ${
              costSource === 'daywise' ? 'border-orange-200 bg-orange-50 text-primary-700' : 'border-gray-100 bg-gray-50 text-gray-600'
            }`}
          >
            <input
              type="radio"
              name="cost-source"
              className="accent-primary-500"
              checked={costSource === 'daywise'}
              onChange={() => setCostSource('daywise')}
            />
            Day-wise itinerary
          </label>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
          <p className="text-xs text-gray-500">Adults</p>
          <p className="font-semibold text-gray-900">{itinerary.pax?.adults ?? 0}</p>
        </div>
        <div className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
          <p className="text-xs text-gray-500">Children</p>
          <p className="font-semibold text-gray-900">{itinerary.pax?.children ?? 0}</p>
        </div>
        <div className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
          <p className="text-xs text-gray-500">Total Pax</p>
          <p className="font-semibold text-gray-900">{(itinerary.pax?.adults || 0) + (itinerary.pax?.children || 0)}</p>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        <p className="font-semibold text-gray-900">By Category</p>
        {(['sightseeing', 'flight', 'hotel', 'transfer', 'activity', 'meal', 'other'] as const).map((type) => (
          <div key={type} className="flex justify-between text-sm">
            <span className="capitalize text-gray-600">{type}</span>
            <span className="font-semibold text-gray-900">${totals.categories[type].toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-2 text-sm text-gray-700 space-y-1">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal (before margin)</span>
          <span className="font-semibold text-gray-900">${totals.rawSubtotal.toFixed(2)}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div>
          <label className="text-xs text-gray-600 font-semibold">Margin (%)</label>
          <input
            type="number"
            value={localMargin}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLocalMargin(next);
              onChangeGlobalMargin?.(next);
            }}
            className={inputClass}
          />
        </div>
        <div>
          <label className="text-xs text-gray-600 font-semibold">Service Fee (fixed)</label>
          <input
            type="number"
            value={localFee}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLocalFee(next);
              onChangeServiceFee?.(next);
            }}
            className={inputClass}
          />
        </div>
        <div className="flex justify-between text-sm text-gray-700">
          <span>Margin amount</span>
          <span className="font-semibold text-gray-900">${totals.marginAmt.toFixed(2)}</span>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-2">
        <div className="flex justify-between text-base font-bold text-gray-900">
          <span>Total (all pax)</span>
          <span>${totals.grandTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-700">
          <span>Per pax</span>
          <span className="font-semibold text-gray-900">${totals.perPax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-700">
          <span>Per adult</span>
          <span className="font-semibold text-gray-900">${totals.perAdult.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-700">
          <span>Per child</span>
          <span className="font-semibold text-gray-900">${totals.perChild.toFixed(2)}</span>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        These values are computed from all services added to the itinerary.
      </p>
    </aside>
  );
};
