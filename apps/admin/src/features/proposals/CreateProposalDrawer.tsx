import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icons } from "../Icons";
import { Proposal } from "../../types";
import {
  mockListItineraryTemplates,
  mockCreateBlankMasterItinerary,
  mockCloneMasterItinerary,
  mockCreateProposal,
  MasterItinerary
} from "../mockProposalsApi";

interface CreateProposalDrawerProps {
  open: boolean;
  enquiryId: string;
  onClose: () => void;
  onCreated?: (payload: { proposal: Proposal; startFrom: StartFrom; templateId?: string }) => void;
}

type StartFrom = "blank" | "template";

export const CreateProposalDrawer: React.FC<CreateProposalDrawerProps> = ({ open, onClose, enquiryId, onCreated }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<"Draft" | "Sent">("Draft");
  const [validUntil, setValidUntil] = useState<string>("");
  const [currency, setCurrency] = useState("USD");
  const [startFrom, setStartFrom] = useState<StartFrom>("blank");
  const [templateId, setTemplateId] = useState<string>("");
  const [description, setDescription] = useState("");
  const [templates, setTemplates] = useState<MasterItinerary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    mockListItineraryTemplates().then(setTemplates).catch(console.error);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setTitle("");
      setStatus("Draft");
      setValidUntil("");
      setCurrency("USD");
      setStartFrom("blank");
      setTemplateId("");
      setDescription("");
    }
  }, [open]);

  const handleCreate = async () => {
    if (!title.trim()) return;
    if (startFrom === "template" && !templateId) return;
    setLoading(true);
    try {
      let master;
      if (startFrom === "blank") {
        master = await mockCreateBlankMasterItinerary({ name: title.trim(), enquiryId });
      } else {
        master = await mockCloneMasterItinerary({ templateId, name: title.trim(), enquiryId });
      }

      const proposal = await mockCreateProposal({
        enquiryId,
        title: title.trim(),
        status,
        validUntil: validUntil || undefined,
        currency,
        description,
        masterItineraryId: master.id
      });
      onCreated?.({ proposal, startFrom, templateId: startFrom === "template" ? templateId : undefined });
      navigate(`/enquiries/${enquiryId}/proposals/${proposal.id}/edit`);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-xl bg-white h-full shadow-2xl animate-in slide-in-from-right duration-200 flex flex-col">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Create New Proposal</h3>
            <p className="text-xs text-gray-500">Start a new proposal for this enquiry</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Icons.Close size={20} />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Proposal Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bali Luxury Trip - Option 1"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Draft" | "Sent")}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option>Draft</option>
                <option>Sent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="INR">INR</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Start From</label>
              <select
                value={startFrom}
                onChange={(e) => {
                  setStartFrom(e.target.value as StartFrom);
                  setTemplateId("");
                }}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="blank">Blank Canvas</option>
                <option value="template">Use Template</option>
              </select>
            </div>
          </div>

          {startFrom === "template" && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Choose Template</label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="">Select template</option>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} {tpl.destination ? `- ${tpl.destination}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Description (Internal)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes for internal team..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
            />
          </div>
        </div>

        <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !title.trim() || (startFrom === "template" && !templateId)}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm transition-colors disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create & Edit"}
          </button>
        </div>
      </div>
    </div>
  );
};
