import React, { useMemo, useState } from "react";
import { Proposal } from "../../types";
import { Icons } from "../Icons";

interface SendQuotationModalProps {
  open: boolean;
  onClose: () => void;
  proposal: Proposal | null;
  shareUrl?: string;
  onMarkSent: () => Promise<void> | void;
}

export const SendQuotationModal: React.FC<SendQuotationModalProps> = ({ open, onClose, proposal, shareUrl, onMarkSent }) => {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [submitting, setSubmitting] = useState(false);

  const previewMessage = useMemo(() => {
    if (!proposal) return "";
    return `Hi there,\n\nPlease find your quotation "${proposal.title}". You can view it here: ${shareUrl ?? ""}\n\nLet me know if you want any changes.`;
  }, [proposal, shareUrl]);

  if (!open || !proposal) return null;

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState("copied");
    } catch (err) {
      console.error(err);
      setCopyState("error");
    } finally {
      setTimeout(() => setCopyState("idle"), 2000);
    }
  };

  const handleMarkSent = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await onMarkSent();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Send quotation to client</h3>
            <p className="text-xs text-gray-500">Share this quotation link via WhatsApp or email.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Icons.Close size={16} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-700">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-gray-500 uppercase">Quotation</p>
                <p className="font-semibold text-gray-900">{proposal.title}</p>
                {proposal.enquiryId && <p className="text-xs text-gray-500">Enquiry: {proposal.enquiryId}</p>}
                <p className="text-xs text-gray-500">
                  Total value: <span className="font-semibold text-gray-900">{proposal.currency} {proposal.value.toLocaleString()}</span>
                </p>
                {proposal.validUntil && <p className="text-xs text-gray-500">Valid until {proposal.validUntil}</p>}
              </div>
              <div className="text-right text-xs text-gray-500">
                <p>Status</p>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-100 font-semibold uppercase text-[10px]">
                  {proposal.status}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-700">Share link</label>
              {copyState === "copied" && <span className="text-[11px] text-green-600">Copied</span>}
              {copyState === "error" && <span className="text-[11px] text-red-600">Copy failed</span>}
            </div>
            <div className="relative">
              <input
                value={shareUrl ?? ""}
                readOnly
                className="w-full pr-28 pl-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-100"
                placeholder="Generating link..."
              />
              <button
                onClick={handleCopy}
                disabled={!shareUrl}
                className="absolute right-1 top-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-700">Message preview</p>
            <textarea
              readOnly
              value={previewMessage}
              className="w-full min-h-[120px] text-sm text-gray-700 border border-gray-200 rounded-lg bg-gray-50 p-3 leading-relaxed resize-none"
            />
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleMarkSent}
            disabled={submitting}
            className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg shadow-sm hover:bg-primary-600 disabled:opacity-60"
          >
            {submitting ? "Marking..." : "Mark as Sent"}
          </button>
        </div>
      </div>
    </div>
  );
};
