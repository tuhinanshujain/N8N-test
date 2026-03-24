import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Proposal } from "../../types";
import { mockGetProposal, mockLinkProposalItinerary, mockLinkProposalToItinerary } from "../mockProposalsApi";
import { ItineraryBuilder, ItineraryDetail, createBlankItinerary } from "../itineraries/components/ItineraryBuilder";
import { getItineraryById } from "../itineraries/itineraries.api";
import { AttachExistingItineraryModal } from "../quotation/AttachExistingItineraryModal";

interface ProposalBuilderPageProps {
  enquiryId?: string;
  proposalId?: string;
}

const ProposalBuilderPage: React.FC<ProposalBuilderPageProps> = ({ enquiryId, proposalId }) => {
  const params = useParams<{ enquiryId: string; proposalId: string }>();
  const navigate = useNavigate();
  const effectiveEnquiryId = enquiryId || params.enquiryId;
  const effectiveProposalId = proposalId || params.proposalId;
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [itinerary, setItinerary] = useState<ItineraryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [attachOpen, setAttachOpen] = useState(false);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<ItineraryDetail | null>(null);
  const [masterName, setMasterName] = useState("");
  const [savingMaster, setSavingMaster] = useState(false);

  useEffect(() => {
    async function load() {
      if (!effectiveProposalId) {
        setLoading(false);
        return;
      }
      let p = await mockGetProposal(effectiveProposalId);
      if (!p) {
        // create a dummy proposal so deep links still work from static cards
        p = {
          id: effectiveProposalId,
          enquiryId: effectiveEnquiryId || 'ENQ-UNKNOWN',
          title: 'New Quotation',
          status: 'Draft',
          value: 0,
          currency: 'INR',
          createdDate: new Date().toISOString(),
          validUntil: new Date().toISOString(),
        } as Proposal;
      }
      setProposal(p);

      if (p?.itineraryId) {
        const rawItinerary = await getItineraryById(p.itineraryId);
        if (rawItinerary && rawItinerary.id) {
          setItinerary({
            ...createBlankItinerary(rawItinerary.id),
            ...rawItinerary,
          });
        } else {
          setItinerary(createBlankItinerary(p?.itineraryId || `ITN-${Date.now()}`));
        }
      } else {
        setItinerary(createBlankItinerary(p?.id || `ITN-${Date.now()}`));
      }
      setLoading(false);
    }
    load();
  }, [effectiveProposalId]);

  const handleSave = async (draft: ItineraryDetail) => {
    if (!proposal) return;
    setPendingDraft(draft);
    setMasterName(draft.name || proposal.title || "New Itinerary");
    setItinerary(draft);
    const updated = await mockLinkProposalToItinerary(proposal.id, draft.id);
    if (updated) setProposal(updated);
    setSavePromptOpen(true);
  };

  const handleFinalizeSave = async (saveToMaster: boolean) => {
    if (!pendingDraft) return;
    setSavingMaster(true);
    if (saveToMaster) {
      await mockSaveItineraryToMaster({
        ...pendingDraft,
        name: masterName || pendingDraft.name || "Itinerary"
      });
    }
    setSavingMaster(false);
    setSavePromptOpen(false);
    navigate(`/enquiries/${effectiveEnquiryId}`);
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!proposal || !itinerary) return <div className="p-6">Proposal not found.</div>;

  const enquiryCode = effectiveEnquiryId?.toUpperCase();
  const quotationTitle = proposal?.title || "New Quotation";

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF] overflow-hidden">
      <div className="flex-1">
        <ItineraryBuilder
          initialItinerary={itinerary}
          onItineraryChange={setItinerary}
          onSave={handleSave}
          mode="proposal"
          headerMeta={{
            enquiryCode: enquiryCode || '',
            quotationTitle,
            quotationId: proposal.id,
            status: proposal.status || 'Draft',
          }}
          onAttachExisting={() => setAttachOpen(true)}
        />
      </div>

      <AttachExistingItineraryModal
        open={attachOpen}
        onClose={() => setAttachOpen(false)}
        initialSelectedId={itinerary?.id}
        onSelect={(itn) => {
          const converted: ItineraryDetail = {
            id: itn.id,
            name: itn.title,
            destinations: [],
            status: "Draft",
            validUntil: "",
            pax: { adults: itn.adults, children: itn.children },
            days: itn.days.map((d) => ({
              id: d.id,
              dayNumber: d.dayNumber,
              date: d.date,
              title: d.title,
              notes: "",
              services: []
            }))
          };
          setItinerary(converted);
          setAttachOpen(false);
        }}
      />

      {savePromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold text-gray-900">Save this proposal?</p>
                <p className="text-sm text-gray-600">Do you also want to save it to the Itinerary Master?</p>
              </div>
              <button
                onClick={() => setSavePromptOpen(false)}
                className="text-gray-400 hover:text-gray-600 rounded-lg p-1"
              >
                ×
              </button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-600 uppercase">Itinerary name (for master)</label>
              <input
                value={masterName}
                onChange={(e) => setMasterName(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-primary-300 focus:ring-2 focus:ring-orange-100"
                placeholder="e.g., Bali Highlights 6D5N"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => handleFinalizeSave(false)}
                disabled={savingMaster}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50 disabled:opacity-60"
              >
                Skip & Continue
              </button>
              <button
                onClick={() => handleFinalizeSave(true)}
                disabled={savingMaster}
                className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold shadow-sm hover:bg-primary-600 disabled:opacity-60"
              >
                {savingMaster ? 'Saving…' : 'Save to Master & Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProposalBuilderPage;
