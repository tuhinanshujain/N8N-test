
import React, { useState } from 'react';
import { Icons } from '../Icons';
import  {NewProposalModalProps} from "../types"



type StartFrom = 'blank' | 'template' | 'copy';

export const NewProposalModal: React.FC<NewProposalModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [title, setTitle] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [startFrom, setStartFrom] = useState<StartFrom>('blank');
  const [templateId, setTemplateId] = useState<string>('');
  const [copyId, setCopyId] = useState<string>('');

  const templateOptions = [
    { id: 'LIB-ITY-001', name: 'Bali 5D4N Leisure' },
    { id: 'LIB-ITY-002', name: 'Dubai 4D3N City Break' }
  ];

  const copyOptions = [
    { id: 'HIST-001', name: 'Paris & Rome Classic' },
    { id: 'HIST-002', name: 'Tokyo Culture Escape' }
  ];
  
  if (!isOpen) return null;

  const handleCreate = () => {
    if (startFrom === 'template' && !templateId) return;
    if (startFrom === 'copy' && !copyId) return;
    // In a real app, this would be an API call
    const newProposal = {
        id: `PRO-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
        title: title || 'New Proposal',
        status: 'Draft',
        value: 0,
        currency: currency,
        createdDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) // +7 days
    };
    onCreate({ proposal: newProposal, startFrom, templateId, copyId });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Create New Proposal</h3>
            <p className="text-xs text-gray-500">Start a new proposal for this enquiry</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <Icons.Close size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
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
              <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none">
                <option>Draft</option>
                <option>Sent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Valid Until</label>
              <input type="date" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" />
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
                    setTemplateId('');
                    setCopyId('');
                  }}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
                >
                    <option value="blank">Blank Canvas</option>
                    <option value="template">Use Template</option>
                    <option value="copy">Copy Existing</option>
                </select>
             </div>
          </div>

          {startFrom === 'template' && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Choose Template</label>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="">Select template</option>
                {templateOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {startFrom === 'copy' && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Copy itinerary from</label>
              <select
                value={copyId}
                onChange={(e) => setCopyId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="">Select previous proposal</option>
                {copyOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Description (Internal)</label>
            <textarea 
              rows={3} 
              placeholder="Notes for internal team..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
            ></textarea>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm transition-colors disabled:opacity-60"
            disabled={(startFrom === 'template' && !templateId) || (startFrom === 'copy' && !copyId)}
          >
            Create & Edit
          </button>
        </div>
      </div>
    </div>
  );
};
