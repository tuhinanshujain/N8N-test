
import React, { useState } from 'react';
import { Icons } from '../../Icons';
import {WhatsAppDrawerProps} from "../types"


export const WhatsAppDrawer: React.FC<WhatsAppDrawerProps> = ({ isOpen, onClose, clientName, phone }) => {
  const [message, setMessage] = useState('');

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity" 
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`fixed inset-y-0 right-0 z-50 w-[450px] bg-white shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-[#008069] text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold backdrop-blur-sm">
              {clientName.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h3 className="font-semibold text-white">{clientName}</h3>
              <p className="text-xs text-green-100 flex items-center gap-1">
                <Icons.WhatsApp size={12} /> {phone}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <Icons.Close size={24} />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-[#E5DDD5] p-4 overflow-y-auto space-y-4">
          {/* Date Divider */}
          <div className="flex justify-center">
            <span className="bg-[#E1F3FB] text-gray-600 text-[10px] uppercase font-bold px-3 py-1 rounded-full shadow-sm border border-blue-100">Today</span>
          </div>

          {/* Messages */}
          <div className="flex justify-end">
            <div className="bg-[#D9FDD3] p-3 rounded-lg rounded-tr-none shadow-sm max-w-[80%]">
              <p className="text-sm text-gray-800">Hello Farhan, here is the updated itinerary for Bali.</p>
              <div className="flex justify-end items-center gap-1 mt-1">
                <span className="text-[10px] text-gray-500">10:30 AM</span>
                <Icons.Success size={12} className="text-blue-500" />
              </div>
            </div>
          </div>

          <div className="flex justify-start">
            <div className="bg-white p-3 rounded-lg rounded-tl-none shadow-sm max-w-[80%]">
              <p className="text-sm text-gray-800">Thanks! Can we include the Nusa Penida tour as well?</p>
              <div className="flex justify-end items-center gap-1 mt-1">
                <span className="text-[10px] text-gray-500">10:45 AM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Templates */}
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 overflow-x-auto whitespace-nowrap scrollbar-hide">
          <button className="inline-block px-3 py-1 bg-white border border-gray-300 rounded-full text-xs text-gray-600 mr-2 hover:border-green-500 hover:text-green-600 transition-colors">
            👋 Greeting
          </button>
          <button className="inline-block px-3 py-1 bg-white border border-gray-300 rounded-full text-xs text-gray-600 mr-2 hover:border-green-500 hover:text-green-600 transition-colors">
            📄 Send Quote
          </button>
          <button className="inline-block px-3 py-1 bg-white border border-gray-300 rounded-full text-xs text-gray-600 mr-2 hover:border-green-500 hover:text-green-600 transition-colors">
            ✅ Confirmation
          </button>
          <button className="inline-block px-3 py-1 bg-white border border-gray-300 rounded-full text-xs text-gray-600 mr-2 hover:border-green-500 hover:text-green-600 transition-colors">
            📅 Follow-up
          </button>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-[#F0F2F5] border-t border-gray-200">
          <div className="flex items-end gap-2">
            <button className="p-2 text-gray-500 hover:text-gray-700">
              <Icons.Paperclip size={20} />
            </button>
            <div className="flex-1 bg-white rounded-lg border border-gray-300 focus-within:ring-1 focus-within:ring-[#008069] overflow-hidden">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                rows={1}
                className="w-full px-3 py-2 text-sm focus:outline-none resize-none"
                style={{ minHeight: '40px', maxHeight: '100px' }}
              />
            </div>
            <button className="p-2 bg-[#008069] text-white rounded-full hover:bg-[#006C59] shadow-sm transition-colors">
              <Icons.Send size={20} className="ml-0.5" />
            </button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-gray-400">Powered by Official WhatsApp Business API</p>
          </div>
        </div>
      </div>
    </>
  );
};
