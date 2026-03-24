import React, { useMemo, useState } from 'react';
import { Icons } from './Icons';
import type { ServiceType } from '../types';

interface ServiceItem {
  id: string;
  type: ServiceType;
  title: string;
  description?: string;
  time?: string;
  cost: {
    base: number;
    taxPercent: number;
    markupPercent: number;
    sellingAdult: number;
    sellingChild: number;
    adults: number;
    children: number;
  };
}

interface DayPlan {
  id: string;
  dayNumber: number;
  date: string;
  title: string;
  services: ServiceItem[];
}

export interface AIDayPlannerDrawerProps {
  open: boolean;
  onClose: () => void;
  itinerary: { pax: { adults: number; children: number }; days: DayPlan[] } | null;
  onApplySuggestion: (payload: {
    mode: 'replace' | 'append' | 'new-itinerary';
    suggestedDays: DayPlan[];
    perDayMode: Record<number, 'replace' | 'append' | 'new'>;
  }) => void;
}

interface DaySuggestion {
  dayIndex: number;
  title: string;
  summary: string;
  activities: {
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'full-day';
    label: string;
    description?: string;
    type?: ServiceType;
  }[];
}

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

export const AIDayPlannerDrawer: React.FC<AIDayPlannerDrawerProps> = ({ open, onClose, itinerary, onApplySuggestion }) => {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState(5);
  const [nights, setNights] = useState(4);
  const [month, setMonth] = useState('');
  const [budget, setBudget] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [tripType, setTripType] = useState('Honeymoon');
  const [style, setStyle] = useState('Luxury');
  const [interests, setInterests] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<DaySuggestion[] | null>(null);
  const [applyMode, setApplyMode] = useState<'replace' | 'append' | 'new-itinerary'>('append');
  const [perDayMode, setPerDayMode] = useState<Record<number, 'replace' | 'append' | 'new'>>({});

  const paxDefaults = useMemo(() => itinerary?.pax || { adults: 2, children: 0 }, [itinerary]);

  const startDate = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const mock: DaySuggestion[] = Array.from({ length: days }).map((_, idx) => ({
        dayIndex: idx + 1,
        title: `Day ${idx + 1} – ${destination || 'Destination'} Highlights`,
        summary: 'Balanced mix of sightseeing, local food, and downtime.',
        activities: [
          { timeOfDay: 'morning', label: 'Guided city walk', description: 'Explore old town and key landmarks.', type: 'activity' },
          { timeOfDay: 'afternoon', label: 'Local food tasting', description: 'Street food crawl with a local host.', type: 'meal' },
          { timeOfDay: 'evening', label: 'Sunset spot + dinner', description: 'Rooftop or beachfront dining experience.', type: 'activity' }
        ]
      }));
      setSuggestions(mock);
      setIsGenerating(false);
    }, 800);
  };

  const toService = (act: DaySuggestion['activities'][number], adultsCount: number, childrenCount: number): ServiceItem => ({
    id: `ai-${Math.random().toString(36).slice(2)}`,
    type: act.type || 'activity',
    title: `${act.timeOfDay === 'full-day' ? 'Full day' : act.timeOfDay} – ${act.label}`,
    description: act.description,
    cost: {
      base: 0,
      taxPercent: 0,
      markupPercent: 0,
      sellingAdult: 0,
      sellingChild: 0,
      adults: adultsCount,
      children: childrenCount
    }
  });

  const handleApply = () => {
    if (!suggestions) return;
    const adultsCount = itinerary?.pax.adults ?? paxDefaults.adults;
    const childrenCount = itinerary?.pax.children ?? paxDefaults.children;
    const suggestedDays: DayPlan[] = suggestions.map((sugg, idx) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + idx);
      return {
        id: `ai-day-${sugg.dayIndex}-${Date.now()}`,
        dayNumber: sugg.dayIndex,
        date: date.toISOString().slice(0, 10),
        title: sugg.title,
        services: sugg.activities.map((act) => toService(act, adultsCount, childrenCount))
      };
    });
    onApplySuggestion({
      mode: applyMode,
      suggestedDays,
      perDayMode
    });
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-xl bg-white h-full shadow-2xl p-5 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">AI Itinerary Generator</p>
            <p className="text-lg font-bold text-gray-900">Describe the trip, get day-wise suggestions</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
            <Icons.Close size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div className={`${cardClass} p-4 space-y-3`}>
            <p className="text-sm font-semibold text-gray-900">Trip basics</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Destination / Region</label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="e.g. Bali, Indonesia"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Month / Dates</label>
                <input
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="e.g. Oct 2025"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Days</label>
                <input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value) || 1)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Nights</label>
                <input
                  type="number"
                  min={0}
                  value={nights}
                  onChange={(e) => setNights(Number(e.target.value) || 0)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Adults</label>
                <input
                  type="number"
                  min={1}
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value) || 1)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Children</label>
                <input
                  type="number"
                  min={0}
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value) || 0)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Budget (approx)</label>
                <input
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="e.g. $3000"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Trip type</label>
                <select
                  value={tripType}
                  onChange={(e) => setTripType(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  {['Honeymoon', 'Family', 'Group', 'Corporate', 'Solo', 'Weekend', 'Custom'].map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Travel style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  {['Luxury', 'Premium', 'Budget', 'Backpack', 'Adventure', 'Relaxed', 'Party'].map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Special interests</label>
                <textarea
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="beaches, temples, nightlife, local food, kid-friendly..."
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 disabled:opacity-60"
              >
                {isGenerating ? 'Generating...' : 'Generate Day-wise Suggestions'}
              </button>
            </div>
          </div>

          {suggestions && (
            <div className={`${cardClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900">Suggested itinerary</p>
                  <p className="text-xs text-gray-500">Review and choose how to apply these days.</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <span>Apply mode:</span>
                  <select
                    value={applyMode}
                    onChange={(e) => setApplyMode(e.target.value as any)}
                    className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  >
                    <option value="append">Append to existing days</option>
                    <option value="replace">Replace matching days</option>
                    <option value="new-itinerary">Create new itinerary draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {suggestions.map((sugg) => {
                  const perMode = perDayMode[sugg.dayIndex] || (applyMode === 'new-itinerary' ? 'new' : 'append');
                  return (
                    <div key={sugg.dayIndex} className="border border-gray-200 rounded-xl p-3 bg-gray-50">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <p className="text-sm font-bold text-gray-900">
                            Day {sugg.dayIndex}: {sugg.title}
                          </p>
                          <p className="text-xs text-gray-600">{sugg.summary}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-primary-700 text-[11px] font-semibold border border-orange-100">
                          AI Suggestion
                        </span>
                      </div>
                      <div className="mt-2 space-y-2">
                        {sugg.activities.map((act, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-xs font-semibold text-primary-600 capitalize w-20">{act.timeOfDay}</span>
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{act.label}</p>
                              {act.description && <p className="text-xs text-gray-600">{act.description}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3">
                        <label className="text-xs text-gray-600 font-semibold">Apply this day as:</label>
                        <div className="flex flex-wrap gap-2 mt-1 text-xs">
                          {[
                            { key: 'append', label: 'Append to existing day' },
                            { key: 'replace', label: 'Replace matching day' },
                            { key: 'new', label: 'Add as new day' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => setPerDayMode((prev) => ({ ...prev, [sugg.dayIndex]: opt.key as any }))}
                              className={`px-3 py-1.5 rounded-lg border ${
                                perMode === opt.key ? 'bg-orange-50 border-primary-200 text-primary-700' : 'border-gray-200 text-gray-700 bg-white'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setSuggestions(null)}
                  className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  Discard Suggestions
                </button>
                <button
                  onClick={handleApply}
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
                >
                  Apply to Itinerary
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

