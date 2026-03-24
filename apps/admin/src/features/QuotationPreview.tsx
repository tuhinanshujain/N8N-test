import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icons } from './Icons';
import { getItineraryById } from './itineraries/itineraries.api';
import { ServiceItem } from '../types';

type TemplateKey = 'clean' | 'minimal' | 'modern' | 'luxury';

interface DayPreview {
  id: string;
  dayNumber: number;
  title: string;
  services: ServiceItem[];
  date?: string;
}

interface ItineraryPreview {
  id: string;
  name: string;
  destinations: string[];
  pax: { adults: number; children: number };
  validUntil?: string;
  days: DayPreview[];
}

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

const templates: { key: TemplateKey; name: string; accent: string; sub: string }[] = [
  { key: 'clean', name: 'Clean', accent: 'text-primary-600', sub: 'Simple spacing, light accent' },
  { key: 'minimal', name: 'Minimal', accent: 'text-gray-700', sub: 'Muted greys, thin lines' },
  { key: 'modern', name: 'Modern', accent: 'text-blue-600', sub: 'Bold headers, blocks' },
  { key: 'luxury', name: 'Luxury', accent: 'text-amber-700', sub: 'Dark band, premium feel' }
];

const defaultSections = {
  cover: true,
  overview: true,
  days: true,
  costing: true,
  inclusions: true,
  exclusions: true,
  terms: true,
  notes: true
};

const defaultBranding = {
  showLogo: true,
  showAgencyContact: true,
  showClientNameOnCover: true
};

const mockLists = {
  inclusions: ['Daily breakfast', 'Airport transfers', 'All tours with English guide', '24x7 support'],
  exclusions: ['International flights', 'Personal expenses', 'Travel insurance', 'Visa fees'],
  terms: ['Prices are indicative and subject to availability.', 'Full payment required before travel.', 'Changes may incur additional costs.'],
  notes: ['Customize this quotation with your own notes.', 'Add payment schedule or cancellation policy if needed.']
};

const QuotationPreview: React.FC = () => {
  const { itineraryId } = useParams<{ itineraryId: string }>();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState<ItineraryPreview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!itineraryId) {
      setItinerary(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getItineraryById(itineraryId)
      .then((raw) => {
        if (!raw) {
          setItinerary(null);
          return;
        }
        setItinerary({
          id: raw.id,
          name: raw.title || raw.name || 'Untitled Itinerary',
          destinations: raw.destinations || (raw.destination ? [raw.destination] : []),
          pax: { adults: raw.numberOfPax ?? raw.pax?.adults ?? 2, children: raw.pax?.children ?? 0 },
          validUntil: raw.endDate ? new Date(raw.endDate).toISOString().slice(0, 10) : raw.validUntil || '',
          days: (raw.ItineraryDay || []).map((d: any) => ({
            id: d.id,
            dayNumber: d.dayNumber,
            title: d.title || `Day ${d.dayNumber}`,
            date: d.date ? d.date : `Day ${d.dayNumber}`,
            services: Array.isArray(d.activities) ? d.activities : [],
          })),
        });
      })
      .catch(() => {
        setItinerary(null);
      })
      .finally(() => setLoading(false));
  }, [itineraryId]);

  const [selectedTemplate, setSelectedTemplate] = useState<TemplateKey>('clean');
  const [visibleSections, setVisibleSections] = useState(defaultSections);
  const [branding, setBranding] = useState(defaultBranding);

  const services = useMemo(() => {
    if (!itinerary) return [];
    return itinerary.days.flatMap((d: DayPreview) => d.services || []);
  }, [itinerary]);

  const totals = useMemo(() => {
    let grand = 0;
    const cats: Record<string, number> = { hotel: 0, flight: 0, activity: 0, transfer: 0, meal: 0, other: 0 };
    services.forEach((srv) => {
      const sellAdult = srv.cost.sellingAdult ?? (srv.cost as any).base ?? 0;
      const sellChild = srv.cost.sellingChild ?? (srv.cost as any).base ?? 0;
      const total = sellAdult * (srv.cost.adults || 0) + sellChild * (srv.cost.children || 0);
      cats[srv.type] = (cats[srv.type] || 0) + total;
      grand += total;
    });
    const pax = (itinerary?.pax.adults || 0) + (itinerary?.pax.children || 0);
    const perPax = pax ? grand / pax : 0;
    return { grand, cats, perPax };
  }, [services, itinerary]);

  const accentClass = useMemo(() => {
    switch (selectedTemplate) {
      case 'modern':
        return 'text-blue-600';
      case 'luxury':
        return 'text-amber-700';
      case 'minimal':
        return 'text-gray-700';
      default:
        return 'text-primary-600';
    }
  }, [selectedTemplate]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F7F7]">
        <div className="text-sm text-gray-500">Loading itinerary...</div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F7F7]">
        <div className={`${cardClass} p-8 text-center`}>
          <p className="text-lg font-semibold text-gray-900 mb-2">Quotation not found</p>
          <button onClick={() => navigate('/itineraries')} className="px-4 py-2 bg-primary-500 text-white rounded-lg font-semibold shadow-sm hover:bg-primary-600">
            Back to Itineraries
          </button>
        </div>
      </div>
    );
  }

  const toggleSection = (key: keyof typeof visibleSections) => {
    setVisibleSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBrand = (key: keyof typeof branding) => {
    setBranding((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExport = () => console.log('Export PDF clicked');
  const handleCopy = () => {
    const link = `${window.location.origin}/itineraries/${encodeURIComponent(itinerary.id)}/preview`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link);
    }
    console.log('Copy link', link);
  };

  const leftPanel = (
    <div className="w-full max-w-sm space-y-4">
      <div className={`${cardClass} p-5 space-y-4`}>
        <div>
          <p className="text-sm font-semibold text-gray-900 mb-2">Template</p>
          <div className="grid grid-cols-2 gap-3">
            {templates.map((tpl) => (
              <button
                key={tpl.key}
                onClick={() => setSelectedTemplate(tpl.key)}
                className={`text-left border rounded-xl p-3 hover:border-primary-200 transition ${selectedTemplate === tpl.key ? 'border-primary-300 bg-orange-50' : 'border-gray-200 bg-white'}`}
              >
                <p className={`text-sm font-semibold ${tpl.accent}`}>{tpl.name}</p>
                <p className="text-xs text-gray-500">{tpl.sub}</p>
                <div className="mt-2 h-2 rounded-full bg-gray-100">
                  <div className={`h-2 rounded-full ${tpl.key === 'luxury' ? 'bg-amber-500' : tpl.key === 'modern' ? 'bg-blue-500' : 'bg-primary-500'}`} style={{ width: '60%' }} />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-900">Branding</p>
          {[
            { key: 'showLogo', label: 'Show agency logo' },
            { key: 'showAgencyContact', label: 'Show agency contact block' },
            { key: 'showClientNameOnCover', label: 'Show client name on cover' }
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={(branding as any)[item.key]} onChange={() => toggleBrand(item.key as any)} className="text-primary-500 rounded border-gray-300" />
              {item.label}
            </label>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-gray-900">Sections</p>
          {Object.keys(visibleSections).map((key) => (
            <label key={key} className="flex items-center gap-2 text-sm text-gray-700 capitalize">
              <input type="checkbox" checked={(visibleSections as any)[key]} onChange={() => toggleSection(key as any)} className="text-primary-500 rounded border-gray-300" />
              {key}
            </label>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button onClick={handleExport} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
            Export PDF
          </button>
          <button onClick={() => console.log('Download image stub')} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
            Download as Image
          </button>
          <button onClick={handleCopy} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
            Copy Client Link
          </button>
        </div>
      </div>
    </div>
  );

  const sectionTitle = (title: string) => <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>;

  const preview = (
    <div className="flex-1 min-w-0">
      <div className={`${cardClass} p-4 mb-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Icons.Home size={14} />
            <span>Home</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span>Itineraries</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span>{itinerary.name}</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Quotation Preview</span>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCopy} className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
              Copy Client Link
            </button>
            <button onClick={handleExport} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
              Export PDF
            </button>
          </div>
        </div>
        <div className="mt-2">
          <h1 className="text-2xl font-bold text-gray-900">Quotation Preview</h1>
          <p className="text-sm text-gray-600">
            {itinerary.id} • {itinerary.name}
          </p>
        </div>
      </div>

      <div className="bg-[#EEF1F5] p-4 rounded-2xl border border-gray-200 shadow-inner">
        <div className="mx-auto bg-white rounded-xl shadow-xl border border-gray-100 p-6 max-w-4xl">
          {/* Cover */}
          {visibleSections.cover && (
            <div className="mb-6 pb-6 border-b border-gray-100">
              <div className={`flex items-start justify-between ${selectedTemplate === 'luxury' ? 'bg-gray-900 text-white rounded-xl p-4' : ''}`}>
                <div className="space-y-2">
                  {branding.showLogo && (
                    <div className="px-3 py-1 rounded-lg bg-orange-50 text-primary-700 font-semibold inline-flex items-center gap-2 border border-orange-100">
                      <Icons.Plane size={16} /> Travnet
                    </div>
                  )}
                  <h2 className={`text-2xl font-bold ${selectedTemplate === 'luxury' ? 'text-white' : 'text-gray-900'} ${accentClass}`}>
                    {itinerary.name}
                  </h2>
                  <p className={`${selectedTemplate === 'luxury' ? 'text-gray-200' : 'text-gray-600'}`}>
                    {itinerary.destinations.join(', ')} • {itinerary.days.length} Days / {Math.max(itinerary.days.length - 1, 0)} Nights
                  </p>
                  {branding.showClientNameOnCover && (
                    <p className={`${selectedTemplate === 'luxury' ? 'text-gray-300' : 'text-gray-600'}`}>Prepared for: Client Name</p>
                  )}
                </div>
                {branding.showAgencyContact && (
                  <div className="text-right text-xs text-gray-600">
                    <p className="font-semibold text-gray-800">Travnet Agency</p>
                    <p>contact@travnet.com</p>
                    <p>+1 555-0100</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Overview */}
          {visibleSections.overview && (
            <div className="mb-6">
              {sectionTitle('Package Overview')}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1 text-sm text-gray-700">
                  <p><span className="font-semibold text-gray-900">Duration:</span> {itinerary.days.length} Days / {Math.max(itinerary.days.length - 1, 0)} Nights</p>
                  <p><span className="font-semibold text-gray-900">Destinations:</span> {itinerary.destinations.join(', ')}</p>
                  <p><span className="font-semibold text-gray-900">Pax:</span> {itinerary.pax.adults} Adults, {itinerary.pax.children} Children</p>
                  <p><span className="font-semibold text-gray-900">Valid until:</span> {itinerary.validUntil || 'N/A'}</p>
                </div>
                <div className="text-sm text-gray-700">
                  <p className="font-semibold text-gray-900 mb-1">Highlights</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Handpicked stays and curated experiences.</li>
                    <li>Private transfers and guided activities.</li>
                    <li>Customizable based on client preferences.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Days */}
          {visibleSections.days && (
            <div className="mb-6">
              {sectionTitle('Day-wise Itinerary')}
              <div className="space-y-4">
                {itinerary.days.map((day) => (
                  <div key={day.id} className="border border-gray-200 rounded-lg p-4">
                    <p className={`text-sm font-semibold ${accentClass}`}>Day {day.dayNumber}</p>
                    <h4 className="text-base font-bold text-gray-900">{day.title}</h4>
                    <ul className="list-disc list-inside text-sm text-gray-700 mt-2 space-y-1">
                      {day.services.slice(0, 3).map((srv) => (
                        <li key={srv.id}>{srv.title || 'Service'} {srv.time ? `• ${srv.time}` : ''}</li>
                      ))}
                      {day.services.length === 0 && <li>No services added yet.</li>}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Costing */}
          {visibleSections.costing && (
            <div className="mb-6">
              {sectionTitle('Costing')}
              <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
                <div className="space-y-1">
                  <p><span className="font-semibold text-gray-900">Total (all pax):</span> ${totals.grand.toFixed(2)}</p>
                  <p><span className="font-semibold text-gray-900">Per pax:</span> ${totals.perPax.toFixed(2)}</p>
                  <p><span className="font-semibold text-gray-900">Payment terms:</span> 50% advance, 50% before travel</p>
                </div>
                <div className="space-y-1">
                  {(['hotel', 'flight', 'activity', 'transfer', 'meal', 'other'] as const).map((k) => (
                    <p key={k} className="flex justify-between">
                      <span className="capitalize text-gray-600">{k}</span>
                      <span className="font-semibold text-gray-900">${(totals.cats as any)[k]?.toFixed(2) || '0.00'}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Inclusions etc */}
          <div className="grid md:grid-cols-2 gap-4">
            {visibleSections.inclusions && (
              <div className="space-y-2">
                {sectionTitle('Inclusions')}
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {mockLists.inclusions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {visibleSections.exclusions && (
              <div className="space-y-2">
                {sectionTitle('Exclusions')}
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {mockLists.exclusions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {visibleSections.terms && (
              <div className="space-y-2">
                {sectionTitle('Terms & Conditions')}
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {mockLists.terms.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {visibleSections.notes && (
              <div className="space-y-2">
                {sectionTitle('Notes / Remarks')}
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {mockLists.notes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full bg-[#F7F7F7] p-6 gap-4">
      {leftPanel}
      {preview}
    </div>
  );
};

export default QuotationPreview;
