import React, { useMemo, useState } from 'react';
import { Icons } from '../../Icons';
import { Enquiry, EnquiryStatus, EnquiryKanbanViewProps } from '../types';
import { ActionMenu } from '@travnet/ui';

import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';

const COLUMNS: { id: EnquiryStatus, label: string, color: string }[] = [
  { id: 'New', label: 'New', color: 'bg-purple-100 text-purple-700' },
  { id: 'Follow-Up', label: 'Contacted', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'Quotation Sent', label: 'Quoted', color: 'bg-blue-100 text-blue-700' },
  { id: 'In Progress', label: 'Negotiating', color: 'bg-orange-100 text-orange-700' },
  { id: 'Closed', label: 'Converted', color: 'bg-green-100 text-green-700' },
  { id: 'Lost', label: 'Lost', color: 'bg-red-100 text-red-700' },
];

export const EnquiryKanbanView: React.FC<EnquiryKanbanViewProps> = ({ enquiries, onEnquiryClick, onAction, onStatusChange }) => {
  const [columnSort, setColumnSort] = useState<Record<EnquiryStatus, 'id' | 'client'>>(
    () =>
      COLUMNS.reduce((acc, col) => {
        acc[col.id] = 'id';
        return acc;
      }, {} as Record<EnquiryStatus, 'id' | 'client'>)
  );

  const sortedBy = (col: EnquiryStatus, list: Enquiry[]) => {
    const mode = columnSort[col];
    if (mode === 'client') {
      return [...list].sort((a, b) => a.clientName.localeCompare(b.clientName));
    }
    return [...list].sort((a, b) => a.id.localeCompare(b.id));
  };

  const grouped = useMemo(() => {
    // Initialize with all possible statuses
    const g = {} as Record<EnquiryStatus, Enquiry[]>;
    const allStatuses: EnquiryStatus[] = [
      'New',
      'Contacted',
      'Follow-Up',
      'Quoted',
      'Quotation Sent',
      'Negotiating',
      'In Progress',
      'Converted',
      'Lost',
      'Draft',
      'Pending',
      'Closed'
    ];
    
    // Initialize empty arrays for all statuses
    allStatuses.forEach(status => {
      g[status] = [];
    });
    
    // Group enquiries by status
    enquiries.forEach((enquiry) => {
      const status = enquiry.status || 'New';
      if (g[status as EnquiryStatus]) {
        g[status as EnquiryStatus].push(enquiry);
      } else {
        // If status is not in our list, add it to 'New' as fallback
        g['New'].push(enquiry);
      }
    });
    
    return g;
  }, [enquiries]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination, source } = result;
    const destStatus = destination.droppableId as EnquiryStatus;
    const sourceStatus = source.droppableId as EnquiryStatus;
    if (destStatus !== sourceStatus && onStatusChange) {
      onStatusChange(draggableId, destStatus);
    }
  };

  const cardTone = (status?: string) => {
    switch (status) {
      case 'New':
        return 'from-blue-50/80 to-white';
      case 'Follow-Up':
        return 'from-amber-50/80 to-white';
      case 'Quotation Sent':
        return 'from-purple-50/80 to-white';
      case 'In Progress':
        return 'from-orange-50/80 to-white';
      case 'Closed':
        return 'from-green-50/80 to-white';
      case 'Lost':
        return 'from-rose-50/80 to-white';
      default:
        return 'from-slate-50/80 to-white';
    }
  };

  const statusBadge = (status?: string) => {
    switch (status) {
      case 'New':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Follow-Up':
      case 'Contacted':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Quotation Sent':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'In Progress':
        return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'Closed':
        return 'bg-green-50 text-green-700 border-green-100';
      case 'Lost':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 overflow-x-auto pb-6 h-full px-2 lg:px-0">
        {COLUMNS.map((col) => {
          const columnEnquiries = sortedBy(col.id, grouped[col.id]);
          const dotColor = col.color.includes('purple')
            ? 'bg-purple-500'
            : col.color.includes('yellow')
            ? 'bg-amber-500'
            : col.color.includes('blue')
            ? 'bg-blue-500'
            : col.color.includes('orange')
            ? 'bg-orange-500'
            : col.color.includes('green')
            ? 'bg-green-500'
            : 'bg-rose-500';

          return (
            <Droppable droppableId={col.id} key={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`w-full lg:min-w-[280px] lg:max-w-[320px] flex flex-col h-auto lg:h-full rounded-xl border border-gray-200 bg-gradient-to-b from-white to-slate-50 shadow-sm ${
                    snapshot.isDraggingOver ? 'ring-2 ring-orange-200 ring-offset-2' : ''
                  }`}
                >
                  {/* Column Header */}
                  <div className="p-4 flex items-center justify-between border-b border-gray-200 bg-white rounded-t-xl sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`}></span>
                      <h3 className="font-bold text-sm text-gray-900">{col.label}</h3>
                      <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs font-medium">
                        {columnEnquiries.length}
                      </span>
                    </div>
                    <ActionMenu
                      actions={[
                        { label: 'Sort by ID', onSelect: () => setColumnSort((prev) => ({ ...prev, [col.id]: 'id' })) },
                        { label: 'Sort by Client', onSelect: () => setColumnSort((prev) => ({ ...prev, [col.id]: 'client' })) },
                      ]}
                    />
                  </div>

                  {/* Cards Area */}
                  <div className="p-2 sm:p-3 space-y-2 sm:space-y-3 overflow-y-auto flex-1 max-h-[70vh] lg:max-h-none">
                    {columnEnquiries.length === 0 ? (
                      <div className="text-center py-10 text-gray-400">
                        <Icons.Archive size={24} className="mx-auto mb-2 opacity-20" />
                        <p className="text-xs">No enquiries</p>
                      </div>
                    ) : (
                      columnEnquiries.map((enquiry, idx) => {
                        const initials = enquiry.clientName ? enquiry.clientName.split(' ').map((n) => n[0]).join('') : '?';
                        const assignedCount = enquiry.assignedUsers?.length || 0;

                        return (
                          <Draggable draggableId={enquiry.id} index={idx} key={enquiry.id}>
                            {(dragProvided, dragSnapshot) => (
                              <div
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                className={`bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all cursor-grab active:cursor-grabbing group bg-gradient-to-br ${cardTone(
                                  enquiry.status
                                )} ${dragSnapshot.isDragging ? 'ring-2 ring-orange-200 scale-[1.01]' : ''}`}
                              >
                                {/* Card Top */}
                                <div className="flex justify-between items-start mb-3">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${statusBadge(
                                      enquiry.status
                                    )}`}
                                  >
                                    {enquiry.status}
                                  </span>
                                  <ActionMenu
                                    actions={[
                                      { label: 'View enquiry', onSelect: () => onEnquiryClick(enquiry), tone: 'primary' },
                                      { label: 'Delete enquiry', onSelect: () => onAction('delete', enquiry), tone: 'danger' },
                                    ]}
                                  />
                                </div>

                                {/* Client */}
                                <div className="mb-3 space-y-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs shadow-inner">
                                      {initials}
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-sm text-gray-900">{enquiry.clientName}</h4>
                                      <p className="text-xs text-gray-500">{enquiry.email || ''}</p>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-500 flex items-center gap-1">
                                    <Icons.Map size={12} /> {enquiry.destination}
                                  </div>
                                </div>

                                {/* Meta */}
                                <div className="grid grid-cols-2 gap-2 mb-3">
                                  <div className="flex items-center gap-1 text-xs text-gray-600 bg-white/70 border border-gray-100 p-1 sm:p-1.5 rounded">
                                    <Icons.Calendar size={10} className="text-orange-500 flex-shrink-0" />
                                    <span className="truncate text-[11px] sm:text-xs">{enquiry.travelDate}</span>
                                  </div>
                                  <div className="flex items-center gap-1 text-xs text-gray-600 bg-white/70 border border-gray-100 p-1 sm:p-1.5 rounded">
                                    <Icons.Wallet size={10} className="text-orange-500 flex-shrink-0" />
                                    <span className="truncate text-[11px] sm:text-xs">{enquiry.budget}</span>
                                  </div>
                                </div>

                                <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                                  {enquiry.notes || 'Interested in luxury accommodations and curated experiences.'}
                                </p>

                                {/* Footer */}
                                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[9px] sm:text-[10px] font-bold text-gray-600 shadow-inner flex-shrink-0">
                                      {assignedCount ? String(assignedCount) : '0'}
                                    </div>
                                    <span className="text-[10px] sm:text-[11px] text-gray-600 truncate">
                                      {assignedCount ? `${assignedCount} assigned` : 'Unassigned'}
                                    </span>
                                  </div>
                                  <div className="flex gap-1 sm:gap-1.5 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onAction('whatsapp', enquiry);
                                      }}
                                      className="p-1 sm:p-1.5 rounded hover:bg-green-50 text-gray-400 hover:text-green-600"
                                      title="WhatsApp"
                                      aria-label="WhatsApp"
                                    >
                                      <Icons.WhatsApp size={12} className="sm:size-[14px]" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onAction('email', enquiry);
                                      }}
                                      className="p-1 sm:p-1.5 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600"
                                      title="Email"
                                      aria-label="Email"
                                    >
                                      <Icons.Email size={12} className="sm:size-[14px]" />
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onAction('followup', enquiry);
                                      }}
                                      className="p-1 sm:p-1.5 rounded hover:bg-orange-50 text-gray-400 hover:text-primary-600"
                                      title="Add follow-up"
                                      aria-label="Add follow-up"
                                    >
                                      <Icons.Clock size={12} className="sm:size-[14px]" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })
                    )}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          );
        })}
      </div>
    </DragDropContext>
  );
};
