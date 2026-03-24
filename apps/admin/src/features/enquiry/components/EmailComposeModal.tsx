
import React from 'react';
import { Icons } from '../../Icons';
import { EmailComposeModalProps } from '../types';

export const EmailComposeModal: React.FC<EmailComposeModalProps> = ({ isOpen, onClose, clientName, clientEmail, enquiryId }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <Icons.Email size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Compose Email</h3>
              <p className="text-xs text-gray-500">Ref: {enquiryId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200">
              <Icons.More size={20} />
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200">
              <Icons.Close size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid gap-4">
            <div className="flex items-center border-b border-gray-100 py-2">
              <label className="w-16 text-sm font-medium text-gray-500">To:</label>
              <div className="flex-1 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md text-sm text-gray-800 border border-gray-200">
                  {clientName} &lt;{clientEmail}&gt;
                  <button className="hover:text-red-500"><Icons.Close size={14} /></button>
                </span>
                <input type="text" className="flex-1 outline-none text-sm min-w-[100px]" placeholder="Add recipients..." />
              </div>
              <div className="flex text-xs text-blue-600 gap-3 px-2">
                <button className="hover:underline">Cc</button>
                <button className="hover:underline">Bcc</button>
              </div>
            </div>

            <div className="flex items-center border-b border-gray-100 py-2">
              <label className="w-16 text-sm font-medium text-gray-500">Subject:</label>
              <input 
                type="text" 
                defaultValue={`Proposal for your Trip to Bali [${enquiryId}]`}
                className="flex-1 outline-none text-sm font-medium text-gray-900" 
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500">Template:</span>
                <select className="text-sm border-gray-300 rounded-md py-1 px-2 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none">
                  <option>Standard Proposal</option>
                  <option>Follow-up 1</option>
                  <option>Booking Confirmation</option>
                </select>
              </div>
              <button className="text-xs text-blue-600 font-medium hover:underline">Manage Templates</button>
            </div>
          </div>

          <div className="min-h-[250px] border border-gray-200 rounded-lg p-4 text-sm text-gray-800 leading-relaxed focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-shadow">
            <p>Dear {clientName},</p>
            <br/>
            <p>Thank you for choosing Travnet for your upcoming trip to Bali.</p>
            <p>Please find attached the detailed itinerary and quotation as discussed.</p>
            <br/>
            <p>Highlights:</p>
            <ul className="list-disc pl-5 space-y-1 my-2">
                <li>5 Nights / 6 Days</li>
                <li>Luxury accommodation at The Stones Hotel</li>
                <li>Private transfers and guided tours</li>
            </ul>
            <br/>
            <p>Let me know if you would like to make any changes.</p>
            <br/>
            <p>Best regards,</p>
            <p><strong>Alex Morgan</strong></p>
            <p className="text-gray-500 text-xs mt-1">Travel Consultant | Travnet.io</p>
          </div>

          {/* Attachments Area */}
          <div className="flex gap-3 overflow-x-auto py-2">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg min-w-fit">
              <div className="p-1.5 bg-red-100 text-red-600 rounded">
                <Icons.File size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-700">Bali_Itinerary_v1.pdf</span>
                <span className="text-[10px] text-gray-400">2.4 MB</span>
              </div>
              <button className="text-gray-400 hover:text-red-500 ml-2">
                <Icons.Close size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors" title="Attach File">
              <Icons.Paperclip size={20} />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors" title="Insert Image">
              <Icons.Image size={20} />
            </button>
            <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors" title="Schedule">
              <Icons.Calendar size={20} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
            >
              Discard
            </button>
            <div className="flex items-center">
                <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-l-lg hover:bg-blue-700 border-r border-blue-700 transition-colors">
                Send Email
                </button>
                <button className="px-2 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition-colors">
                    <Icons.ChevronDown size={16} />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
