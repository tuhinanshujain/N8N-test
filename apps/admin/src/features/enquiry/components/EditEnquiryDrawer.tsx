
import React from 'react';
import { Icons } from '../../Icons';
import { EditEnquiryDrawerProps } from '../types';

export const EditEnquiryDrawer: React.FC<EditEnquiryDrawerProps> = ({ isOpen, onClose, enquiry }) => {
  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px] transition-opacity" 
        onClick={onClose}
      />
      <div className={`fixed inset-y-0 right-0 z-50 w-[480px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Edit Enquiry</h2>
            <p className="text-xs text-gray-500">{enquiry.id}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <Icons.Close size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F9FAFB]">
            
            {/* Overview Section */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Overview</h3>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Status</label>
                        <select defaultValue={enquiry.status} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                            <option>New</option>
                            <option>Follow-Up</option>
                            <option>Quotation Sent</option>
                            <option>In Progress</option>
                            <option>Converted</option>
                            <option>Lost</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Priority</label>
                        <select defaultValue="High" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Source</label>
                        <select defaultValue={enquiry.source} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                            <option>Manual</option>
                            <option>WhatsApp</option>
                            <option>Website</option>
                            <option>Referral</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Assigned To</label>
                        <select defaultValue={enquiry.assignedTo.name} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                            <option>Alex Morgan</option>
                            <option>Sarah Jenkins</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Travel Requirements Section */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Requirements</h3>
                
                <div>
                     <label className="block text-xs font-medium text-gray-600 mb-1.5">Title</label>
                     <input type="text" defaultValue="Bali Leisure Trip" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Travel Type</label>
                         <select defaultValue={enquiry.travelType || "Leisure"} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                            <option>Leisure</option>
                            <option>Business</option>
                            <option>Honeymoon</option>
                         </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Budget</label>
                        <input type="text" defaultValue={enquiry.budget} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                </div>

                <div>
                     <label className="block text-xs font-medium text-gray-600 mb-1.5">Destinations</label>
                     <input type="text" defaultValue={enquiry.destination} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                </div>
                
                <div>
                     <label className="block text-xs font-medium text-gray-600 mb-1.5">Travel Dates</label>
                     <input type="text" defaultValue={enquiry.travelDate} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Adults</label>
                        <input type="number" defaultValue={enquiry.pax.adults} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Children</label>
                        <input type="number" defaultValue={enquiry.pax.children} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                     <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">Infants</label>
                        <input type="number" defaultValue={enquiry.pax.infants} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
                    </div>
                </div>
            </div>

             {/* Notes */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <label className="block text-xs font-medium text-gray-600 mb-2">Special Requests</label>
                <textarea 
                    rows={3}
                    defaultValue="Client prefers 4-star hotels near the beach. Vegetarian meal options required for flights."
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                ></textarea>
            </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors">
                Cancel
            </button>
            <button onClick={onClose} className="px-6 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm transition-colors">
                Save Changes
            </button>
        </div>
      </div>
    </>
  );
};
