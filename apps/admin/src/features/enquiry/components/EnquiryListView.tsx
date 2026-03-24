import React from 'react';
import { Icons } from '../../Icons';
import { Enquiry } from '../types';
import { ActionMenu } from '@travnet/ui';
import { EnquiryListViewProps } from "../types"
import { VirtualList } from '../../settings/components/VirtualList';

const formatDate = (value?: string) => {
  if (!value) return 'TBD';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const formatTime = (value?: string) => {
  if (!value) return '';
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) {
    let hh = d.getHours();
    const mm = String(d.getMinutes()).padStart(2, '0');
    const suffix = hh >= 12 ? 'PM' : 'AM';
    hh = ((hh + 11) % 12) + 1;
    return `${hh}:${mm} ${suffix}`;
  }
  return value;
};



export const EnquiryListView: React.FC<EnquiryListViewProps> = ({
  enquiries,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEnquiryClick,
  onAction
}) => {
  const shouldVirtualize = enquiries.length > 80;
  const rowHeight = 86;

  type VirtualRowData = {
    enquiries: Enquiry[];
    selectedIds: string[];
    onToggleSelect: (id: string) => void;
    onEnquiryClick: (enquiry: Enquiry) => void;
    onAction: (action: string, enquiry: Enquiry) => void;
  };

  const renderVirtualRow = (enquiry: Enquiry, index: number, data: VirtualRowData) => {
    const rowSelected = data.selectedIds.includes(enquiry.id);
    return (
      <div
        className={`h-full grid grid-cols-[52px_52px_130px_220px_160px_170px_100px_180px_140px_130px_170px_120px_170px_160px] gap-x-3 items-center px-2 [&>div]:pr-3 border-b border-gray-100 ${
          rowSelected ? 'bg-orange-50/50' : ''
        }`}
      >
        <div className="px-2">
          <input
            type="checkbox"
            className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            checked={rowSelected}
            onChange={() => data.onToggleSelect(enquiry.id)}
          />
        </div>
        <div className="px-2 text-sm text-gray-600">{index + 1}</div>
        <div className="px-2">
          <button onClick={() => data.onEnquiryClick(enquiry)} className="text-sm font-semibold text-primary-600 hover:underline">
            {(enquiry.enquiryNumber && !enquiry.enquiryNumber.match(/^c[a-z0-9]{24}$/)) ? enquiry.enquiryNumber : `ENQ-${String(Math.abs(enquiry.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 9000 + 1001).padStart(4, '0')}`}
          </button>
        </div>
        <div className="px-2 whitespace-nowrap">
          <div className="flex flex-col">
            <span className="text-base font-semibold text-gray-900 truncate">{enquiry.clientName}</span>
            <div className="flex items-center gap-1 mt-0.5 text-[11px] text-gray-500">
              <Icons.Phone size={11} />
              <span className="truncate">{enquiry.phone}</span>
            </div>
          </div>
        </div>
        <div className="px-2 whitespace-nowrap text-base text-gray-800 truncate" title={enquiry.destination}>
          {enquiry.destination}
        </div>
        <div className="px-2 whitespace-nowrap text-sm text-gray-800">
          <div className="flex flex-col leading-tight">
            <span className="font-semibold">{formatDate((enquiry.travelDate || '').split('•')[0].trim())}</span>
            {enquiry.travelDate?.includes('•') && (
              <span className="text-[11px] text-gray-500">{(enquiry.travelDate || '').split('•')[1].trim()}</span>
            )}
          </div>
        </div>
        <div className="px-2 text-sm text-gray-700 whitespace-nowrap">
          {enquiry?.pax?.adults ?? 0}A {enquiry?.pax?.children ? `+${enquiry.pax.children}C` : ''}
        </div>
        <div className="px-2">
          <div className="flex flex-wrap gap-1 max-w-[170px]">
            {(enquiry.requirements || []).slice(0, 2).map(req => (
              <span key={req} className={`px-1.5 py-0.5 text-[10px] font-medium rounded border ${req === 'Flight' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                req === 'Hotel' ? 'bg-green-50 text-green-600 border-green-100' :
                  'bg-gray-50 text-gray-600 border-gray-200'
                }`}>
                {req}
              </span>
            ))}
          </div>
        </div>
        <div className="px-2 whitespace-nowrap">
          <span className="text-xs text-gray-700 font-medium">
            {enquiry.assignedUsers?.length ? `${enquiry.assignedUsers.length} assigned` : 'Unassigned'}
          </span>
        </div>
        <div className="px-2 whitespace-nowrap">
          <button
            onClick={() => data.onAction('status', enquiry)}
            className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-gray-50 text-gray-600 border-gray-200"
          >
            {enquiry.status}
          </button>
        </div>
        <div className="px-2 whitespace-nowrap text-xs text-gray-700">
          {formatDate((enquiry.followUpDate || '').split(',')[0] || '')}
        </div>
        <div className="px-2 whitespace-nowrap text-sm text-gray-700">
          {enquiry.source}
        </div>
        <div className="px-2 whitespace-nowrap text-xs text-gray-600">
          {formatDate(enquiry.createdAt || enquiry.createdDate)}
        </div>
        <div className="px-2 whitespace-nowrap sticky right-0 bg-white z-10">
          <div className="flex items-center gap-1.5">
            <button onClick={() => data.onAction('whatsapp', enquiry)} className="p-1.5 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50">
              <Icons.WhatsAppNew size={14} />
            </button>
            <button onClick={() => data.onAction('email', enquiry)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50">
              <Icons.EmailNew size={14} />
            </button>
            <button onClick={() => data.onAction('followup', enquiry)} className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-orange-50">
              <Icons.FollowUp size={14} />
            </button>
            <div className="relative">
              <ActionMenu
                actions={[
                  { label: 'View', onSelect: () => data.onEnquiryClick(enquiry), tone: 'primary' },
                  { label: 'Duplicate', onSelect: () => undefined, tone: 'default' },
                  { label: 'Delete', onSelect: () => data.onAction('delete', enquiry), tone: 'danger' },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (shouldVirtualize) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[1900px]">
            <div className="grid grid-cols-[52px_52px_130px_220px_160px_170px_100px_180px_140px_130px_170px_120px_170px_160px] gap-x-3 bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap px-2 py-3 [&>div]:pr-3">
              <div>
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                  checked={selectedIds.length === enquiries.length && enquiries.length > 0}
                  onChange={onToggleSelectAll}
                />
              </div>
              <div>#</div>
              <div>ID</div>
              <div>Client</div>
              <div>Destination</div>
              <div>Travel Date</div>
              <div>Pax</div>
              <div>Requirement</div>
              <div>Assigned</div>
              <div>Status</div>
              <div>Follow Up</div>
              <div>Source</div>
              <div>Created</div>
              <div>Actions</div>
            </div>
            <VirtualList
              className="overflow-y-auto overflow-x-hidden"
              height={Math.min(650, Math.max(220, enquiries.length * rowHeight))}
              items={enquiries}
              rowHeight={rowHeight}
              renderRow={(enquiry, index) =>
                renderVirtualRow(enquiry, index, {
                  enquiries,
                  selectedIds,
                  onToggleSelect,
                  onEnquiryClick,
                  onAction,
                })
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3">
          <thead className="sticky top-0 z-10">
            <tr className="bg-gray-50 border-b border-gray-200 text-sm font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
              <th className="px-4 py-3 w-10">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                  checked={selectedIds.length === enquiries.length && enquiries.length > 0}
                  onChange={onToggleSelectAll}
                />
              </th>
              <th className="px-4 py-3 w-12">#</th>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Travel Date</th>
              <th className="px-4 py-3">Pax</th>
              <th className="px-4 py-3">Requirement</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Follow Up</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 sticky right-0 bg-gray-50 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {enquiries.map((enquiry, index) => (
              <tr
                key={enquiry.id}
                className={`transition-colors group ${selectedIds.includes(enquiry.id) ? 'bg-orange-50/50' : ''}`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                    checked={selectedIds.includes(enquiry.id)}
                    onChange={() => onToggleSelect(enquiry.id)}
                  />
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{index + 1}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <button onClick={() => onEnquiryClick(enquiry)} className="text-sm font-semibold text-primary-600 hover:underline">
                    {enquiry.id}
                  </button>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="text-base font-semibold text-gray-900">{enquiry.clientName}</span>
                    <div className="flex items-center gap-1 mt-0.5 text-[11px] text-gray-500">
                      <Icons.Phone size={11} />
                      <span>{enquiry.phone}</span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-base text-gray-800">
                  <div className="flex items-center gap-1.5">
                    <Icons.Map size={15} className="text-gray-400 shrink-0" />
                    <span className="truncate max-w-[140px]" title={enquiry.destination}>{enquiry.destination}</span>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 align-top">
                  <div className="flex items-start gap-2">
                    <Icons.Calendar size={15} className="text-gray-400 shrink-0 mt-0.5" />
                    <div className="flex flex-col leading-tight">
                      <span className="font-semibold">
                        {formatDate((enquiry.travelDate || '').split('•')[0].trim())}
                      </span>
                      {enquiry.travelDate?.includes('•') && (
                        <span className="text-[11px] text-gray-500">
                          {(enquiry.travelDate || '').split('•')[1].trim()}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                  {enquiry?.pax?.adults ?? 0}A {enquiry?.pax?.children ? `+${enquiry.pax.children}C` : ''}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1 max-w-[140px]">
                    {(enquiry.requirements || []).slice(0, 2).map(req => (
                      <span key={req} className={`px-1.5 py-0.5 text-[10px] font-medium rounded border ${req === 'Flight' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        req === 'Hotel' ? 'bg-green-50 text-green-600 border-green-100' :
                          'bg-gray-50 text-gray-600 border-gray-200'
                        }`}>
                        {req}
                      </span>
                    ))}
                    {enquiry.requirements && enquiry.requirements.length > 2 && <span className="text-[10px] text-gray-400">+{enquiry.requirements.length - 2}</span>}
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {enquiry.assignedUsers?.length ? (
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1">
                        {enquiry.assignedUsers.slice(0, 3).map((assignee) => (
                          <div
                            key={assignee.userId}
                            className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600"
                            title={assignee.userId}
                          >
                            {assignee.userId.charAt(0).toUpperCase()}
                          </div>
                        ))}
                      </div>
                      <span className="text-xs text-gray-700 font-medium">
                        {enquiry.assignedUsers.length} assigned
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-500">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <button
                    onClick={() => onAction('status', enquiry)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${enquiry.status === 'New' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                      enquiry.status === 'Follow-Up' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                        enquiry.status === 'Quotation Sent' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                          enquiry.status === 'In Progress' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                            enquiry.status === 'Closed' ? 'bg-green-50 text-green-700 border-green-100' :
                              'bg-gray-50 text-gray-600 border-gray-200'
                      }`}
                  >
                    {enquiry.status} <Icons.ChevronDown size={8} className="inline ml-0.5" />
                  </button>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className={`text-sm font-medium flex items-center gap-1 ${enquiry.status === 'Follow-Up' ? 'text-red-600' : 'text-gray-800'}`}>
                      <Icons.Clock size={11} /> {formatDate((enquiry.followUpDate || '').split(',')[0] || '')}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {(() => {
                        const parts = (enquiry.followUpDate || '').split(',');
                        const time = parts[1]?.trim();
                        if (!time) return '-';
                        const [h, m] = time.split(':').map(Number);
                        if (Number.isNaN(h) || Number.isNaN(m)) return time;
                        const suffix = h >= 12 ? 'PM' : 'AM';
                        const hh = ((h + 11) % 12) + 1;
                        return `${hh}:${String(m).padStart(2, '0')} ${suffix}`;
                      })()}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="text-sm text-gray-700 flex items-center gap-1">
                    {enquiry.source === 'WhatsApp' ? <Icons.WhatsApp size={11} className="text-green-600" /> :
                      enquiry.source === 'Website' ? <Icons.Globe size={11} className="text-blue-600" /> :
                        <Icons.Users size={11} />}
                    {enquiry.source}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800">
                      {formatDate(enquiry.createdAt || enquiry.createdDate)}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {formatTime(enquiry.createdAt || enquiry.createdDate)}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap sticky right-0 bg-white shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)] z-20 focus-within:z-50">
                  <div className="flex items-center gap-1.5">
                    {/* Quick Action Buttons */}
                    <button
                      onClick={() => onAction('whatsapp', enquiry)}
                      className="p-1.5 text-gray-400 hover:text-green-600 rounded-lg hover:bg-green-50"
                      title="WhatsApp"
                    >
                      <Icons.WhatsAppNew size={14} />
                    </button>

                    <button
                      onClick={() => onAction('email', enquiry)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                      title="Email"
                    >
                      <Icons.EmailNew size={14} />
                    </button>

                    <button
                      onClick={() => onAction('followup', enquiry)}
                      className="p-1.5 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-orange-50"
                      title="Add follow-up"
                    >
                      <Icons.FollowUp size={14} />
                    </button>


                    {/* Dropdown Menu - Wrapped in a relative div for positioning anchor */}
                    <div className="relative">
                      <ActionMenu
                        actions={[
                          {
                            label: 'View',
                            onSelect: () => onEnquiryClick(enquiry), // Updated to use the correct enquiry object
                            tone: 'default',
                          },
                          {
                            label: 'Duplicate',
                            onSelect: () => {
                              /* Add your duplication logic here */
                            },
                            tone: 'default',
                          },
                          {
                            label: 'Delete',
                            onSelect: () => {
                              /* Add your delete logic here */
                            },
                            tone: 'danger',
                          },
                        ]}
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
