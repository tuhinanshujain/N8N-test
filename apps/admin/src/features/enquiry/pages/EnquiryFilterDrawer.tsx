
import React from 'react';
import { Icons } from '../../Icons';
import type { EnquiryFilterDrawerProps } from "../types";

export const EnquiryFilterDrawer: React.FC<EnquiryFilterDrawerProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]" onClick={onClose} />
      <div className={`fixed inset-y-0 right-0 z-50 w-[350px] bg-white shadow-2xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col`}>
        
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-gray-900">Filters</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><Icons.Close size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {/* Sections */}
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Status</label>
                <div className="space-y-2">
                    {['New', 'In Progress', 'Quotation Sent', 'Follow-Up', 'Closed', 'Lost'].map(status => (
                        <label key={status} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                            <span className="text-sm text-gray-700">{status}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Assigned Agent</label>
                <select className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-primary-500">
                    <option>All Agents</option>
                    <option>Alex Morgan</option>
                    <option>Sarah Jenkins</option>
                    <option>Mike Ross</option>
                </select>
            </div>

             <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Lead Source</label>
                <div className="flex flex-wrap gap-2">
                    {['WhatsApp', 'Website', 'Facebook', 'Manual', 'Referral'].map(source => (
                        <button key={source} className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-full hover:bg-gray-50 text-gray-600">
                            {source}
                        </button>
                    ))}
                </div>
            </div>

             <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-3 block">Date Range</label>
                <div className="grid grid-cols-2 gap-3">
                    <input type="date" className="px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    <input type="date" className="px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                </div>
            </div>
        </div>

        <div className="p-5 border-t border-gray-100 bg-gray-50 flex gap-3">
            <button className="flex-1 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 bg-white border border-gray-300 rounded-lg">Reset</button>
            <button className="flex-1 py-2.5 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow-sm">Apply Filters</button>
        </div>
      </div>
    </>
  );
};
