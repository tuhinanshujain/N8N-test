
import React from 'react';
import { Icons } from '../../Icons';
import { Enquiry } from '../types';
import { ActionMenu } from '@travnet/ui';

interface EnquiryCardViewProps {
  enquiries: Enquiry[];
  onEnquiryClick: (enquiry: Enquiry) => void;
  onAction: (action: string, enquiry: Enquiry) => void;
}



export const EnquiryCardView: React.FC<EnquiryCardViewProps> = ({ enquiries, onEnquiryClick, onAction }) => {
  const statusTone = (status?: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Contacted':
      case 'Follow-Up':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Quoted':
      case 'Quotation Sent':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Negotiating':
      case 'In Progress':
        return 'bg-orange-50 text-orange-700 border-orange-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 px-2 sm:px-0">
      {enquiries.map((enquiry) => {
        const initials = enquiry.clientName ? enquiry.clientName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() : '?';
        return (
          <div
            key={enquiry.id}
            onClick={() => onEnquiryClick(enquiry)}
            className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 shadow-sm hover:shadow-md sm:hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group flex flex-col h-full"
          >
            <div className="p-3 sm:p-4 flex items-start justify-between">
              <div className="space-y-1.5 sm:space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border ${statusTone(enquiry.status)} whitespace-nowrap`}>
                    {enquiry.status || 'Status'}
                  </span>
                  <Icons.Flag className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-rose-400 opacity-0 group-hover:opacity-100 transition" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{enquiry.clientName}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 truncate">{enquiry.email || ''}</p>
                  <p className="text-xs sm:text-sm text-slate-700 font-medium">{enquiry.phone || ''}</p>
                </div>
              </div>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs sm:text-sm shadow-inner ml-2 flex-shrink-0">
                {initials}
              </div>
            </div>

            <div className="px-3 sm:px-4 pb-3 sm:pb-4 space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-slate-700 flex-1">
              <div className="flex items-center gap-2">
                <Icons.Map className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500 flex-shrink-0" />
                <span className="font-medium sm:font-semibold text-slate-800 truncate">{enquiry.destination || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icons.Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500 flex-shrink-0" />
                <span className="truncate">{enquiry.travelDate || '—'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Icons.Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-orange-500 flex-shrink-0" />
                <span className="truncate">{enquiry.budget || '—'}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 mt-1 sm:mt-2">
                {enquiry.notes || 'Interested in curated experiences and comfort stays.'}
              </p>
            </div>

            <div className="px-3 sm:px-4 py-2 sm:py-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r from-white to-orange-50/40 rounded-b-xl sm:rounded-b-2xl gap-1 sm:gap-2">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[12px] text-slate-500 w-full sm:w-auto">
                <Icons.Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">Created: {enquiry.createdDate || '-'}</span>
              </div>
              <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-semibold bg-orange-50 text-orange-600 border border-orange-100 whitespace-nowrap">
                {enquiry.source || 'Website'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
