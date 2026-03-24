import React, { useMemo, useState } from 'react';
import { Icons } from '../Icons';
import { Proposal, Itinerary, DayPlan, ActivityItem } from '../../types';
import { AttachExistingItineraryModal } from '../quotation/AttachExistingItineraryModal';
import toast from 'react-hot-toast';
import { enquiryApi } from '../enquiry.api';
import { SendQuotationModal } from '../quotation/SendQuotationModal';

 
const makeEmptyItinerary = (title: string): Itinerary => ({
  id: `ITN-${Date.now()}`,
  title,
  enquiryId: 'ENQ-TEMP',
  adults: 2,
  children: 0,
  days: [
    { id: 'day-1', dayNumber: 1, title: 'Arrival', date: 'Day 1', location: '', items: [] as ActivityItem[] }
  ]
});

const templateLibrary: Itinerary[] = [
  {
    id: 'LIB-ITY-001',
    title: 'Bali 5D4N Leisure',
    enquiryId: 'LIB',
    adults: 2,
    children: 1,
    days: [
      { id: 'd1', dayNumber: 1, title: 'Arrival & Beach', date: 'Day 1', location: 'Seminyak', items: [] },
      { id: 'd2', dayNumber: 2, title: 'Ubud Highlights', date: 'Day 2', location: 'Ubud', items: [] }
    ]
  },
  {
    id: 'LIB-ITY-002',
    title: 'Dubai 4D3N City Break',
    enquiryId: 'LIB',
    adults: 2,
    children: 0,
    days: [
      { id: 'd1', dayNumber: 1, title: 'Arrival & Marina', date: 'Day 1', location: 'Dubai', items: [] },
      { id: 'd2', dayNumber: 2, title: 'Desert Safari', date: 'Day 2', location: 'Dubai', items: [] }
    ]
  }
];

const copyLibrary: Itinerary[] = [
  {
    id: 'HIST-001',
    title: 'Paris & Rome Classic',
    enquiryId: 'HIST',
    adults: 2,
    children: 0,
    days: [
      { id: 'd1', dayNumber: 1, title: 'Arrive Paris', date: 'Day 1', location: 'Paris', items: [] },
      { id: 'd2', dayNumber: 2, title: 'Rome Colosseum', date: 'Day 2', location: 'Rome', items: [] }
    ]
  },
  {
    id: 'HIST-002',
    title: 'Tokyo Culture Escape',
    enquiryId: 'HIST',
    adults: 2,
    children: 1,
    days: [
      { id: 'd1', dayNumber: 1, title: 'Shibuya & Asakusa', date: 'Day 1', location: 'Tokyo', items: [] }
    ]
  }
];

export const ProposalEditor: React.FC<ProposalEditorProps> = ({ proposal, onClose, startFrom = 'blank', templateId, copyId }) => {
  const [currentProposal, setCurrentProposal] = useState<Proposal>(proposal);
  const [title, setTitle] = useState(proposal.title);
  const status = currentProposal.status;
  const [itinerarySource, setItinerarySource] = useState<'attach' | 'new' | 'copy'>('attach');
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [saveToMaster, setSaveToMaster] = useState(true);
  const [showAttach, setShowAttach] = useState(false);
  const [showCopy, setShowCopy] = useState(false);
  const [costInputs, setCostInputs] = useState({
    currency: proposal.currency,
    total: proposal.value,
    perPax: Math.round(proposal.value / 3)
  });
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | undefined>();

  React.useEffect(() => {
    if (startFrom === 'blank') {
      setItinerary(makeEmptyItinerary(title));
      setItinerarySource('new');
    } else if (startFrom === 'template') {
      const existing = templateLibrary.find((t) => t.id === templateId);
      if (existing) {
        setItinerary({ ...existing, id: `${existing.id}-clone-${Date.now()}` });
      } else {
        setShowAttach(true);
      }
      setItinerarySource('attach');
    } else if (startFrom === 'copy') {
      const existing = copyLibrary.find((t) => t.id === copyId);
      if (existing) {
        setItinerary({ ...existing, id: `${existing.id}-clone-${Date.now()}` });
      } else {
        setShowCopy(true);
      }
      setItinerarySource('copy');
    }
  }, [startFrom, templateId, copyId, title]);

  const totals = useMemo(() => {
    if (!itinerary) return 0;
    return itinerary.days.reduce(
      (acc, d) => acc + d.items.reduce((sum, i) => sum + (i.costing?.sellingPrice || 0), 0),
      0
    );
  }, [itinerary]);

  const addDay = () => {
    if (!itinerary) return;
    const newDay: DayPlan = {
      id: `day-${Date.now()}`,
      dayNumber: itinerary.days.length + 1,
      title: `Day ${itinerary.days.length + 1}`,
      date: `Day ${itinerary.days.length + 1}`,
      location: '',
      items: []
    };
    setItinerary({ ...itinerary, days: [...itinerary.days, newDay] });
  };

  const addItem = (dayId: string, type: ActivityItem['type']) => {
    if (!itinerary) return;
    const newItem: ActivityItem = {
      id: `item-${Date.now()}`,
      type,
      title: `New ${type}`,
      description: 'Edit details...',
      costing: { vendorBase: 0, taxPercent: 0, markupPercent: 0, sellingPrice: 0 }
    };
    setItinerary({
      ...itinerary,
      days: itinerary.days.map((d) => (d.id === dayId ? { ...d, items: [...d.items, newItem] } : d))
    });
  };

  const handleOpenSendModal = async () => {
    try {
      setCurrentProposal((prev) => ({ ...prev, title }));
      const enquiryId = (currentProposal as any).enquiryId || (proposal as any).enquiryId;
      if (!enquiryId) {
        toast.error('Missing enquiry id for sending proposal');
        return;
      }
      const result = await enquiryApi.sendEnquiryProposal(enquiryId, currentProposal.id);
      const fallbackUrl = result.token
        ? `${window.location.origin}/proposal/${encodeURIComponent(result.proposalId)}?t=${result.token}`
        : undefined;
      setShareUrl(result.shareUrl || fallbackUrl);
      setCurrentProposal((prev) => ({
        ...prev,
        status: 'Sent',
        updatedAt: new Date().toISOString(),
      }));
      setSendModalOpen(true);
    } catch (err) {
      toast.error('Failed to send proposal');
      console.error(err);
    }
  };

  const handleMarkSent = async () => {
    setCurrentProposal((prev) => ({
      ...prev,
      status: 'Sent',
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F7F7] -m-6 relative">
      <AttachExistingItineraryModal
        open={showAttach}
        onClose={() => setShowAttach(false)}
        onSelect={(itn) => setItinerary(itn)}
        itineraries={templateLibrary}
        title="Select Itinerary from Library"
        description="Attach a master itinerary as the base for this proposal."
      />
      <AttachExistingItineraryModal
        open={showCopy}
        onClose={() => setShowCopy(false)}
        onSelect={(itn) => setItinerary(itn)}
        itineraries={copyLibrary}
        title="Copy existing proposal itinerary"
        description="Choose from previously sent proposals."
      />
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-1 text-gray-500 hover:text-gray-700">
            <Icons.Back size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500">Enquiries / Proposals / {proposal.id}</p>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                {status}
              </span>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg font-bold text-gray-900 bg-transparent border-b border-dashed border-gray-200 focus:outline-none focus:border-primary-300"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-gray-900 flex items-center gap-1">
            <Icons.Preview size={14} /> Preview
          </button>
          <button className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 flex items-center gap-1">
            <Icons.Export size={14} /> Export / Share
          </button>
          <button
            onClick={handleOpenSendModal}
            className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-md hover:bg-primary-600 flex items-center gap-1"
          >
            <Icons.Send size={14} /> Send to Client
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6 overflow-y-auto pb-28">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-sm font-semibold text-gray-900 mb-3">Itinerary for this proposal</p>
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2">
              <input
                type="radio"
                checked={itinerarySource === 'attach'}
                onChange={() => setItinerarySource('attach')}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Use existing itinerary from library</p>
                <p className="text-xs text-gray-600 mb-2">Attach a master itinerary and personalize it for this client.</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setItinerarySource('attach');
                      setShowAttach(true);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-100 rounded-lg hover:bg-primary-100"
                  >
                    Choose from Itinerary Library
                  </button>
                  {itinerary && (
                    <button onClick={() => setItinerary(null)} className="px-3 py-1.5 text-xs text-gray-600 border rounded-lg">
                      Detach
                    </button>
                  )}
                </div>
                {itinerary && (
                  <div className="mt-2 text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <p className="font-semibold text-gray-900">{itinerary.title}</p>
                    <p>{itinerary.days.length} days itinerary</p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <input
                type="radio"
                checked={itinerarySource === 'new'}
                onChange={() => {
                  setItinerarySource('new');
                  setItinerary(makeEmptyItinerary(title));
                }}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Create a new itinerary</p>
                <p className="text-xs text-gray-600 mb-2">Start fresh and optionally save to the master library.</p>
                {itinerarySource === 'new' && (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={saveToMaster}
                        onChange={(e) => setSaveToMaster(e.target.checked)}
                      />
                      Save this itinerary to master library after creation
                    </label>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <input
                type="radio"
                checked={itinerarySource === 'copy'}
                onChange={() => setItinerarySource('copy')}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900">Copy existing proposal</p>
                <p className="text-xs text-gray-600 mb-2">Reuse an itinerary sent to other clients.</p>
                <button
                  onClick={() => {
                    setItinerarySource('copy');
                    setShowCopy(true);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Choose from sent proposals
                </button>
              </div>
            </div>
          </div>
        </div>

        {itinerary && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-gray-900">Proposal Itinerary</h4>
              <button onClick={addDay} className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-md hover:bg-primary-600">
                <Icons.Plus size={14} /> Add Day
              </button>
            </div>
            <div className="space-y-4">
              {itinerary.days.map((day) => (
                <div key={day.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Day {day.dayNumber} – {day.title}
                      </p>
                      <p className="text-xs text-gray-500">{day.date}</p>
                    </div>
                    <div className="flex gap-2">
                      {['flight', 'hotel', 'activity', 'transfer'].map((t) => (
                        <button
                          key={t}
                          onClick={() => addItem(day.id, t as ActivityItem['type'])}
                          className="px-2 py-1 text-[11px] font-medium bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
                        >
                          + {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    {day.items.length === 0 && (
                      <p className="text-xs text-gray-500 bg-white border border-dashed border-gray-200 rounded-md p-2">No services added yet.</p>
                    )}
                    {day.items.map((item) => (
                      <div key={item.id} className="bg-white border border-gray-200 rounded-md p-2">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-gray-900">{item.title}</p>
                            <p className="text-xs text-gray-500">{item.description}</p>
                          </div>
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                            {item.type}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-gray-900">Proposal Cost Summary</h4>
            <button
              className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
              onClick={() =>
                setCostInputs((p) => ({
                  ...p,
                  total: totals || p.total,
                  perPax: totals && itinerary ? Math.round(totals / Math.max(1, itinerary.adults + itinerary.children)) : p.perPax
                }))
              }
            >
              Recalculate
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <label className="space-y-1">
              <span className="text-xs text-gray-500">Total (all travelers)</span>
              <input
                type="number"
                value={costInputs.total}
                onChange={(e) => setCostInputs({ ...costInputs, total: Number(e.target.value) || 0 })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-gray-500">Per person</span>
              <input
                type="number"
                value={costInputs.perPax}
                onChange={(e) => setCostInputs({ ...costInputs, perPax: Number(e.target.value) || 0 })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-gray-500">Currency</span>
              <input
                value={costInputs.currency}
                onChange={(e) => setCostInputs({ ...costInputs, currency: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 px-6 py-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">Last saved 2 mins ago</span>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
            Save draft
          </button>
          <button className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
            Export / Share
          </button>
          <button
            onClick={handleOpenSendModal}
            className="px-3 py-1.5 text-xs font-medium bg-primary-500 text-white rounded-md hover:bg-primary-600"
          >
            Send to client
          </button>
        </div>
      </div>

      <SendQuotationModal
        open={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        proposal={currentProposal}
        shareUrl={shareUrl}
        onMarkSent={handleMarkSent}
      />
    </div>
  );
};





