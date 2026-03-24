import React, { useEffect, useMemo, useState } from 'react';
import { listItineraryMasterItems, createItineraryMasterItem, uploadItineraryMasterItemMedia } from '../../itineraries/itineraries.api';
import {
  Settings2,
  ListChecks,
  Flag,
  Plane,
  Building2,
  Bed,
  Utensils,
  Hotel,
  Globe2,
  Banknote,
  Percent,
  Wallet,
  Car,
  Users,
  MapPin,
  ClipboardList,
  FileCheck,
  Ticket,
  Briefcase,
  ArrowUpDown,
  FileText,
  Inbox,
  PhoneCall,
  MessageCircle,
  CalendarClock,
  ShieldCheck,
  Luggage,
  CreditCard,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronDown
} from 'lucide-react';
interface MasterColumn {
  header: string;
  accessor: string;
  render?: (row: any) => React.ReactNode;
  width?: string;
}

interface MasterTableProps {
  title: string;
  description?: string;
  columns: MasterColumn[];
  data: any[];
  onAdd?: (value: any) => void;
  onEdit?: (row: any, value: any) => void;
  onDelete?: (row: any) => void;
}

const emptyInitial = (columns: MasterColumn[]) =>
  columns.reduce((acc, c) => ({ ...acc, [c.accessor]: '' }), {});

const MasterTable: React.FC<MasterTableProps> = ({ title, description, columns, data, onAdd, onEdit, onDelete }) => {
  const [query, setQuery] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editRow, setEditRow] = useState<any | null>(null);
  const [formState, setFormState] = useState<any>(emptyInitial(columns));

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return data;
    return data.filter((row) =>
      Object.values(row || {}).some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [data, query]);

  const openModal = (row?: any) => {
    if (row) {
      setEditRow(row);
      setFormState({ ...emptyInitial(columns), ...row });
    } else {
      setEditRow(null);
      setFormState(emptyInitial(columns));
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditRow(null);
    setFormState(emptyInitial(columns));
  };

  const handleSubmit = () => {
    if (editRow && onEdit) {
      onEdit(editRow, formState);
    } else if (!editRow && onAdd) {
      onAdd(formState);
    }
    closeModal();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
        <div className="flex flex-col">
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="text-xs text-gray-500">{description}</p>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
            />
          </div>
          {onAdd && (
            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
            >
              <Plus size={16} /> Add New
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.header}
                  className="px-4 py-3 text-left font-semibold"
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-gray-50">
                {columns.map((col) => (
                  <td key={col.header} className="px-4 py-3 text-gray-800">
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td className="px-4 py-3 text-right text-gray-500 flex items-center justify-end gap-2">
                    {onEdit && (
                      <button
                        className="p-1.5 rounded-md hover:bg-gray-100"
                        onClick={() => openModal(row)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="p-1.5 rounded-md hover:bg-red-50 text-red-600"
                        onClick={() => onDelete(row)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={columns.length + 1}>
                  No records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] z-50 flex items-center justify-center px-4">
          <div className="w-full max-w-lg bg-white border border-gray-200 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {editRow ? 'Edit' : 'Add'} {title.slice(0, -1)}
                </p>
                <h3 className="text-lg font-bold text-gray-900">{editRow ? 'Update Entry' : 'Create Entry'}</h3>
              </div>
              <button onClick={closeModal} className="p-2 rounded-full hover:bg-gray-100">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {columns.map((col) => (
                <div key={col.accessor} className="space-y-1">
                  <label className="text-xs font-semibold text-gray-600">{col.header}</label>
                  <input
                    value={formState[col.accessor] ?? ''}
                    onChange={(e) => setFormState({ ...formState, [col.accessor]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={closeModal} className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleSubmit} className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600">
                {editRow ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

type MasterRecord = { title: string; description?: string; columns: MasterColumn[]; rows: any[]; };
const SIDEBAR_GROUPS = [
  {
    label: 'CRM Masters',
    items: [
      { key: 'enquiryStatuses', label: 'Enquiry Statuses', icon: ListChecks },
      { key: 'leadSources', label: 'Lead Sources', icon: Globe2 },
      { key: 'priorities', label: 'Priorities', icon: Flag },
      { key: 'enquirySubStatuses', label: 'Enquiry Sub-Statuses', icon: ClipboardList },
      { key: 'lossReasons', label: 'Loss Reasons', icon: FileCheck },
      { key: 'followUpOutcomes', label: 'Follow-up Outcomes', icon: PhoneCall },
      { key: 'contactPreferences', label: 'Contact Preferences', icon: MessageCircle },
      { key: 'clientTags', label: 'Client Tags', icon: Users },
      { key: 'industries', label: 'Industries', icon: Briefcase }
    ]
  },
  {
    label: 'Itinerary Masters',
    items: [
      { key: 'destinations', label: 'Destinations', icon: MapPin },
      { key: 'airlines', label: 'Airlines', icon: Plane },
      { key: 'hotels', label: 'Hotel Inventory', icon: Building2 },
      { key: 'roomTypes', label: 'Room Types', icon: Bed },
      { key: 'activities', label: 'Activities Catalog', icon: Utensils },
      { key: 'transferTypes', label: 'Transfer Types', icon: Car },
      { key: 'mealPlans', label: 'Meal Plans', icon: Utensils },
      { key: 'amenities', label: 'Amenity Tags', icon: Hotel },
      { key: 'supplierTiers', label: 'Supplier Tiers', icon: ArrowUpDown },
      { key: 'proposalTemplates', label: 'Proposal Templates', icon: FileText }
    ]
  },
  {
    label: 'Communication',
    items: [
      { key: 'commTemplates', label: 'Message Templates', icon: Inbox },
      { key: 'messageTags', label: 'Message Tags', icon: Flag },
      { key: 'meetingPurposes', label: 'Meeting Purposes', icon: CalendarClock }
    ]
  },
  {
    label: 'Documents',
    items: [
      { key: 'documentTypes', label: 'Document Types', icon: FileCheck },
      { key: 'validityRules', label: 'Validity Rules', icon: ShieldCheck }
    ]
  },
  {
    label: 'Finance',
    items: [
      { key: 'taxRates', label: 'Tax Rules', icon: Percent },
      { key: 'paymentModes', label: 'Payment Modes', icon: Wallet },
      { key: 'currencies', label: 'Currencies', icon: Banknote },
      { key: 'invoicePrefixes', label: 'Invoice Prefixes', icon: FileText },
      { key: 'chargeTypes', label: 'Charge Types', icon: CreditCard },
      { key: 'refundReasons', label: 'Refund Reasons', icon: FileCheck },
      { key: 'expenseCategories', label: 'Expense Categories', icon: ClipboardList },
      { key: 'regionalTaxTemplates', label: 'Tax Templates', icon: Percent }
    ]
  },
  {
    label: 'Operations',
    items: [
      { key: 'vendors', label: 'Vendor List', icon: Building2 },
      { key: 'vehicleTypes', label: 'Vehicle Types', icon: Car },
      { key: 'dmcTiers', label: 'DMC Tiers', icon: ArrowUpDown },
      { key: 'guideLanguages', label: 'Guide Languages', icon: Globe2 },
      { key: 'ticketClasses', label: 'Ticket Classes', icon: Ticket },
      { key: 'baggagePolicies', label: 'Baggage Policies', icon: Luggage },
      { key: 'serviceSlas', label: 'Service SLAs', icon: ShieldCheck }
    ]
  },
  {
    label: 'Bookings',
    items: [
      { key: 'bookingStatuses', label: 'Booking Statuses', icon: ListChecks },
      { key: 'cancellationReasons', label: 'Cancellation Reasons', icon: FileCheck },
      { key: 'paymentSchedules', label: 'Payment Schedules', icon: CalendarClock }
    ]
  },
  {
    label: 'Wallet / Accounts',
    items: [
      { key: 'ledgerHeads', label: 'Ledger Heads', icon: ClipboardList },
      { key: 'paymentGateways', label: 'Payment Gateways', icon: CreditCard }
    ]
  }
];

const masterData: Record<string, MasterRecord> = {
  enquiryStatuses: {
    title: 'Enquiry Statuses',
    description: 'Manage pipeline stages used across CRM',
    columns: [
      { header: 'Status', accessor: 'name' },
      { header: 'Description', accessor: 'description' },
      { header: 'Order', accessor: 'order', width: '80px' }
    ],
    rows: [
      { name: 'New', description: 'Fresh inbound lead', order: 1 },
      { name: 'In Progress', description: 'Actively working with lead', order: 2 },
      { name: 'Quotation Sent', description: 'Proposal shared with client', order: 3 },
      { name: 'Follow Up', description: 'Waiting for client response', order: 4 },
      { name: 'Won', description: 'Converted successfully', order: 5 },
      { name: 'Lost', description: 'Did not convert', order: 6 }
    ]
  },
  leadSources: {
    title: 'Lead Sources',
    description: 'Channels driving inbound enquiries',
    columns: [
      { header: 'Source', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Instagram', type: 'Social', notes: 'Organic & ads' },
      { name: 'Website', type: 'Owned', notes: 'Landing forms' },
      { name: 'Referral', type: 'Partner', notes: 'Affiliate partners' },
      { name: 'Walk-in', type: 'Offline', notes: 'Store footfall' },
      { name: 'Google Ads', type: 'Paid', notes: 'Search campaigns' }
    ]
  },
  priorities: {
    title: 'Priorities',
    description: 'Lead priority levels',
    columns: [
      { header: 'Priority', accessor: 'name' },
      { header: 'Color', accessor: 'color' },
      { header: 'Description', accessor: 'description' }
    ],
    rows: [
      { name: 'High', color: 'Red', description: 'Time-sensitive or high value' },
      { name: 'Medium', color: 'Orange', description: 'Standard follow-up' },
      { name: 'Low', color: 'Green', description: 'Cold or long-term leads' }
    ]
  },
  enquirySubStatuses: {
    title: 'Enquiry Sub-Statuses',
    description: 'Detailed milestones for each enquiry',
    columns: [
      { header: 'Name', accessor: 'name' },
      { header: 'Belongs To', accessor: 'parent' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Docs Pending', parent: 'In Progress', notes: 'Waiting for passports' },
      { name: 'Payment Follow-up', parent: 'Quotation Sent', notes: 'Payment reminder sent' },
      { name: 'Visa Submitted', parent: 'In Progress', notes: 'Awaiting approval' },
      { name: 'Final Itinerary Approved', parent: 'Follow Up', notes: 'Ready to ticket' },
      { name: 'Ticketing', parent: 'Won', notes: 'Issuing tickets' }
    ]
  },
  lossReasons: {
    title: 'Loss Reasons',
    description: 'Structured reasons for lost deals',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Category', accessor: 'category' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Price Too High', category: 'Pricing', notes: 'Budget mismatch' },
      { name: 'Travel Dates Not Flexible', category: 'Availability', notes: 'No inventory' },
      { name: 'Chose Competitor', category: 'Competition', notes: 'Selected other agency' },
      { name: 'Not Travelling Anymore', category: 'Cancelled', notes: 'Plan dropped' },
      { name: 'Delayed Decision', category: 'Timeline', notes: 'Follow later' }
    ]
  },
  followUpOutcomes: {
    title: 'Follow-up Outcomes',
    description: 'Call/meeting results presets',
    columns: [
      { header: 'Outcome', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Answered', type: 'Call', notes: 'Spoke with client' },
      { name: 'No Answer', type: 'Call', notes: 'Left voicemail' },
      { name: 'Reschedule', type: 'Meeting', notes: 'New time shared' },
      { name: 'Decision Pending', type: 'Meeting', notes: 'Waiting on approvals' },
      { name: 'Not Interested', type: 'Call', notes: 'Close lead' }
    ]
  },
  contactPreferences: {
    title: 'Contact Preferences',
    description: 'Client communication preferences',
    columns: [
      { header: 'Preference', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Email', notes: 'Best during working hours' },
      { name: 'Phone', notes: 'Afternoons only' },
      { name: 'WhatsApp', notes: 'Quick responses' },
      { name: 'Do Not Disturb', notes: 'Contact only via email' }
    ]
  },
  clientTags: {
    title: 'Client Tags / Segments',
    description: 'Segment clients for personalization',
    columns: [
      { header: 'Tag', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'VIP', notes: 'High value repeat' },
      { name: 'Honeymoon', notes: 'Romantic trips' },
      { name: 'Corporate', notes: 'Company accounts' },
      { name: 'Budget', notes: 'Price sensitive' },
      { name: 'Family', notes: 'Kids-friendly needs' }
    ]
  },
  industries: {
    title: 'Industries / Client Types',
    description: 'Useful for B2B and agents',
    columns: [
      { header: 'Industry', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Travel Agent', notes: 'Retail sub-agent' },
      { name: 'Corporate Travel', notes: 'Business accounts' },
      { name: 'Wedding Planner', notes: 'Group & events' },
      { name: 'MICE', notes: 'Meetings & Incentives' },
      { name: 'Education', notes: 'Student groups' }
    ]
  },
  destinations: {
    title: 'Destinations',
    description: 'Preferred locations for itineraries',
    columns: [
      { header: 'Destination', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Country', accessor: 'country' }
    ],
    rows: [
      { name: 'Bali', region: 'Asia', country: 'Indonesia' },
      { name: 'Paris', region: 'Europe', country: 'France' },
      { name: 'Dubai', region: 'Middle East', country: 'UAE' },
      { name: 'Phuket', region: 'Asia', country: 'Thailand' },
      { name: 'Swiss Alps', region: 'Europe', country: 'Switzerland' }
    ]
  },
  airlines: {
    title: 'Airline Master',
    description: 'Manage airline details, baggage defaults, and operational mappings',
    columns: [
      { header: 'Airline Name', accessor: 'name' },
      { header: 'IATA Code', accessor: 'iata', width: '90px' },
      { header: 'Country', accessor: 'country' },
      { header: 'Airline Type', accessor: 'type', width: '140px' },
      { header: 'Flight Prefix', accessor: 'flightPrefix', width: '120px' },
      { header: 'Sample Flight No.', accessor: 'sampleFlightNumber', width: '150px' },
      { header: 'Check-in Opens', accessor: 'checkinOpens', width: '140px' },
      { header: 'Check-in Closes', accessor: 'checkinCloses', width: '140px' },
      { header: 'Boarding Starts', accessor: 'boardingStarts', width: '140px' },
      { header: 'Gate Closes', accessor: 'gateCloses', width: '130px' },
      { header: 'Default Terminal', accessor: 'defaultTerminal', width: '140px' },
      { header: 'Cabin Baggage', accessor: 'cabinBaggage', width: '140px' },
      { header: 'Check-in Baggage', accessor: 'checkinBaggage', width: '160px' },
      { header: 'Meal Included', accessor: 'mealIncluded', width: '130px' },
      { header: 'Excess Baggage Policy', accessor: 'excessPolicy', width: '200px' },
      { header: 'Booking Platform', accessor: 'bookingPlatform', width: '150px' },
      { header: 'Preferred Supplier', accessor: 'preferredSupplier', width: '160px' },
      { header: 'Reliability Rating', accessor: 'reliability', width: '140px' },
      { header: 'Cancellation Notes', accessor: 'cancellationNotes', width: '200px' }
    ],
    rows: [
      {
        name: 'Singapore Airlines',
        iata: 'SQ',
        country: 'Singapore',
        type: 'Full Service',
        flightPrefix: 'SQ',
        sampleFlightNumber: 'SQ 321',
        checkinOpens: '3 hrs before',
        checkinCloses: '60 mins before',
        boardingStarts: '45 mins before',
        gateCloses: '15 mins before',
        defaultTerminal: 'T3',
        cabinBaggage: '7 kg',
        checkinBaggage: '30 kg',
        mealIncluded: 'Yes',
        excessPolicy: 'Chargeable per kg',
        bookingPlatform: 'GDS',
        preferredSupplier: 'Global Air',
        reliability: 'A+',
        cancellationNotes: 'Flexible within 24 hrs'
      },
      {
        name: 'Emirates',
        iata: 'EK',
        country: 'UAE',
        type: 'Full Service',
        flightPrefix: 'EK',
        sampleFlightNumber: 'EK 502',
        checkinOpens: '3 hrs before',
        checkinCloses: '60 mins before',
        boardingStarts: '45 mins before',
        gateCloses: '20 mins before',
        defaultTerminal: 'T3',
        cabinBaggage: '7 kg',
        checkinBaggage: '30 kg',
        mealIncluded: 'Yes',
        excessPolicy: 'Pre-purchase recommended',
        bookingPlatform: 'GDS',
        preferredSupplier: 'Sky Consolidators',
        reliability: 'A',
        cancellationNotes: 'Penalty applies after ticketing'
      },
      {
        name: 'Qatar Airways',
        iata: 'QR',
        country: 'Qatar',
        type: 'Full Service',
        flightPrefix: 'QR',
        sampleFlightNumber: 'QR 740',
        checkinOpens: '3 hrs before',
        checkinCloses: '60 mins before',
        boardingStarts: '45 mins before',
        gateCloses: '20 mins before',
        defaultTerminal: 'T1',
        cabinBaggage: '7 kg',
        checkinBaggage: '30 kg',
        mealIncluded: 'Yes',
        excessPolicy: 'Zone-based charges',
        bookingPlatform: 'GDS',
        preferredSupplier: 'Prime Tickets',
        reliability: 'A',
        cancellationNotes: 'Waiver for schedule changes'
      },
      {
        name: 'Vistara',
        iata: 'UK',
        country: 'India',
        type: 'Full Service',
        flightPrefix: 'UK',
        sampleFlightNumber: 'UK 930',
        checkinOpens: '2 hrs before',
        checkinCloses: '45 mins before',
        boardingStarts: '35 mins before',
        gateCloses: '15 mins before',
        defaultTerminal: 'T2',
        cabinBaggage: '7 kg',
        checkinBaggage: '20 kg',
        mealIncluded: 'Yes',
        excessPolicy: 'Per piece pricing',
        bookingPlatform: 'Website',
        preferredSupplier: 'Domestic Desk',
        reliability: 'B+',
        cancellationNotes: 'Standard fees apply'
      },
      {
        name: 'IndiGo',
        iata: '6E',
        country: 'India',
        type: 'Low Cost',
        flightPrefix: '6E',
        sampleFlightNumber: '6E 214',
        checkinOpens: '2 hrs before',
        checkinCloses: '45 mins before',
        boardingStarts: '30 mins before',
        gateCloses: '15 mins before',
        defaultTerminal: 'T1',
        cabinBaggage: '7 kg',
        checkinBaggage: '15 kg',
        mealIncluded: 'No',
        excessPolicy: 'Add-on baggage slabs',
        bookingPlatform: 'Aggregator',
        preferredSupplier: 'LCC Hub',
        reliability: 'B',
        cancellationNotes: 'Strict LCC rules'
      }
    ]
  },
  hotels: {
    title: 'Hotel Inventory',
    description: 'Manage contracted hotels',
    columns: [
      { header: 'Hotel Name', accessor: 'name' },
      { header: 'Brand / Chain', accessor: 'brand', width: '140px' },
      { header: 'Star Rating', accessor: 'starRating', width: '110px' },
      { header: 'Destination / City', accessor: 'city', width: '140px' },
      { header: 'Full Address', accessor: 'address', width: '220px' },
      { header: 'Google Map Link', accessor: 'mapLink', width: '200px' },
      { header: 'Contact Email', accessor: 'email', width: '180px' },
      { header: 'Contact Phone', accessor: 'phone', width: '140px' },
      { header: 'Website URL', accessor: 'website', width: '180px' },
      { header: 'Room Types', accessor: 'roomTypes', width: '200px' },
      { header: 'Adult Cost/Night', accessor: 'adultCost', width: '140px' },
      { header: 'Child With Bed', accessor: 'childWithBed', width: '140px' },
      { header: 'Child Without Bed', accessor: 'childWithoutBed', width: '160px' },
      { header: 'Extra Adult', accessor: 'extraAdult', width: '120px' },
      { header: 'Meal Plan Prices', accessor: 'mealPlanPrices', width: '200px' },
      { header: 'Tax Included', accessor: 'taxIncluded', width: '110px' },
      { header: 'Tax %', accessor: 'taxPercent', width: '90px' },
      { header: 'Peak Season Rate', accessor: 'peakSeasonRate', width: '140px' },
      { header: 'Off-Season Rate', accessor: 'offSeasonRate', width: '140px' },
      { header: 'Validity Range', accessor: 'validityRange', width: '150px' },
      { header: 'Check-in', accessor: 'checkIn', width: '110px' },
      { header: 'Check-out', accessor: 'checkOut', width: '110px' },
      { header: 'Cancellation Policy', accessor: 'cancellationPolicy', width: '200px' },
      { header: 'Child Policy', accessor: 'childPolicy', width: '160px' },
      { header: 'Refund Policy', accessor: 'refundPolicy', width: '160px' },
      { header: 'Amenities', accessor: 'amenities', width: '200px' },
      { header: 'Hotel Images', accessor: 'hotelImages', width: '160px' },
      { header: 'Room Images', accessor: 'roomImages', width: '160px' },
      { header: 'Internal Notes', accessor: 'notes', width: '200px' }
    ],
    rows: [
      {
        name: 'The Oberoi Udaivilas',
        brand: 'Oberoi',
        starRating: '5-Star',
        city: 'Udaipur',
        address: 'Haridasji Ki Magri, Udaipur, Rajasthan',
        mapLink: 'https://maps.app.goo.gl/udaivilas',
        email: 'reservations@oberoi.com',
        phone: '+91 294 268 2222',
        website: 'https://oberoihotels.com',
        roomTypes: 'Premier Room, Luxury Suite',
        adultCost: '450',
        childWithBed: '200',
        childWithoutBed: '120',
        extraAdult: '180',
        mealPlanPrices: 'RO:0 | BB:40 | HB:75 | FB:110 | AI:150',
        taxIncluded: 'Yes',
        taxPercent: '12',
        peakSeasonRate: '520',
        offSeasonRate: '390',
        validityRange: '2024-10-01 to 2025-03-31',
        checkIn: '14:00',
        checkOut: '12:00',
        cancellationPolicy: '48 hrs before arrival',
        childPolicy: 'Child up to 6 yrs free',
        refundPolicy: 'Partial refund before 48 hrs',
        amenities: 'Pool, Spa, Wi-Fi, Gym',
        hotelImages: '3 images',
        roomImages: '6 images',
        notes: 'Preferred for VIP itineraries',
        rooms: [
          { typeName: 'Premier Room', maxAdults: '2', maxChildren: '1', bedType: 'King', roomSize: '45 sqm' },
          { typeName: 'Luxury Suite', maxAdults: '2', maxChildren: '2', bedType: 'King', roomSize: '80 sqm' }
        ],
        pricing: {
          adultCost: '450',
          childWithBed: '200',
          childWithoutBed: '120',
          extraAdult: '180',
          mealPlan: { ro: '0', bb: '40', hb: '75', fb: '110', ai: '150' },
          taxIncluded: 'Yes',
          taxPercent: '12',
          peakSeasonRate: '520',
          offSeasonRate: '390',
          validFrom: '2024-10-01',
          validTo: '2025-03-31'
        },
        policies: {
          checkIn: '14:00',
          checkOut: '12:00',
          cancellation: '48 hrs before arrival',
          child: 'Child up to 6 yrs free',
          refund: 'Partial refund before 48 hrs'
        },
        amenitiesList: ['Pool', 'Spa', 'Wi-Fi', 'Gym'],
        hotelImagesList: ['oberoi-1.jpg', 'oberoi-2.jpg', 'oberoi-3.jpg'],
        roomImagesList: ['premier-1.jpg', 'premier-2.jpg', 'suite-1.jpg', 'suite-2.jpg', 'suite-3.jpg', 'suite-4.jpg']
      },
      {
        name: 'Marina Bay Sands',
        brand: 'MBS',
        starRating: '5-Star',
        city: 'Singapore',
        address: '10 Bayfront Ave, Singapore',
        mapLink: 'https://maps.app.goo.gl/mbs',
        email: 'reservations@marinabaysands.com',
        phone: '+65 6688 8888',
        website: 'https://marinabaysands.com',
        roomTypes: 'Deluxe Room, Club Room',
        adultCost: '380',
        childWithBed: '180',
        childWithoutBed: '90',
        extraAdult: '150',
        mealPlanPrices: 'RO:0 | BB:35 | HB:70 | FB:100 | AI:140',
        taxIncluded: 'No',
        taxPercent: '18',
        peakSeasonRate: '450',
        offSeasonRate: '320',
        validityRange: '2024-11-01 to 2025-04-30',
        checkIn: '15:00',
        checkOut: '11:00',
        cancellationPolicy: '72 hrs before arrival',
        childPolicy: 'Child up to 5 yrs free',
        refundPolicy: 'No refund within 72 hrs',
        amenities: 'Infinity Pool, Casino, Wi-Fi',
        hotelImages: '4 images',
        roomImages: '8 images',
        notes: 'High demand in peak season',
        rooms: [
          { typeName: 'Deluxe Room', maxAdults: '2', maxChildren: '1', bedType: 'King', roomSize: '40 sqm' },
          { typeName: 'Club Room', maxAdults: '2', maxChildren: '1', bedType: 'King', roomSize: '50 sqm' }
        ],
        pricing: {
          adultCost: '380',
          childWithBed: '180',
          childWithoutBed: '90',
          extraAdult: '150',
          mealPlan: { ro: '0', bb: '35', hb: '70', fb: '100', ai: '140' },
          taxIncluded: 'No',
          taxPercent: '18',
          peakSeasonRate: '450',
          offSeasonRate: '320',
          validFrom: '2024-11-01',
          validTo: '2025-04-30'
        },
        policies: {
          checkIn: '15:00',
          checkOut: '11:00',
          cancellation: '72 hrs before arrival',
          child: 'Child up to 5 yrs free',
          refund: 'No refund within 72 hrs'
        },
        amenitiesList: ['Infinity Pool', 'Casino', 'Wi-Fi'],
        hotelImagesList: ['mbs-1.jpg', 'mbs-2.jpg', 'mbs-3.jpg', 'mbs-4.jpg'],
        roomImagesList: ['deluxe-1.jpg', 'deluxe-2.jpg', 'club-1.jpg', 'club-2.jpg', 'club-3.jpg', 'club-4.jpg', 'club-5.jpg', 'club-6.jpg']
      },
      {
        name: 'Conrad Bali',
        brand: 'Hilton',
        starRating: '5-Star',
        city: 'Bali',
        address: 'Jalan Pratama, Benoa, Bali',
        mapLink: 'https://maps.app.goo.gl/conradbali',
        email: 'bali.reservations@conradhotels.com',
        phone: '+62 361 778 788',
        website: 'https://conradbali.com',
        roomTypes: 'Lagoon Room, Ocean Suite',
        adultCost: '260',
        childWithBed: '120',
        childWithoutBed: '70',
        extraAdult: '90',
        mealPlanPrices: 'RO:0 | BB:20 | HB:55 | FB:85 | AI:120',
        taxIncluded: 'Yes',
        taxPercent: '10',
        peakSeasonRate: '320',
        offSeasonRate: '230',
        validityRange: '2024-09-15 to 2025-03-15',
        checkIn: '14:00',
        checkOut: '12:00',
        cancellationPolicy: '24 hrs before arrival',
        childPolicy: 'Child up to 6 yrs free',
        refundPolicy: 'Refundable before 24 hrs',
        amenities: 'Beach, Spa, Kids Club',
        hotelImages: '3 images',
        roomImages: '5 images',
        notes: 'Popular for honeymoon packages',
        rooms: [
          { typeName: 'Lagoon Room', maxAdults: '2', maxChildren: '1', bedType: 'King', roomSize: '45 sqm' },
          { typeName: 'Ocean Suite', maxAdults: '2', maxChildren: '2', bedType: 'King', roomSize: '75 sqm' }
        ],
        pricing: {
          adultCost: '260',
          childWithBed: '120',
          childWithoutBed: '70',
          extraAdult: '90',
          mealPlan: { ro: '0', bb: '20', hb: '55', fb: '85', ai: '120' },
          taxIncluded: 'Yes',
          taxPercent: '10',
          peakSeasonRate: '320',
          offSeasonRate: '230',
          validFrom: '2024-09-15',
          validTo: '2025-03-15'
        },
        policies: {
          checkIn: '14:00',
          checkOut: '12:00',
          cancellation: '24 hrs before arrival',
          child: 'Child up to 6 yrs free',
          refund: 'Refundable before 24 hrs'
        },
        amenitiesList: ['Beach', 'Spa', 'Kids Club'],
        hotelImagesList: ['conrad-1.jpg', 'conrad-2.jpg', 'conrad-3.jpg'],
        roomImagesList: ['lagoon-1.jpg', 'lagoon-2.jpg', 'suite-1.jpg', 'suite-2.jpg', 'suite-3.jpg']
      }
    ]
  },
  roomTypes: {
    title: 'Room Types',
    description: 'Standard room categories',
    columns: [
      { header: 'Room Type Name', accessor: 'name' },
      { header: 'Description', accessor: 'description', width: '220px' },
      { header: 'Default Occupancy', accessor: 'occupancy', width: '140px' },
      { header: 'Typical Bed Type', accessor: 'bedType', width: '160px' },
      { header: 'Notes', accessor: 'notes', width: '200px' }
    ],
    rows: [
      {
        name: 'Deluxe Room',
        description: 'Standard upgraded room with added amenities',
        occupancy: '2A',
        bedType: 'King / Twin',
        notes: 'City view preferred'
      },
      {
        name: 'Premier Pool View',
        description: 'Pool-facing room with balcony',
        occupancy: '2A+1C',
        bedType: 'King',
        notes: 'Balcony seating'
      },
      {
        name: 'Suite',
        description: 'Separate living area and premium amenities',
        occupancy: '2A+2C',
        bedType: 'King',
        notes: 'Includes lounge access'
      },
      {
        name: 'Family Room',
        description: 'Larger room for family stays',
        occupancy: '4A',
        bedType: 'Queen + Bunk',
        notes: 'Connecting rooms available'
      }
    ]
  },
  activities: {
    title: 'Activities Catalog',
    description: 'Experiences & activities',
    columns: [
      { header: 'Activity Name', accessor: 'name' },
      { header: 'Destination', accessor: 'destination', width: '150px' },
      { header: 'Category', accessor: 'category', width: '140px' },
      { header: 'Duration', accessor: 'duration', width: '120px' },
      { header: 'Activity Type', accessor: 'activityType', width: '140px' },
      { header: 'Adult Price', accessor: 'adultPrice', width: '120px' },
      { header: 'Child Price', accessor: 'childPrice', width: '120px' },
      { header: 'Infant Price', accessor: 'infantPrice', width: '120px' },
      { header: 'Private Upgrade', accessor: 'privateUpgrade', width: '140px' },
      { header: 'Time Slots', accessor: 'timeSlots', width: '200px' },
      { header: 'Pickup Included', accessor: 'pickupIncluded', width: '140px' },
      { header: 'Guide Included', accessor: 'guideIncluded', width: '140px' },
      { header: 'Language Options', accessor: 'languages', width: '200px' },
      { header: 'Cancellation Policy', accessor: 'cancellationPolicy', width: '200px' },
      { header: 'Weather Dependent', accessor: 'weatherDependent', width: '160px' },
      { header: 'Description', accessor: 'description', width: '220px' },
      { header: 'Image Gallery', accessor: 'images', width: '140px' },
      { header: 'Internal Notes', accessor: 'notes', width: '200px' }
    ],
    rows: [
      {
        name: 'Sunset Cruise',
        destination: 'Bali',
        category: 'Leisure',
        duration: '2 hrs',
        activityType: 'Shared',
        adultPrice: '55',
        childPrice: '35',
        infantPrice: '0',
        privateUpgrade: '120',
        timeSlots: '17:30, 18:30',
        pickupIncluded: 'Yes',
        guideIncluded: 'Yes',
        languages: 'English, Indonesian',
        cancellationPolicy: '24 hrs before',
        weatherDependent: 'Yes',
        description: 'Evening cruise with sunset views.',
        images: '3 images',
        notes: 'Best sold with dinner add-on'
      },
      {
        name: 'Desert Safari',
        destination: 'Dubai',
        category: 'Adventure',
        duration: '6 hrs',
        activityType: 'Shared',
        adultPrice: '70',
        childPrice: '45',
        infantPrice: '0',
        privateUpgrade: '160',
        timeSlots: '14:30, 15:30',
        pickupIncluded: 'Yes',
        guideIncluded: 'Yes',
        languages: 'English, Arabic',
        cancellationPolicy: '12 hrs before',
        weatherDependent: 'Yes',
        description: 'Dune bashing, BBQ, and live shows.',
        images: '4 images',
        notes: 'Avoid for pregnant travelers'
      },
      {
        name: 'Eiffel Tower Skip-the-Line',
        destination: 'Paris',
        category: 'Cultural',
        duration: '2 hrs',
        activityType: 'Shared',
        adultPrice: '90',
        childPrice: '55',
        infantPrice: '0',
        privateUpgrade: '180',
        timeSlots: '09:00, 13:00, 17:00',
        pickupIncluded: 'No',
        guideIncluded: 'Yes',
        languages: 'English, French',
        cancellationPolicy: 'Non-refundable',
        weatherDependent: 'No',
        description: 'Fast-track entry with guide.',
        images: '5 images',
        notes: 'High demand in peak season'
      }
    ]
  },
  transferTypes: {
    title: 'Transfer Types',
    description: 'Ground/boat/rail transfer options',
    columns: [
      { header: 'Transfer Name', accessor: 'name' },
      { header: 'Vehicle Type', accessor: 'vehicleType', width: '140px' },
      { header: 'Passenger Capacity', accessor: 'passengerCapacity', width: '150px' },
      { header: 'Luggage Capacity', accessor: 'luggageCapacity', width: '150px' },
      { header: 'Transfer Type', accessor: 'transferType', width: '140px' },
      { header: 'Per Trip Cost', accessor: 'perTripCost', width: '130px' },
      { header: 'Per KM Cost', accessor: 'perKmCost', width: '120px' },
      { header: 'Waiting Charges', accessor: 'waitingCharges', width: '140px' },
      { header: 'Night Charges', accessor: 'nightCharges', width: '130px' },
      { header: 'Driver Included', accessor: 'driverIncluded', width: '140px' },
      { header: 'AC / Non-AC', accessor: 'acType', width: '130px' },
      { header: 'Toll/Parking Included', accessor: 'tollIncluded', width: '170px' }
    ],
    rows: [
      {
        name: 'Sedan Airport Transfer',
        vehicleType: 'Sedan',
        passengerCapacity: '3',
        luggageCapacity: '2',
        transferType: 'Airport',
        perTripCost: '25',
        perKmCost: '1.2',
        waitingCharges: '5/hr',
        nightCharges: '10',
        driverIncluded: 'Yes',
        acType: 'AC',
        tollIncluded: 'Yes'
      },
      {
        name: 'SUV Intercity Transfer',
        vehicleType: 'SUV',
        passengerCapacity: '5',
        luggageCapacity: '4',
        transferType: 'Intercity',
        perTripCost: '80',
        perKmCost: '1.8',
        waitingCharges: '8/hr',
        nightCharges: '15',
        driverIncluded: 'Yes',
        acType: 'AC',
        tollIncluded: 'No'
      },
      {
        name: 'Tempo Traveller',
        vehicleType: 'Van',
        passengerCapacity: '12',
        luggageCapacity: '10',
        transferType: 'Disposal',
        perTripCost: '120',
        perKmCost: '2.2',
        waitingCharges: '10/hr',
        nightCharges: '20',
        driverIncluded: 'Yes',
        acType: 'AC',
        tollIncluded: 'No'
      }
    ]
  },
  mealPlans: {
    title: 'Meal Plans',
    description: 'Standard meal plan options',
    columns: [
      { header: 'Meal Plan Name', accessor: 'name' },
      { header: 'Description', accessor: 'description', width: '200px' },
      { header: 'Typical Inclusions', accessor: 'includes', width: '240px' },
      { header: 'Used With', accessor: 'usedWith', width: '150px' },
      { header: 'Notes', accessor: 'notes', width: '180px' }
    ],
    rows: [
      {
        name: 'Breakfast Only',
        description: 'Morning meal only',
        includes: 'Breakfast',
        usedWith: 'Hotel',
        notes: 'Most common for city stays'
      },
      {
        name: 'Half Board',
        description: 'Two meals per day',
        includes: 'Breakfast + Dinner',
        usedWith: 'Hotel',
        notes: 'Popular for leisure resorts'
      },
      {
        name: 'Full Board',
        description: 'All main meals',
        includes: 'Breakfast + Lunch + Dinner',
        usedWith: 'Hotel',
        notes: 'Good for group tours'
      },
      {
        name: 'All Inclusive',
        description: 'Meals + select drinks',
        includes: 'All meals + drinks',
        usedWith: 'Hotel',
        notes: 'Resort packages'
      }
    ]
  },
  amenities: {
    title: 'Amenity Tags',
    description: 'Amenity labels used across modules',
    columns: [
      { header: 'Amenity Name', accessor: 'name' },
      { header: 'Category', accessor: 'category', width: '160px' },
      { header: 'Icon', accessor: 'icon', width: '140px' },
      { header: 'Notes', accessor: 'notes', width: '200px' }
    ],
    rows: [
      { name: 'Free Wi-Fi', category: 'Hotel', icon: 'wifi', notes: 'Throughout property' },
      { name: 'Airport Pickup', category: 'Transport', icon: 'car', notes: 'Used for transfers' },
      { name: 'Private Pool', category: 'Hotel', icon: 'pool', notes: 'Luxury hotel feature' },
      { name: 'Family Friendly', category: 'Room', icon: 'users', notes: 'Suitable for families' },
      { name: 'Local Guide', category: 'Activity', icon: 'map-pin', notes: 'Guided experience' }
    ]
  },
  supplierTiers: {
    title: 'Supplier Tiers',
    description: 'Tiered partner rate categories',
    columns: [
      { header: 'Tier', accessor: 'name' },
      { header: 'Margin', accessor: 'margin' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Gold', margin: '20%', notes: 'Top partners' },
      { name: 'Silver', margin: '15%', notes: 'Preferred partners' },
      { name: 'Bronze', margin: '10%', notes: 'Standard partners' }
    ]
  },
  proposalTemplates: {
    title: 'Proposal Templates',
    description: 'Branded templates for proposals',
    columns: [
      { header: 'Template Name', accessor: 'name' },
      { header: 'Destination Type', accessor: 'destinationType', width: '160px' },
      { header: 'Default Inclusions', accessor: 'inclusions', width: '220px' },
      { header: 'Default Exclusions', accessor: 'exclusions', width: '220px' },
      { header: 'Terms & Conditions', accessor: 'terms', width: '220px' },
      { header: 'Branding Version', accessor: 'branding', width: '160px' }
    ],
    rows: [
      {
        name: 'Classic White',
        destinationType: 'City',
        inclusions: 'Hotel, transfers, breakfast',
        exclusions: 'Flights, visas',
        terms: 'Standard cancellation terms',
        branding: 'V1'
      },
      {
        name: 'Luxury Black',
        destinationType: 'Luxury',
        inclusions: '5-star hotel, private transfers',
        exclusions: 'Personal expenses',
        terms: 'Luxury policy template',
        branding: 'V2'
      },
      {
        name: 'Adventure Bold',
        destinationType: 'Adventure',
        inclusions: 'Activities, guides',
        exclusions: 'Insurance, gear',
        terms: 'Adventure liability terms',
        branding: 'V1'
      }
    ]
  },
  commTemplates: {
    title: 'Message Templates',
    description: 'Email/WhatsApp/Call log templates',
    columns: [
      { header: 'Template', accessor: 'name' },
      { header: 'Channel', accessor: 'channel' },
      { header: 'Purpose', accessor: 'purpose' }
    ],
    rows: [
      { name: 'Welcome Email', channel: 'Email', purpose: 'Introduction' },
      { name: 'Quote Sent', channel: 'Email', purpose: 'Proposal delivery' },
      { name: 'Follow-up Nudge', channel: 'WhatsApp', purpose: 'Reminder' },
      { name: 'Payment Reminder', channel: 'WhatsApp', purpose: 'Payment' },
      { name: 'Call Log', channel: 'Call', purpose: 'Notes template' }
    ]
  },
  messageTags: {
    title: 'Message Tags',
    description: 'Sentiment and action tags',
    columns: [
      { header: 'Tag', accessor: 'name' },
      { header: 'Type', accessor: 'type' }
    ],
    rows: [
      { name: 'Positive', type: 'Sentiment' },
      { name: 'Neutral', type: 'Sentiment' },
      { name: 'Negative', type: 'Sentiment' },
      { name: 'Action Required', type: 'Action' },
      { name: 'Urgent', type: 'Priority' }
    ]
  },
  meetingPurposes: {
    title: 'Meeting / Call Purposes',
    description: 'Standard meeting reasons',
    columns: [
      { header: 'Purpose', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Discovery Call', notes: 'Qualify lead' },
      { name: 'Proposal Review', notes: 'Walk through quote' },
      { name: 'Docs Collection', notes: 'Visa/passport docs' },
      { name: 'Closure Call', notes: 'Finalize decision' }
    ]
  },
  documentTypes: {
    title: 'Document Types',
    description: 'Documents you request or share',
    columns: [
      { header: 'Type', accessor: 'name' },
      { header: 'Usage', accessor: 'usage' }
    ],
    rows: [
      { name: 'Passport', usage: 'Identity' },
      { name: 'Visa', usage: 'Travel permit' },
      { name: 'Insurance', usage: 'Travel cover' },
      { name: 'Tickets', usage: 'Flight/train' },
      { name: 'Hotel Voucher', usage: 'Accommodation' }
    ]
  },
  validityRules: {
    title: 'Validity Rules',
    description: 'Document validity presets',
    columns: [
      { header: 'Rule', accessor: 'name' },
      { header: 'Duration', accessor: 'duration' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Passport 6M', duration: '6 months', notes: 'From date of travel' },
      { name: 'Visa 30D', duration: '30 days', notes: 'Single entry' },
      { name: 'Insurance Trip Length', duration: 'Trip duration', notes: 'Matches travel' }
    ]
  },
  taxRates: {
    title: 'Tax Rules',
    description: 'GST/TCS/VAT rules for finance',
    columns: [
      { header: 'Tax Name', accessor: 'name' },
      { header: 'Rate', accessor: 'rate' },
      { header: 'Region', accessor: 'region' }
    ],
    rows: [
      { name: 'GST', rate: '5%', region: 'India' },
      { name: 'TCS', rate: '5%', region: 'India' },
      { name: 'VAT', rate: '20%', region: 'EU' },
      { name: 'Service Tax', rate: '8%', region: 'Global' }
    ]
  },
  paymentModes: {
    title: 'Payment Modes',
    description: 'Accepted payment methods',
    columns: [
      { header: 'Mode', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Credit Card', type: 'Online', notes: 'Visa/Master/Amex' },
      { name: 'Bank Transfer', type: 'Offline', notes: 'NEFT/RTGS' },
      { name: 'UPI', type: 'Online', notes: 'India only' },
      { name: 'Cash', type: 'Offline', notes: 'At branch' }
    ]
  },
  currencies: {
    title: 'Currencies',
    description: 'Supported billing currencies',
    columns: [
      { header: 'Currency', accessor: 'name' },
      { header: 'Code', accessor: 'code' },
      { header: 'Symbol', accessor: 'symbol' }
    ],
    rows: [
      { name: 'US Dollar', code: 'USD', symbol: '$' },
      { name: 'Euro', code: 'EUR', symbol: 'EUR' },
      { name: 'Indian Rupee', code: 'INR', symbol: 'INR' },
      { name: 'UAE Dirham', code: 'AED', symbol: 'AED' },
      { name: 'Singapore Dollar', code: 'SGD', symbol: 'S$' }
    ]
  },
  invoicePrefixes: {
    title: 'Invoice Prefixes',
    description: 'Prefix and sequence rules',
    columns: [
      { header: 'Prefix', accessor: 'prefix' },
      { header: 'Business Line', accessor: 'line' },
      { header: 'Example', accessor: 'example' }
    ],
    rows: [
      { prefix: 'INV-', line: 'B2C', example: 'INV-2025-001' },
      { prefix: 'CORP-', line: 'B2B', example: 'CORP-2025-045' },
      { prefix: 'OPS-', line: 'Operations', example: 'OPS-2025-010' }
    ]
  },
  chargeTypes: {
    title: 'Charge Types',
    description: 'Standard fee types',
    columns: [
      { header: 'Charge', accessor: 'name' },
      { header: 'Category', accessor: 'category' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Service Fee', category: 'Fee', notes: 'Agency service' },
      { name: 'Convenience Fee', category: 'Fee', notes: 'Payment convenience' },
      { name: 'Change Fee', category: 'Penalty', notes: 'Date/Name change' },
      { name: 'Late Payment Fee', category: 'Penalty', notes: 'Delayed payment' }
    ]
  },
  refundReasons: {
    title: 'Refund Reasons',
    description: 'Reasons for refunds/credits',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Trip Cancelled', notes: 'Client cancelled' },
      { name: 'Service Not Delivered', notes: 'Supplier issue' },
      { name: 'Price Adjustment', notes: 'Post-booking change' },
      { name: 'Duplicate Payment', notes: 'Reversal' }
    ]
  },
  expenseCategories: {
    title: 'Expense Categories',
    description: 'Ops/finance expense buckets',
    columns: [
      { header: 'Category', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Operations Cost', notes: 'Tickets, hotel buys' },
      { name: 'Marketing', notes: 'Ads & promotions' },
      { name: 'Commissions', notes: 'Agent commissions' },
      { name: 'Staff Travel', notes: 'Fam trips' }
    ]
  },
  regionalTaxTemplates: {
    title: 'Tax Templates by Region',
    description: 'Pre-bundled tax sets',
    columns: [
      { header: 'Template', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Details', accessor: 'details' }
    ],
    rows: [
      { name: 'India Domestic', region: 'India', details: 'GST 5% + TCS 5%' },
      { name: 'EU Standard', region: 'EU', details: 'VAT 20%' },
      { name: 'Global Service', region: 'Global', details: 'Service Tax 8%' }
    ]
  },
  vendors: {
    title: 'Vendor List',
    description: 'Operations vendor partners',
    columns: [
      { header: 'Vendor', accessor: 'name' },
      { header: 'Type', accessor: 'type' },
      { header: 'Contact', accessor: 'contact' }
    ],
    rows: [
      { name: 'Amazing Travels DMC', type: 'DMC', contact: '+971-55-1234567' },
      { name: 'Skyline Transfers', type: 'Transport', contact: '+91-9988776655' },
      { name: 'Sunrise Guides', type: 'Guides', contact: '+62-812-3456-7890' },
      { name: 'Peak Adventures', type: 'Activities', contact: '+65-9123-4567' }
    ]
  },
  vehicleTypes: {
    title: 'Vehicle Types',
    description: 'Fleet options for ground ops',
    columns: [
      { header: 'Vehicle', accessor: 'name' },
      { header: 'Capacity', accessor: 'capacity' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Sedan', capacity: '3 pax', notes: 'City transfers' },
      { name: 'SUV', capacity: '5 pax', notes: 'Family travel' },
      { name: 'Mini Van', capacity: '8 pax', notes: 'Airport groups' },
      { name: 'Coach', capacity: '20 pax', notes: 'Group tours' }
    ]
  },
  dmcTiers: {
    title: 'DMC Tiers',
    description: 'Tier suppliers for DMCs',
    columns: [
      { header: 'Tier', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Premium', notes: 'Top-rated DMCs' },
      { name: 'Preferred', notes: 'Trusted partners' },
      { name: 'Trial', notes: 'New/under evaluation' }
    ]
  },
  guideLanguages: {
    title: 'Guide Languages',
    description: 'Languages offered by guides',
    columns: [
      { header: 'Language', accessor: 'name' },
      { header: 'Region', accessor: 'region' }
    ],
    rows: [
      { name: 'English', region: 'Global' },
      { name: 'French', region: 'Europe' },
      { name: 'Hindi', region: 'India' },
      { name: 'Arabic', region: 'Middle East' },
      { name: 'Bahasa', region: 'SEA' }
    ]
  },
  ticketClasses: {
    title: 'Ticket Classes',
    description: 'Travel class presets',
    columns: [
      { header: 'Class', accessor: 'name' },
      { header: 'Code', accessor: 'code' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Economy', code: 'Y', notes: 'Standard' },
      { name: 'Premium Economy', code: 'W', notes: 'Extra legroom' },
      { name: 'Business', code: 'J', notes: 'Flatbed' },
      { name: 'First', code: 'F', notes: 'Suites' }
    ]
  },
  baggagePolicies: {
    title: 'Baggage Policies',
    description: 'Standard baggage rules',
    columns: [
      { header: 'Policy', accessor: 'name' },
      { header: 'Allowance', accessor: 'allowance' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Short Haul', allowance: '15kg', notes: 'Carry 7kg' },
      { name: 'Long Haul', allowance: '23kg', notes: 'Carry 8kg' },
      { name: 'Low Cost', allowance: 'Hand baggage only', notes: 'Add-on charges' }
    ]
  },
  serviceSlas: {
    title: 'Service SLAs',
    description: 'Operational response times',
    columns: [
      { header: 'SLA', accessor: 'name' },
      { header: 'Target', accessor: 'target' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Quote Turnaround', target: '24 hours', notes: 'From enquiry' },
      { name: 'Payment Confirmation', target: '2 hours', notes: 'After receipt' },
      { name: 'Ticket Issuance', target: '6 hours', notes: 'After payment' },
      { name: 'Support Response', target: '1 hour', notes: 'Business hours' }
    ]
  },
  bookingStatuses: {
    title: 'Booking Statuses',
    description: 'Statuses for booking lifecycle',
    columns: [
      { header: 'Status', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Pending Payment', notes: 'Awaiting funds' },
      { name: 'Ticketed', notes: 'Tickets issued' },
      { name: 'Vouchered', notes: 'Hotel vouchers ready' },
      { name: 'Cancelled', notes: 'Booking cancelled' }
    ]
  },
  cancellationReasons: {
    title: 'Cancellation Reasons',
    description: 'Reasons for booking cancellation',
    columns: [
      { header: 'Reason', accessor: 'name' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Client Cancelled', notes: 'Personal reasons' },
      { name: 'Supplier Cancelled', notes: 'Operational issue' },
      { name: 'Force Majeure', notes: 'Weather/strikes' },
      { name: 'Payment Not Received', notes: 'Auto-cancel' }
    ]
  },
  paymentSchedules: {
    title: 'Payment Schedules',
    description: 'Deposit/balance templates',
    columns: [
      { header: 'Name', accessor: 'name' },
      { header: 'Deposit', accessor: 'deposit' },
      { header: 'Balance Due', accessor: 'balance' }
    ],
    rows: [
      { name: 'Standard', deposit: '25% booking', balance: '75% 15 days prior' },
      { name: 'High Demand', deposit: '50% booking', balance: '50% 30 days prior' },
      { name: 'Last Minute', deposit: '100% upfront', balance: '-' }
    ]
  },
  ledgerHeads: {
    title: 'Ledger Heads',
    description: 'Chart of accounts light mapping',
    columns: [
      { header: 'Ledger', accessor: 'name' },
      { header: 'Type', accessor: 'type' }
    ],
    rows: [
      { name: 'Receivables', type: 'Asset' },
      { name: 'Payables', type: 'Liability' },
      { name: 'Revenue - Tours', type: 'Income' },
      { name: 'COGS - Tours', type: 'Expense' },
      { name: 'Marketing', type: 'Expense' }
    ]
  },
  paymentGateways: {
    title: 'Payment Gateways',
    description: 'Online payment providers',
    columns: [
      { header: 'Gateway', accessor: 'name' },
      { header: 'Region', accessor: 'region' },
      { header: 'Notes', accessor: 'notes' }
    ],
    rows: [
      { name: 'Stripe', region: 'Global', notes: 'Cards & wallets' },
      { name: 'Razorpay', region: 'India', notes: 'UPI + cards' },
      { name: 'PayPal', region: 'Global', notes: 'Wallet + cards' },
      { name: 'PayU', region: 'India', notes: 'Cards + net banking' }
    ]
  }
};

const MasterSettings: React.FC = () => {
  const getGroupForKey = (key: string) =>
    SIDEBAR_GROUPS.find((group) => group.items.some((item) => item.key === key))?.label ??
    SIDEBAR_GROUPS[0]?.label ??
    '';

  const [activeKey, setActiveKey] = useState('enquiryStatuses');
  const [expandedGroup, setExpandedGroup] = useState(() => getGroupForKey('enquiryStatuses'));
  const [destinationSections, setDestinationSections] = useState({
    basic: true,
    travel: false,
    regional: false,
    content: false
  });
  const destinationInitial = {
    name: '',
    country: '',
    region: '',
    continent: '',
    type: '',
    minDays: '',
    maxDays: '',
    bestMonths: [],
    peakMonths: [],
    offMonths: [],
    timezone: '',
    currency: '',
    latitude: '',
    longitude: '',
    airports: [],
    railStations: '',
    visaRequired: 'Yes',
    drivingSide: 'Left',
    description: '',
    highlights: [''],
    notes: ''
  };
  const [destinationForm, setDestinationForm] = useState(destinationInitial);
  const [destinationErrors, setDestinationErrors] = useState<Record<string, string>>({});
  const [showDestinationForm, setShowDestinationForm] = useState(false);
  const [destinationMode, setDestinationMode] = useState<'create' | 'edit'>('create');
  const [destinationEditIndex, setDestinationEditIndex] = useState<number | null>(null);
  const [destinationQuery, setDestinationQuery] = useState('');
  const [airlineSections, setAirlineSections] = useState({
    info: true,
    operations: false,
    baggage: false,
    mapping: false,
    notes: false
  });
  const airlineInitial = {
    name: '',
    iata: '',
    country: '',
    type: '',
    flightPrefix: '',
    sampleFlightNumber: '',
    checkinOpens: '',
    checkinCloses: '',
    boardingStarts: '',
    gateCloses: '',
    defaultTerminal: '',
    cabinBaggage: '',
    checkinBaggage: '',
    mealIncluded: 'Yes',
    excessPolicy: '',
    bookingPlatform: '',
    preferredSupplier: '',
    reliability: '',
    cancellationNotes: ''
  };
  const [airlineForm, setAirlineForm] = useState(airlineInitial);
  const [airlineErrors, setAirlineErrors] = useState<Record<string, string>>({});
  const [showAirlineForm, setShowAirlineForm] = useState(false);
  const [airlineMode, setAirlineMode] = useState<'create' | 'edit'>('create');
  const [airlineEditIndex, setAirlineEditIndex] = useState<number | null>(null);
  const [airlineQuery, setAirlineQuery] = useState('');
  const [hotelSections, setHotelSections] = useState({
    basic: true,
    rooms: false,
    pricing: false,
    policies: false,
    amenities: false
  });
  const hotelInitial = {
    name: '',
    brand: '',
    starRating: '',
    city: '',
    address: '',
    mapLink: '',
    email: '',
    phone: '',
    website: '',
    rooms: [
      {
        typeName: '',
        maxAdults: '',
        maxChildren: '',
        bedType: '',
        roomSize: ''
      }
    ],
    pricing: {
      adultCost: '',
      childWithBed: '',
      childWithoutBed: '',
      extraAdult: '',
      mealPlan: {
        ro: '',
        bb: '',
        hb: '',
        fb: '',
        ai: ''
      },
      taxIncluded: 'Yes',
      taxPercent: '',
      peakSeasonRate: '',
      offSeasonRate: '',
      validFrom: '',
      validTo: ''
    },
    policies: {
      checkIn: '',
      checkOut: '',
      cancellation: '',
      child: '',
      refund: ''
    },
    amenities: [],
    hotelImages: [],
    roomImages: [],
    hotelImagesFiles: [],
    roomImagesFiles: [],
    notes: ''
  };
  const [hotelForm, setHotelForm] = useState(hotelInitial);
  const [hotelErrors, setHotelErrors] = useState<Record<string, string>>({});
  const [showHotelForm, setShowHotelForm] = useState(false);
  const [hotelMode, setHotelMode] = useState<'create' | 'edit'>('create');
  const [hotelEditIndex, setHotelEditIndex] = useState<number | null>(null);
  const [hotelQuery, setHotelQuery] = useState('');
  const [roomTypeSections, setRoomTypeSections] = useState({ info: true });
  const roomTypeInitial = {
    name: '',
    description: '',
    occupancy: '',
    bedType: '',
    notes: ''
  };
  const [roomTypeForm, setRoomTypeForm] = useState(roomTypeInitial);
  const [roomTypeErrors, setRoomTypeErrors] = useState<Record<string, string>>({});
  const [showRoomTypeForm, setShowRoomTypeForm] = useState(false);
  const [roomTypeMode, setRoomTypeMode] = useState<'create' | 'edit'>('create');
  const [roomTypeEditIndex, setRoomTypeEditIndex] = useState<number | null>(null);
  const [roomTypeQuery, setRoomTypeQuery] = useState('');
  const [activitySections, setActivitySections] = useState({
    info: true,
    pricing: false,
    operations: false,
    policies: false
  });
  const activityInitial = {
    name: '',
    destination: '',
    category: '',
    duration: '',
    activityType: '',
    adultPrice: '',
    childPrice: '',
    infantPrice: '',
    privateUpgrade: '',
    timeSlots: '',
    pickupIncluded: 'Yes',
    guideIncluded: 'Yes',
    languages: '',
    cancellationPolicy: '',
    weatherDependent: 'No',
    description: '',
    images: [],
    imagesFiles: [],
    notes: ''
  };
  const [activityForm, setActivityForm] = useState(activityInitial);
  const [activityErrors, setActivityErrors] = useState<Record<string, string>>({});
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [activityMode, setActivityMode] = useState<'create' | 'edit'>('create');
  const [activityEditIndex, setActivityEditIndex] = useState<number | null>(null);
  const [activityQuery, setActivityQuery] = useState('');
  const [transferSections, setTransferSections] = useState({
    info: true,
    pricing: false,
    operational: false
  });
  const transferInitial = {
    name: '',
    vehicleType: '',
    passengerCapacity: '',
    luggageCapacity: '',
    transferType: '',
    perTripCost: '',
    perKmCost: '',
    waitingCharges: '',
    nightCharges: '',
    driverIncluded: 'Yes',
    acType: 'AC',
    tollIncluded: 'Yes'
  };
  const [transferForm, setTransferForm] = useState(transferInitial);
  const [transferErrors, setTransferErrors] = useState<Record<string, string>>({});
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferMode, setTransferMode] = useState<'create' | 'edit'>('create');
  const [transferEditIndex, setTransferEditIndex] = useState<number | null>(null);
  const [transferQuery, setTransferQuery] = useState('');

  useEffect(() => {
    const groupForKey = getGroupForKey(activeKey);
    if (groupForKey) {
      setExpandedGroup(groupForKey);
    }
    if (activeKey !== 'destinations') {
      setShowDestinationForm(false);
      setDestinationMode('create');
      setDestinationEditIndex(null);
      setDestinationErrors({});
    }
    if (activeKey !== 'airlines') {
      setShowAirlineForm(false);
      setAirlineMode('create');
      setAirlineEditIndex(null);
      setAirlineErrors({});
    }
    if (activeKey !== 'hotels') {
      setShowHotelForm(false);
      setHotelMode('create');
      setHotelEditIndex(null);
      setHotelErrors({});
    }
    if (activeKey !== 'roomTypes') {
      setShowRoomTypeForm(false);
      setRoomTypeMode('create');
      setRoomTypeEditIndex(null);
      setRoomTypeErrors({});
    }
    if (activeKey !== 'activities') {
      setShowActivityForm(false);
      setActivityMode('create');
      setActivityEditIndex(null);
      setActivityErrors({});
    }
    if (activeKey !== 'transferTypes') {
      setShowTransferForm(false);
      setTransferMode('create');
      setTransferEditIndex(null);
      setTransferErrors({});
    }
  }, [activeKey]);
  const [dataState, setDataState] = useState(masterData);
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterError, setMasterError] = useState<string | null>(null);
  const active = useMemo(() => dataState[activeKey], [activeKey, dataState]);

  useEffect(() => {
    const loadMasterData = async () => {
      if (!isItineraryMasterKey(activeKey)) return;

      setMasterLoading(true);
      setMasterError(null);
      try {
        const remoteItems = await listItineraryMasterItems({ categoryKey: activeKey });
        const normalizedItems = (remoteItems ?? []).map((item) => normalizeMasterRow(item));
        setDataState((prev) => ({
          ...prev,
          [activeKey]: {
            ...prev[activeKey],
            rows: normalizedItems,
          },
        }));
      } catch (error: any) {
        setMasterError(error?.message || 'Failed to load master data');
      } finally {
        setMasterLoading(false);
      }
    };

    loadMasterData();
  }, [activeKey]);

  const destinationRows = useMemo(() => {
    const rows = dataState.destinations?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = destinationQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, destinationQuery]);
  const airlineRows = useMemo(() => {
    const rows = dataState.airlines?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = airlineQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, airlineQuery]);
  const hotelRows = useMemo(() => {
    const rows = dataState.hotels?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = hotelQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, hotelQuery]);
  const roomTypeRows = useMemo(() => {
    const rows = dataState.roomTypes?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = roomTypeQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, roomTypeQuery]);
  const activityRows = useMemo(() => {
    const rows = dataState.activities?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = activityQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, activityQuery]);
  const transferRows = useMemo(() => {
    const rows = dataState.transferTypes?.rows ?? [];
    const enriched = rows.map((row, index) => ({ ...row, _rowIndex: index }));
    const q = transferQuery.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter((row) => {
      const { _rowIndex, ...rest } = row;
      return Object.values(rest || {}).some((value) => String(value || '').toLowerCase().includes(q));
    });
  }, [dataState, transferQuery]);

  const updateRows = (key, updater) => {
    setDataState((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        rows: updater(prev[key].rows)
      }
    }));
  };

  const handleAdd = async (payload) => {
    const normalizedPayload = normalizeMasterRow(payload);
    const tempId = `ID-${Date.now()}`;
    const newRow = { ...normalizedPayload, id: tempId };
    updateRows(activeKey, (rows) => [...rows, newRow]);

    if (isItineraryMasterKey(activeKey)) {
      const persisted = await persistMasterItem(activeKey, normalizedPayload);
      if (persisted) {
        const normalizedPersisted = normalizeMasterRow(persisted);
        updateRows(activeKey, (rows) =>
          rows.map((r) => (r.id === tempId ? normalizedPersisted : r))
        );
      }
    }
  };

  const handleEdit = async (row, payload) => {
    const updatedRow = normalizeMasterRow({ ...row, ...payload });
    updateRows(activeKey, (rows) => rows.map((r) => (r === row ? updatedRow : r)));

    if (isItineraryMasterKey(activeKey)) {
      const persisted = await persistMasterItem(activeKey, updatedRow);
      if (persisted) {
        const normalizedPersisted = normalizeMasterRow(persisted);
        updateRows(activeKey, (rows) =>
          rows.map((r) => (r.id === updatedRow.id ? normalizedPersisted : r))
        );
      }
    }
  };

  const handleDelete = (row) => {
    updateRows(activeKey, (rows) => rows.filter((r) => r !== row));
  };

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const amenityOptions = [
    'Wi-Fi',
    'Swimming Pool',
    'Spa',
    'Gym',
    'Restaurant',
    'Bar',
    'Kids Club',
    'Airport Shuttle',
    'Parking',
    'Laundry Service',
    'Business Center',
    'Conference Rooms'
  ];

  const toggleMonth = (key: 'bestMonths' | 'peakMonths' | 'offMonths', month: string) => {
    setDestinationForm((prev) => {
      const exists = prev[key].includes(month);
      const next = exists ? prev[key].filter((m) => m !== month) : [...prev[key], month];
      return { ...prev, [key]: next };
    });
  };

  const addRoomType = () => {
    setHotelForm((prev) => ({
      ...prev,
      rooms: [
        ...prev.rooms,
        { typeName: '', maxAdults: '', maxChildren: '', bedType: '', roomSize: '' }
      ]
    }));
  };

  const updateRoomType = (index: number, key: string, value: string) => {
    setHotelForm((prev) => {
      const next = [...prev.rooms];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, rooms: next };
    });
  };

  const removeRoomType = (index: number) => {
    setHotelForm((prev) => {
      const next = prev.rooms.filter((_, idx) => idx !== index);
      return { ...prev, rooms: next.length ? next : [{ typeName: '', maxAdults: '', maxChildren: '', bedType: '', roomSize: '' }] };
    });
  };

  const toggleAmenity = (amenity: string) => {
    setHotelForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists ? prev.amenities.filter((item) => item !== amenity) : [...prev.amenities, amenity]
      };
    });
  };

  const updateHotelPricing = (key: string, value: string) => {
    setHotelForm((prev) => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        [key]: value
      }
    }));
  };

  const updateMealPlanPrice = (key: string, value: string) => {
    setHotelForm((prev) => ({
      ...prev,
      pricing: {
        ...prev.pricing,
        mealPlan: {
          ...prev.pricing.mealPlan,
          [key]: value
        }
      }
    }));
  };

  const updateHotelPolicy = (key: string, value: string) => {
    setHotelForm((prev) => ({
      ...prev,
      policies: {
        ...prev.policies,
        [key]: value
      }
    }));
  };

  const handleHotelImagesChange = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files);
    const names = fileArray.map((file) => file.name);
    setHotelForm((prev) => ({ ...prev, hotelImages: names, hotelImagesFiles: fileArray }));
  };

  const handleRoomImagesChange = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files);
    const names = fileArray.map((file) => file.name);
    setHotelForm((prev) => ({ ...prev, roomImages: names, roomImagesFiles: fileArray }));
  };

  const toggleHighlight = (index: number, value: string) => {
    setDestinationForm((prev) => {
      const next = [...prev.highlights];
      next[index] = value;
      return { ...prev, highlights: next };
    });
  };

  const addHighlight = () => {
    setDestinationForm((prev) => ({ ...prev, highlights: [...prev.highlights, ''] }));
  };

  const validateDestination = () => {
    const errors: Record<string, string> = {};
    if (!destinationForm.name.trim()) errors.name = 'Destination name is required.';
    if (!destinationForm.country.trim()) errors.country = 'Country is required.';
    if (!destinationForm.continent.trim()) errors.continent = 'Continent is required.';
    if (!destinationForm.type.trim()) errors.type = 'Destination type is required.';
    if (!destinationForm.timezone.trim()) errors.timezone = 'Timezone is required.';
    if (destinationForm.minDays && destinationForm.maxDays) {
      const min = Number(destinationForm.minDays);
      const max = Number(destinationForm.maxDays);
      if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
        errors.duration = 'Min days must be less than or equal to max days.';
      }
    }
    return errors;
  };

  const validateAirline = () => {
    const errors: Record<string, string> = {};
    if (!airlineForm.name.trim()) errors.name = 'Airline name is required.';
    if (!airlineForm.iata.trim()) errors.iata = 'IATA code is required.';
    if (!airlineForm.country.trim()) errors.country = 'Country is required.';
    if (!airlineForm.type.trim()) errors.type = 'Airline type is required.';
    const numericFields = [
      { key: 'checkinOpens', label: 'Check-in opens' },
      { key: 'checkinCloses', label: 'Check-in closes' },
      { key: 'boardingStarts', label: 'Boarding starts' },
      { key: 'gateCloses', label: 'Gate closes' }
    ];
    numericFields.forEach(({ key, label }) => {
      const value = airlineForm[key];
      if (value && Number.isNaN(Number(value))) {
        errors[key] = `${label} must be a number.`;
      }
    });
    return errors;
  };

  const validateHotel = () => {
    const errors: Record<string, string> = {};
    if (!hotelForm.name.trim()) errors.name = 'Hotel name is required.';
    if (!hotelForm.starRating.trim()) errors.starRating = 'Star rating is required.';
    if (!hotelForm.city.trim()) errors.city = 'Destination / City is required.';
    if (!hotelForm.address.trim()) errors.address = 'Full address is required.';
    if (!hotelForm.email.trim()) errors.email = 'Contact email is required.';
    if (!hotelForm.phone.trim()) errors.phone = 'Contact phone is required.';
    if (hotelForm.pricing.taxIncluded === 'Yes' && hotelForm.pricing.taxPercent && Number.isNaN(Number(hotelForm.pricing.taxPercent))) {
      errors.taxPercent = 'Tax % must be a number.';
    }
    return errors;
  };

  const validateRoomType = () => {
    const errors: Record<string, string> = {};
    if (!roomTypeForm.name.trim()) errors.name = 'Room type name is required.';
    if (!roomTypeForm.occupancy.trim()) errors.occupancy = 'Default occupancy is required.';
    return errors;
  };

  const isItineraryMasterKey = (key: string) => {
    const masterKeys = ['destinations', 'airlines', 'hotels', 'roomTypes', 'activities', 'transferTypes', 'mealPlans', 'amenities', 'supplierTiers', 'proposalTemplates'];
    return masterKeys.includes(key);
  };

  const normalizeMasterRow = (row: any) => {
    const rawData = row?.details?.raw ?? row?.metadata?.raw ?? {};
    return {
      ...row,
      ...(row?.details || {}),
      ...rawData,
    };
  };

  const toItineraryMasterItemPayload = (key: string, row: any) => {
    const common = {
      categoryKey: key,
      name: row.name || row.title || row.hotelName || '',
      type: key,
      destination: row.destination || row.city || row.location || '',
      description: row.description || row.details || '',
      basePrice: Number(row.basePrice ?? row.price ?? 0) || undefined,
      currency: row.currency || 'USD',
      metadata: {
        source: 'settings',
        raw: row,
      },
    };

    return common;
  };
  const persistMasterItem = async (key: string, row: any) => {
    if (!isItineraryMasterKey(key)) return null;
    try {
      const payload = toItineraryMasterItemPayload(key, row);
      const created = await createItineraryMasterItem(payload);
      return created;
    } catch (e: any) {
      console.error('[MasterSettings] persistMasterItem', e);
      window.alert(`Unable to persist master item: ${e?.message || 'unknown error'}`);
      return null;
    }
  };

  const validateActivity = () => {
    const errors: Record<string, string> = {};
    if (!activityForm.name.trim()) errors.name = 'Activity name is required.';
    if (!activityForm.destination.trim()) errors.destination = 'Destination is required.';
    if (!activityForm.category.trim()) errors.category = 'Category is required.';
    if (!activityForm.duration.trim()) errors.duration = 'Duration is required.';
    if (!activityForm.activityType.trim()) errors.activityType = 'Activity type is required.';
    return errors;
  };

  const validateTransfer = () => {
    const errors: Record<string, string> = {};
    if (!transferForm.name.trim()) errors.name = 'Transfer name is required.';
    if (!transferForm.vehicleType.trim()) errors.vehicleType = 'Vehicle type is required.';
    if (!transferForm.passengerCapacity.trim()) errors.passengerCapacity = 'Passenger capacity is required.';
    if (!transferForm.transferType.trim()) errors.transferType = 'Transfer type is required.';
    return errors;
  };

  const handleDestinationSave = async () => {
    const errors = validateDestination();
    setDestinationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      id:
        destinationMode === 'edit' && destinationEditIndex !== null
          ? dataState.destinations.rows[destinationEditIndex]?.id ?? `DEST-${Date.now()}`
          : `DEST-${Date.now()}`,
      ...destinationForm
    };

    const persisted = await persistMasterItem('destinations', payload);
    if (!persisted) return;

    setDataState((prev) => {
      const rows = [...prev.destinations.rows];
      if (destinationMode === 'edit' && destinationEditIndex !== null && rows[destinationEditIndex]) {
        rows[destinationEditIndex] = { ...rows[destinationEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        destinations: {
          ...prev.destinations,
          rows
        }
      };
    });

    setDestinationErrors({});
    setDestinationForm(destinationInitial);
    setDestinationMode('create');
    setDestinationEditIndex(null);
    setShowDestinationForm(false);
  };

  const handleDestinationCancel = () => {
    setDestinationForm(destinationInitial);
    setDestinationErrors({});
    setDestinationMode('create');
    setDestinationEditIndex(null);
    setShowDestinationForm(false);
  };

  const handleAirlineSave = async () => {
    const errors = validateAirline();
    setAirlineErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const resolvedFlightPrefix = airlineForm.flightPrefix.trim() || airlineForm.iata.trim();
    const resolvedSampleFlightNumber =
      airlineForm.sampleFlightNumber.trim() ||
      (resolvedFlightPrefix ? `${resolvedFlightPrefix} 100` : '');

    const payload = {
      id:
        airlineMode === 'edit' && airlineEditIndex !== null
          ? dataState.airlines.rows[airlineEditIndex]?.id ?? `AIR-${Date.now()}`
          : `AIR-${Date.now()}`,
      ...airlineForm,
      flightPrefix: resolvedFlightPrefix,
      sampleFlightNumber: resolvedSampleFlightNumber
    };

    setDataState((prev) => {
      const rows = [...prev.airlines.rows];
      if (airlineMode === 'edit' && airlineEditIndex !== null && rows[airlineEditIndex]) {
        rows[airlineEditIndex] = { ...rows[airlineEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        airlines: {
          ...prev.airlines,
          rows
        }
      };
    });

    const persisted = await persistMasterItem('airlines', payload);
    if (!persisted) return;

    setAirlineErrors({});
    setAirlineForm(airlineInitial);
    setAirlineMode('create');
    setAirlineEditIndex(null);
    setShowAirlineForm(false);
  };

  const handleAirlineCancel = () => {
    setAirlineForm(airlineInitial);
    setAirlineErrors({});
    setAirlineMode('create');
    setAirlineEditIndex(null);
    setShowAirlineForm(false);
  };

  const handleHotelSave = async () => {
    const errors = validateHotel();
    setHotelErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const roomTypeSummary = hotelForm.rooms
      .filter((room) => room.typeName.trim())
      .map((room) => `${room.typeName}${room.maxAdults ? ` (${room.maxAdults}A${room.maxChildren ? `+${room.maxChildren}C` : ''})` : ''}`)
      .join(', ');
    const mealPlanPrices = `RO:${hotelForm.pricing.mealPlan.ro || '-'} | BB:${hotelForm.pricing.mealPlan.bb || '-'} | HB:${hotelForm.pricing.mealPlan.hb || '-'} | FB:${hotelForm.pricing.mealPlan.fb || '-'} | AI:${hotelForm.pricing.mealPlan.ai || '-'}`;
    const validityRange = hotelForm.pricing.validFrom || hotelForm.pricing.validTo
      ? `${hotelForm.pricing.validFrom || 'Start'} to ${hotelForm.pricing.validTo || 'End'}`
      : '';

    const payload = {
      id:
        hotelMode === 'edit' && hotelEditIndex !== null
          ? dataState.hotels.rows[hotelEditIndex]?.id ?? `HOTEL-${Date.now()}`
          : `HOTEL-${Date.now()}`,
      name: hotelForm.name,
      brand: hotelForm.brand,
      starRating: hotelForm.starRating,
      city: hotelForm.city,
      address: hotelForm.address,
      mapLink: hotelForm.mapLink,
      email: hotelForm.email,
      phone: hotelForm.phone,
      website: hotelForm.website,
      roomTypes: roomTypeSummary || '-',
      adultCost: hotelForm.pricing.adultCost,
      childWithBed: hotelForm.pricing.childWithBed,
      childWithoutBed: hotelForm.pricing.childWithoutBed,
      extraAdult: hotelForm.pricing.extraAdult,
      mealPlanPrices,
      taxIncluded: hotelForm.pricing.taxIncluded,
      taxPercent: hotelForm.pricing.taxPercent,
      peakSeasonRate: hotelForm.pricing.peakSeasonRate,
      offSeasonRate: hotelForm.pricing.offSeasonRate,
      validityRange,
      checkIn: hotelForm.policies.checkIn,
      checkOut: hotelForm.policies.checkOut,
      cancellationPolicy: hotelForm.policies.cancellation,
      childPolicy: hotelForm.policies.child,
      refundPolicy: hotelForm.policies.refund,
      amenities: hotelForm.amenities.join(', '),
      hotelImages: hotelForm.hotelImages.length ? `${hotelForm.hotelImages.length} images` : '-',
      roomImages: hotelForm.roomImages.length ? `${hotelForm.roomImages.length} images` : '-',
      notes: hotelForm.notes,
      rooms: hotelForm.rooms,
      pricing: hotelForm.pricing,
      policies: hotelForm.policies,
      amenitiesList: hotelForm.amenities,
      hotelImagesList: hotelForm.hotelImages,
      roomImagesList: hotelForm.roomImages
    };

    setDataState((prev) => {
      const rows = [...prev.hotels.rows];
      if (hotelMode === 'edit' && hotelEditIndex !== null && rows[hotelEditIndex]) {
        rows[hotelEditIndex] = { ...rows[hotelEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        hotels: {
          ...prev.hotels,
          rows
        }
      };
    });

    const persisted = await persistMasterItem('hotels', payload);
    if (!persisted) return;

    // Upload images
    const allFiles = [...hotelForm.hotelImagesFiles, ...hotelForm.roomImagesFiles];
    for (const file of allFiles) {
      try {
        await uploadItineraryMasterItemMedia(persisted.id, file);
      } catch (error) {
        console.error('Failed to upload image:', file.name, error);
      }
    }

    setHotelErrors({});
    setHotelForm(hotelInitial);
    setHotelMode('create');
    setHotelEditIndex(null);
    setShowHotelForm(false);
  };

  const handleHotelCancel = () => {
    setHotelForm(hotelInitial);
    setHotelErrors({});
    setHotelMode('create');
    setHotelEditIndex(null);
    setShowHotelForm(false);
  };

  const handleRoomTypeSave = async () => {
    const errors = validateRoomType();
    setRoomTypeErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      id:
        roomTypeMode === 'edit' && roomTypeEditIndex !== null
          ? dataState.roomTypes.rows[roomTypeEditIndex]?.id ?? `ROOM-${Date.now()}`
          : `ROOM-${Date.now()}`,
      ...roomTypeForm
    };

    setDataState((prev) => {
      const rows = [...prev.roomTypes.rows];
      if (roomTypeMode === 'edit' && roomTypeEditIndex !== null && rows[roomTypeEditIndex]) {
        rows[roomTypeEditIndex] = { ...rows[roomTypeEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        roomTypes: {
          ...prev.roomTypes,
          rows
        }
      };
    });

    const persisted = await persistMasterItem('roomTypes', payload);
    if (!persisted) return;

    setRoomTypeErrors({});
    setRoomTypeForm(roomTypeInitial);
    setRoomTypeMode('create');
    setRoomTypeEditIndex(null);
    setShowRoomTypeForm(false);
  };

  const handleRoomTypeCancel = () => {
    setRoomTypeForm(roomTypeInitial);
    setRoomTypeErrors({});
    setRoomTypeMode('create');
    setRoomTypeEditIndex(null);
    setShowRoomTypeForm(false);
  };

  const handleActivitySave = async () => {
    const errors = validateActivity();
    setActivityErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      id:
        activityMode === 'edit' && activityEditIndex !== null
          ? dataState.activities.rows[activityEditIndex]?.id ?? `ACT-${Date.now()}`
          : `ACT-${Date.now()}`,
      ...activityForm,
      images: activityForm.images.length ? `${activityForm.images.length} images` : '-',
      imageList: activityForm.images
    };

    setDataState((prev) => {
      const rows = [...prev.activities.rows];
      if (activityMode === 'edit' && activityEditIndex !== null && rows[activityEditIndex]) {
        rows[activityEditIndex] = { ...rows[activityEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        activities: {
          ...prev.activities,
          rows
        }
      };
    });

    const persisted = await persistMasterItem('activities', payload);
    if (!persisted) return;

    // Upload images
    for (const file of activityForm.imagesFiles) {
      try {
        await uploadItineraryMasterItemMedia(persisted.id, file);
      } catch (error) {
        console.error('Failed to upload image:', file.name, error);
      }
    }

    setActivityErrors({});
    setActivityForm(activityInitial);
    setActivityMode('create');
    setActivityEditIndex(null);
    setShowActivityForm(false);
  };

  const handleActivityCancel = () => {
    setActivityForm(activityInitial);
    setActivityErrors({});
    setActivityMode('create');
    setActivityEditIndex(null);
    setShowActivityForm(false);
  };

  const handleTransferSave = async () => {
    const errors = validateTransfer();
    setTransferErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = {
      id:
        transferMode === 'edit' && transferEditIndex !== null
          ? dataState.transferTypes.rows[transferEditIndex]?.id ?? `TRF-${Date.now()}`
          : `TRF-${Date.now()}`,
      ...transferForm
    };

    setDataState((prev) => {
      const rows = [...prev.transferTypes.rows];
      if (transferMode === 'edit' && transferEditIndex !== null && rows[transferEditIndex]) {
        rows[transferEditIndex] = { ...rows[transferEditIndex], ...payload };
      } else {
        rows.unshift(payload);
      }
      return {
        ...prev,
        transferTypes: {
          ...prev.transferTypes,
          rows
        }
      };
    });

    const persisted = await persistMasterItem('transferTypes', payload);
    if (!persisted) return;

    setTransferErrors({});
    setTransferForm(transferInitial);
    setTransferMode('create');
    setTransferEditIndex(null);
    setShowTransferForm(false);
  };

  const handleTransferCancel = () => {
    setTransferForm(transferInitial);
    setTransferErrors({});
    setTransferMode('create');
    setTransferEditIndex(null);
    setShowTransferForm(false);
  };

  const toggleSection = (key: 'basic' | 'travel' | 'regional' | 'content') => {
    setDestinationSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAirlineSection = (key: 'info' | 'operations' | 'baggage' | 'mapping' | 'notes') => {
    setAirlineSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleHotelSection = (key: 'basic' | 'rooms' | 'pricing' | 'policies' | 'amenities') => {
    setHotelSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleRoomTypeSection = (key: 'info') => {
    setRoomTypeSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleActivitySection = (key: 'info' | 'pricing' | 'operations' | 'policies') => {
    setActivitySections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleTransferSection = (key: 'info' | 'pricing' | 'operational') => {
    setTransferSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openDestinationCreate = () => {
    setDestinationMode('create');
    setDestinationEditIndex(null);
    setDestinationForm(destinationInitial);
    setDestinationErrors({});
    setDestinationSections({ basic: true, travel: false, regional: false, content: false });
    setShowDestinationForm(true);
  };

  const openDestinationEdit = (row: any, rowIndex: number) => {
    const sourceRow = normalizeMasterRow(row);
    setDestinationMode('edit');
    setDestinationEditIndex(rowIndex);
    setDestinationForm({
      ...destinationInitial,
      ...sourceRow,
      bestMonths: sourceRow.bestMonths ?? [],
      peakMonths: sourceRow.peakMonths ?? [],
      offMonths: sourceRow.offMonths ?? [],
      airports: sourceRow.airports ?? [],
      highlights: sourceRow.highlights?.length ? sourceRow.highlights : ['']
    });
    setDestinationErrors({});
    setDestinationSections({ basic: true, travel: false, regional: false, content: false });
    setShowDestinationForm(true);
  };

  const openAirlineCreate = () => {
    setAirlineMode('create');
    setAirlineEditIndex(null);
    setAirlineForm(airlineInitial);
    setAirlineErrors({});
    setAirlineSections({ info: true, operations: false, baggage: false, mapping: false, notes: false });
    setShowAirlineForm(true);
  };

  const openAirlineEdit = (row: any, rowIndex: number) => {
    const sourceRow = normalizeMasterRow(row);
    setAirlineMode('edit');
    setAirlineEditIndex(rowIndex);
    setAirlineForm({
      ...airlineInitial,
      ...sourceRow,
      mealIncluded: sourceRow.mealIncluded ?? 'Yes'
    });
    setAirlineErrors({});
    setAirlineSections({ info: true, operations: false, baggage: false, mapping: false, notes: false });
    setShowAirlineForm(true);
  };

  const openHotelCreate = () => {
    setHotelMode('create');
    setHotelEditIndex(null);
    setHotelForm(hotelInitial);
    setHotelErrors({});
    setHotelSections({ basic: true, rooms: false, pricing: false, policies: false, amenities: false });
    setShowHotelForm(true);
  };

  const openHotelEdit = (row: any, rowIndex: number) => {
    const sourceRow = normalizeMasterRow(row);
    setHotelMode('edit');
    setHotelEditIndex(rowIndex);
    setHotelForm({
      ...hotelInitial,
      ...sourceRow,
      name: sourceRow.name ?? '',
      brand: sourceRow.brand ?? '',
      starRating: sourceRow.starRating ?? '',
      city: sourceRow.city ?? '',
      address: sourceRow.address ?? '',
      mapLink: sourceRow.mapLink ?? '',
      email: sourceRow.email ?? '',
      phone: sourceRow.phone ?? '',
      website: sourceRow.website ?? '',
      rooms: sourceRow.rooms ?? hotelInitial.rooms,
      pricing: sourceRow.pricing ?? hotelInitial.pricing,
      policies: sourceRow.policies ?? hotelInitial.policies,
      amenities: sourceRow.amenitiesList ?? (sourceRow.amenities ? sourceRow.amenities.split(', ').filter(Boolean) : []),
      hotelImages: sourceRow.hotelImagesList ?? [],
      roomImages: sourceRow.roomImagesList ?? [],
      hotelImagesFiles: [],
      roomImagesFiles: [],
      notes: sourceRow.notes ?? ''
    });
    setHotelErrors({});
    setHotelSections({ basic: true, rooms: false, pricing: false, policies: false, amenities: false });
    setShowHotelForm(true);
  };

  const openRoomTypeCreate = () => {
    setRoomTypeMode('create');
    setRoomTypeEditIndex(null);
    setRoomTypeForm(roomTypeInitial);
    setRoomTypeErrors({});
    setRoomTypeSections({ info: true });
    setShowRoomTypeForm(true);
  };

  const openRoomTypeEdit = (row: any, rowIndex: number) => {
    setRoomTypeMode('edit');
    setRoomTypeEditIndex(rowIndex);
    setRoomTypeForm({
      ...roomTypeInitial,
      ...row
    });
    setRoomTypeErrors({});
    setRoomTypeSections({ info: true });
    setShowRoomTypeForm(true);
  };

  const openActivityCreate = () => {
    setActivityMode('create');
    setActivityEditIndex(null);
    setActivityForm(activityInitial);
    setActivityErrors({});
    setActivitySections({ info: true, pricing: false, operations: false, policies: false });
    setShowActivityForm(true);
  };

  const openActivityEdit = (row: any, rowIndex: number) => {
    setActivityMode('edit');
    setActivityEditIndex(rowIndex);
    setActivityForm({
      ...activityInitial,
      ...row,
      images: row.imageList ?? [],
      imagesFiles: []
    });
    setActivityErrors({});
    setActivitySections({ info: true, pricing: false, operations: false, policies: false });
    setShowActivityForm(true);
  };

  const openTransferCreate = () => {
    setTransferMode('create');
    setTransferEditIndex(null);
    setTransferForm(transferInitial);
    setTransferErrors({});
    setTransferSections({ info: true, pricing: false, operational: false });
    setShowTransferForm(true);
  };

  const openTransferEdit = (row: any, rowIndex: number) => {
    setTransferMode('edit');
    setTransferEditIndex(rowIndex);
    setTransferForm({
      ...transferInitial,
      ...row
    });
    setTransferErrors({});
    setTransferSections({ info: true, pricing: false, operational: false });
    setShowTransferForm(true);
  };

  const handleActivityImagesChange = (files: FileList | null) => {
    if (!files) return;
    const fileArray = Array.from(files);
    const names = fileArray.map((file) => file.name);
    setActivityForm((prev) => ({ ...prev, images: names, imagesFiles: fileArray }));
  };

  const fieldClass = (error?: string) =>
    `w-full px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
      error ? 'border-red-300' : 'border-gray-300'
    }`;
  const sectionHeaderClass =
    'w-full flex items-center justify-between px-4 py-3 border-b border-gray-100 text-left';

  return (
    <div className="bg-slate-50 min-h-full p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings2 className="text-primary-500" size={18} />
          <h2 className="text-lg font-bold text-gray-900">Master Control Panel</h2>
          <span className="text-xs text-gray-500">Manage dropdown options & inventories</span>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-3 xl:col-span-3 2xl:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {SIDEBAR_GROUPS.map((group, index) => {
              const isExpanded = expandedGroup === group.label;
              return (
                <div key={group.label} className={index === 0 ? '' : 'border-t border-gray-100'}>
                  <button
                    type="button"
                    onClick={() => setExpandedGroup(group.label)}
                    className={`w-full flex items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-wide text-left ${
                      isExpanded ? 'text-gray-900 bg-orange-50/40' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {isExpanded ? (
                    <div className="px-2 pb-2 border-t border-gray-100">
                      <div className="flex flex-col">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const activeClass =
                            activeKey === item.key
                              ? 'bg-orange-50 text-[#FF6A1A] border border-orange-200'
                              : 'text-gray-700 hover:bg-gray-50 border border-transparent';
                          return (
                            <button
                              key={item.key}
                              onClick={() => setActiveKey(item.key)}
                              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors text-left ${activeClass}`}
                            >
                              <Icon size={16} />
                              <span>{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-9 xl:col-span-9 2xl:col-span-10 space-y-4">
          {activeKey === 'destinations' ? (
            showDestinationForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Destination Master</h3>
                      <p className="text-xs text-gray-500">Manage cities and locations used across itineraries</p>
                    </div>
                    <button
                      onClick={() => setShowDestinationForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleSection('basic')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Basic Destination Info</p>
                      <p className="text-xs text-gray-500">Core identity fields used in itineraries and listings.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${destinationSections.basic ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {destinationSections.basic ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Destination Name *</label>
                        <input
                          value={destinationForm.name}
                          onChange={(e) => setDestinationForm({ ...destinationForm, name: e.target.value })}
                          className={fieldClass(destinationErrors.name)}
                          placeholder="City or location"
                        />
                        {destinationErrors.name && <p className="text-xs text-red-600 mt-1">{destinationErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Country *</label>
                        <input
                          value={destinationForm.country}
                          onChange={(e) => setDestinationForm({ ...destinationForm, country: e.target.value })}
                          className={fieldClass(destinationErrors.country)}
                          placeholder="Country"
                        />
                        {destinationErrors.country && <p className="text-xs text-red-600 mt-1">{destinationErrors.country}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">State / Region</label>
                        <input
                          value={destinationForm.region}
                          onChange={(e) => setDestinationForm({ ...destinationForm, region: e.target.value })}
                          className={fieldClass()}
                          placeholder="State or region"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Continent *</label>
                        <select
                          value={destinationForm.continent}
                          onChange={(e) => setDestinationForm({ ...destinationForm, continent: e.target.value })}
                          className={fieldClass(destinationErrors.continent)}
                        >
                          <option value="">Select</option>
                          <option>Asia</option>
                          <option>Europe</option>
                          <option>Africa</option>
                          <option>North America</option>
                          <option>South America</option>
                          <option>Oceania</option>
                        </select>
                        {destinationErrors.continent && <p className="text-xs text-red-600 mt-1">{destinationErrors.continent}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Destination Type *</label>
                        <select
                          value={destinationForm.type}
                          onChange={(e) => setDestinationForm({ ...destinationForm, type: e.target.value })}
                          className={fieldClass(destinationErrors.type)}
                        >
                          <option value="">Select</option>
                          <option>City</option>
                          <option>Beach</option>
                          <option>Hill Station</option>
                          <option>Island</option>
                          <option>Pilgrimage</option>
                          <option>Business Hub</option>
                        </select>
                        {destinationErrors.type && <p className="text-xs text-red-600 mt-1">{destinationErrors.type}</p>}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleSection('travel')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Travel Context</p>
                      <p className="text-xs text-gray-500">Used for recommendations and seasonality.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${destinationSections.travel ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {destinationSections.travel ? (
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Ideal Trip Duration (Min Days)</label>
                          <input
                            value={destinationForm.minDays}
                            onChange={(e) => setDestinationForm({ ...destinationForm, minDays: e.target.value })}
                            className={fieldClass(destinationErrors.duration)}
                            type="number"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Max Days</label>
                          <input
                            value={destinationForm.maxDays}
                            onChange={(e) => setDestinationForm({ ...destinationForm, maxDays: e.target.value })}
                            className={fieldClass(destinationErrors.duration)}
                            type="number"
                          />
                        </div>
                      </div>
                      {destinationErrors.duration && <p className="text-xs text-red-600">{destinationErrors.duration}</p>}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Best Travel Months</label>
                          <div className="mt-2 grid grid-cols-3 gap-2 border border-gray-200 rounded-lg p-3">
                            {months.map((month) => (
                              <label key={`best-${month}`} className="flex items-center gap-2 text-xs text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={destinationForm.bestMonths.includes(month)}
                                  onChange={() => toggleMonth('bestMonths', month)}
                                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                                />
                                {month}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Peak Season Months</label>
                          <div className="mt-2 grid grid-cols-3 gap-2 border border-gray-200 rounded-lg p-3">
                            {months.map((month) => (
                              <label key={`peak-${month}`} className="flex items-center gap-2 text-xs text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={destinationForm.peakMonths.includes(month)}
                                  onChange={() => toggleMonth('peakMonths', month)}
                                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                                />
                                {month}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Off-Season Months</label>
                          <div className="mt-2 grid grid-cols-3 gap-2 border border-gray-200 rounded-lg p-3">
                            {months.map((month) => (
                              <label key={`off-${month}`} className="flex items-center gap-2 text-xs text-gray-700">
                                <input
                                  type="checkbox"
                                  checked={destinationForm.offMonths.includes(month)}
                                  onChange={() => toggleMonth('offMonths', month)}
                                  className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                                />
                                {month}
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleSection('regional')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Regional & Operational Settings</p>
                      <p className="text-xs text-gray-500">Operational defaults used in workflows.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${destinationSections.regional ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {destinationSections.regional ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Timezone *</label>
                        <input
                          value={destinationForm.timezone}
                          onChange={(e) => setDestinationForm({ ...destinationForm, timezone: e.target.value })}
                          className={fieldClass(destinationErrors.timezone)}
                          placeholder="e.g., Asia/Dubai"
                        />
                        {destinationErrors.timezone && <p className="text-xs text-red-600 mt-1">{destinationErrors.timezone}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Default Currency</label>
                        <input
                          value={destinationForm.currency}
                          onChange={(e) => setDestinationForm({ ...destinationForm, currency: e.target.value })}
                          className={fieldClass()}
                          placeholder="USD"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Latitude</label>
                        <input
                          value={destinationForm.latitude}
                          onChange={(e) => setDestinationForm({ ...destinationForm, latitude: e.target.value })}
                          className={fieldClass()}
                          placeholder="25.2048"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Longitude</label>
                        <input
                          value={destinationForm.longitude}
                          onChange={(e) => setDestinationForm({ ...destinationForm, longitude: e.target.value })}
                          className={fieldClass()}
                          placeholder="55.2708"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Major Airports</label>
                        <select
                          multiple
                          value={destinationForm.airports}
                          onChange={(e) =>
                            setDestinationForm({
                              ...destinationForm,
                              airports: Array.from(e.target.selectedOptions).map((opt) => opt.value)
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm min-h-[120px]"
                        >
                          {['DXB', 'BOM', 'DEL', 'LHR', 'SIN', 'JFK'].map((airport) => (
                            <option key={airport} value={airport}>{airport}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Nearest Railway Stations</label>
                        <input
                          value={destinationForm.railStations}
                          onChange={(e) => setDestinationForm({ ...destinationForm, railStations: e.target.value })}
                          className={fieldClass()}
                          placeholder="Comma separated stations"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Visa Required</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={destinationForm.visaRequired === value}
                                onChange={() => setDestinationForm({ ...destinationForm, visaRequired: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Driving Side</label>
                        <div className="mt-2 flex gap-3">
                          {['Left', 'Right'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={destinationForm.drivingSide === value}
                                onChange={() => setDestinationForm({ ...destinationForm, drivingSide: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleSection('content')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Content for Itinerary</p>
                      <p className="text-xs text-gray-500">Used in proposals and itinerary documents.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${destinationSections.content ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {destinationSections.content ? (
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Short Destination Description</label>
                        <textarea
                          value={destinationForm.description}
                          onChange={(e) => setDestinationForm({ ...destinationForm, description: e.target.value })}
                          className={fieldClass()}
                          rows={3}
                          placeholder="Short summary used in itinerary"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-gray-600">Destination Highlights</label>
                          <button onClick={addHighlight} className="text-xs font-semibold text-orange-600 hover:text-orange-700">Add highlight</button>
                        </div>
                        <div className="mt-2 space-y-2">
                          {destinationForm.highlights.map((highlight, index) => (
                            <div key={`highlight-${index}`} className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                              <input
                                value={highlight}
                                onChange={(e) => toggleHighlight(index, e.target.value)}
                                className={fieldClass()}
                                placeholder="Highlight"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Internal Notes (Agent-only)</label>
                        <textarea
                          value={destinationForm.notes}
                          onChange={(e) => setDestinationForm({ ...destinationForm, notes: e.target.value })}
                          className={fieldClass()}
                          rows={3}
                          placeholder="Visible only to your team"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleDestinationCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDestinationSave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Destination
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Destination Master</h3>
                    <p className="text-xs text-gray-500">Manage cities and locations used across itineraries</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={destinationQuery}
                        onChange={(e) => setDestinationQuery(e.target.value)}
                        placeholder="Search destinations..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openDestinationCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {destinationRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No destinations yet. Use "Add New" to create your first destination.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold">Destination</th>
                          <th className="px-4 py-3 text-left font-semibold">Region</th>
                          <th className="px-4 py-3 text-left font-semibold">Country</th>
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {destinationRows.map((row) => (
                          <tr key={`${row.name}-${row.country}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            <td className="px-4 py-3 font-medium text-gray-900">{row.name}</td>
                            <td className="px-4 py-3 text-gray-600">{row.region || '-'}</td>
                            <td className="px-4 py-3 text-gray-600">{row.country}</td>
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openDestinationEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : activeKey === 'airlines' ? (
            showAirlineForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Airline Master</h3>
                      <p className="text-xs text-gray-500">Manage airline data used across itinerary flight segments.</p>
                    </div>
                    <button
                      onClick={() => setShowAirlineForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleAirlineSection('info')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Airline Information</p>
                      <p className="text-xs text-gray-500">Core airline identity and flight number defaults.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${airlineSections.info ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {airlineSections.info ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Airline Name *</label>
                        <input
                          value={airlineForm.name}
                          onChange={(e) => setAirlineForm({ ...airlineForm, name: e.target.value })}
                          className={fieldClass(airlineErrors.name)}
                          placeholder="Airline name"
                        />
                        {airlineErrors.name && <p className="text-xs text-red-600 mt-1">{airlineErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Airline Code (IATA) *</label>
                        <input
                          value={airlineForm.iata}
                          onChange={(e) => setAirlineForm({ ...airlineForm, iata: e.target.value.toUpperCase() })}
                          className={fieldClass(airlineErrors.iata)}
                          placeholder="EK"
                        />
                        {airlineErrors.iata && <p className="text-xs text-red-600 mt-1">{airlineErrors.iata}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Country *</label>
                        <input
                          value={airlineForm.country}
                          onChange={(e) => setAirlineForm({ ...airlineForm, country: e.target.value })}
                          className={fieldClass(airlineErrors.country)}
                          placeholder="Country"
                        />
                        {airlineErrors.country && <p className="text-xs text-red-600 mt-1">{airlineErrors.country}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Airline Type *</label>
                        <select
                          value={airlineForm.type}
                          onChange={(e) => setAirlineForm({ ...airlineForm, type: e.target.value })}
                          className={fieldClass(airlineErrors.type)}
                        >
                          <option value="">Select</option>
                          <option>Full Service</option>
                          <option>Low Cost</option>
                          <option>Charter</option>
                        </select>
                        {airlineErrors.type && <p className="text-xs text-red-600 mt-1">{airlineErrors.type}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Flight Number Prefix</label>
                        <input
                          value={airlineForm.flightPrefix}
                          onChange={(e) => setAirlineForm({ ...airlineForm, flightPrefix: e.target.value.toUpperCase() })}
                          className={fieldClass()}
                          placeholder="EK"
                        />
                        <p className="text-xs text-gray-500 mt-1">Used to prefill flight numbers in itineraries.</p>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Sample Flight Number</label>
                        <input
                          value={airlineForm.sampleFlightNumber}
                          onChange={(e) => setAirlineForm({ ...airlineForm, sampleFlightNumber: e.target.value.toUpperCase() })}
                          className={fieldClass()}
                          placeholder="EK 502"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleAirlineSection('operations')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Flight Operations Defaults</p>
                      <p className="text-xs text-gray-500">Standard timings for itinerary planning and vouchers.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${airlineSections.operations ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {airlineSections.operations ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Check-in Opens (hours before)</label>
                        <input
                          value={airlineForm.checkinOpens}
                          onChange={(e) => setAirlineForm({ ...airlineForm, checkinOpens: e.target.value })}
                          className={fieldClass(airlineErrors.checkinOpens)}
                          placeholder="3"
                        />
                        {airlineErrors.checkinOpens && <p className="text-xs text-red-600 mt-1">{airlineErrors.checkinOpens}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Check-in Closes (mins before)</label>
                        <input
                          value={airlineForm.checkinCloses}
                          onChange={(e) => setAirlineForm({ ...airlineForm, checkinCloses: e.target.value })}
                          className={fieldClass(airlineErrors.checkinCloses)}
                          placeholder="60"
                        />
                        {airlineErrors.checkinCloses && <p className="text-xs text-red-600 mt-1">{airlineErrors.checkinCloses}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Boarding Starts (mins before)</label>
                        <input
                          value={airlineForm.boardingStarts}
                          onChange={(e) => setAirlineForm({ ...airlineForm, boardingStarts: e.target.value })}
                          className={fieldClass(airlineErrors.boardingStarts)}
                          placeholder="45"
                        />
                        {airlineErrors.boardingStarts && <p className="text-xs text-red-600 mt-1">{airlineErrors.boardingStarts}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Gate Closes (mins before)</label>
                        <input
                          value={airlineForm.gateCloses}
                          onChange={(e) => setAirlineForm({ ...airlineForm, gateCloses: e.target.value })}
                          className={fieldClass(airlineErrors.gateCloses)}
                          placeholder="15"
                        />
                        {airlineErrors.gateCloses && <p className="text-xs text-red-600 mt-1">{airlineErrors.gateCloses}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Default Terminal</label>
                        <input
                          value={airlineForm.defaultTerminal}
                          onChange={(e) => setAirlineForm({ ...airlineForm, defaultTerminal: e.target.value })}
                          className={fieldClass()}
                          placeholder="T3"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleAirlineSection('baggage')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Baggage & Policy Defaults</p>
                      <p className="text-xs text-gray-500">Standard baggage allowances for itinerary templates.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${airlineSections.baggage ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {airlineSections.baggage ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Cabin Baggage Allowance</label>
                        <input
                          value={airlineForm.cabinBaggage}
                          onChange={(e) => setAirlineForm({ ...airlineForm, cabinBaggage: e.target.value })}
                          className={fieldClass()}
                          placeholder="7 kg"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Check-in Baggage Allowance</label>
                        <input
                          value={airlineForm.checkinBaggage}
                          onChange={(e) => setAirlineForm({ ...airlineForm, checkinBaggage: e.target.value })}
                          className={fieldClass()}
                          placeholder="30 kg"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Meal Included</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={airlineForm.mealIncluded === value}
                                onChange={() => setAirlineForm({ ...airlineForm, mealIncluded: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Excess Baggage Policy</label>
                        <textarea
                          value={airlineForm.excessPolicy}
                          onChange={(e) => setAirlineForm({ ...airlineForm, excessPolicy: e.target.value })}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Policy notes for extra baggage"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleAirlineSection('mapping')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Operational Mapping</p>
                      <p className="text-xs text-gray-500">Defaults used for booking and supplier workflows.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${airlineSections.mapping ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {airlineSections.mapping ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Booking Platform Used</label>
                        <select
                          value={airlineForm.bookingPlatform}
                          onChange={(e) => setAirlineForm({ ...airlineForm, bookingPlatform: e.target.value })}
                          className={fieldClass()}
                        >
                          <option value="">Select</option>
                          <option>GDS</option>
                          <option>Website</option>
                          <option>Aggregator</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Preferred Supplier (optional)</label>
                        <input
                          value={airlineForm.preferredSupplier}
                          onChange={(e) => setAirlineForm({ ...airlineForm, preferredSupplier: e.target.value })}
                          className={fieldClass()}
                          placeholder="Supplier or consolidator name"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleAirlineSection('notes')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Internal Notes</p>
                      <p className="text-xs text-gray-500">Agent-only notes for operational reference.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${airlineSections.notes ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {airlineSections.notes ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Reliability Rating</label>
                        <select
                          value={airlineForm.reliability}
                          onChange={(e) => setAirlineForm({ ...airlineForm, reliability: e.target.value })}
                          className={fieldClass()}
                        >
                          <option value="">Select</option>
                          <option>A+</option>
                          <option>A</option>
                          <option>B+</option>
                          <option>B</option>
                          <option>C</option>
                        </select>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Cancellation Notes</label>
                        <textarea
                          value={airlineForm.cancellationNotes}
                          onChange={(e) => setAirlineForm({ ...airlineForm, cancellationNotes: e.target.value })}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Internal cancellation guidance"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleAirlineCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAirlineSave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Airline
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Airline Master</h3>
                    <p className="text-xs text-gray-500">Manage airline details used in itineraries and vouchers.</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={airlineQuery}
                        onChange={(e) => setAirlineQuery(e.target.value)}
                        placeholder="Search airlines..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openAirlineCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {airlineRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No airlines yet. Use "Add New" to create your first airline.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          {dataState.airlines.columns.map((col) => (
                            <th
                              key={col.accessor}
                              className="px-4 py-3 text-left font-semibold"
                              style={col.width ? { width: col.width } : undefined}
                            >
                              {col.header}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {airlineRows.map((row) => (
                          <tr key={`${row.name}-${row.iata}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            {dataState.airlines.columns.map((col) => {
                              const value = row[col.accessor];
                              const display = Array.isArray(value) ? value.join(', ') : value ?? '-';
                              return (
                                <td key={`${row._rowIndex}-${col.accessor}`} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {display}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openAirlineEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : activeKey === 'hotels' ? (
            showHotelForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Hotel Master</h3>
                      <p className="text-xs text-gray-500">Manage hotels used across proposals, pricing, and vouchers.</p>
                    </div>
                    <button
                      onClick={() => setShowHotelForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleHotelSection('basic')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Basic Hotel Information</p>
                      <p className="text-xs text-gray-500">Core identity and contact details used in itineraries.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${hotelSections.basic ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {hotelSections.basic ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Hotel Name *</label>
                        <input
                          value={hotelForm.name}
                          onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
                          className={fieldClass(hotelErrors.name)}
                          placeholder="Hotel name"
                        />
                        {hotelErrors.name && <p className="text-xs text-red-600 mt-1">{hotelErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Brand / Chain</label>
                        <input
                          value={hotelForm.brand}
                          onChange={(e) => setHotelForm({ ...hotelForm, brand: e.target.value })}
                          className={fieldClass()}
                          placeholder="Brand or chain"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Star Rating *</label>
                        <select
                          value={hotelForm.starRating}
                          onChange={(e) => setHotelForm({ ...hotelForm, starRating: e.target.value })}
                          className={fieldClass(hotelErrors.starRating)}
                        >
                          <option value="">Select</option>
                          <option>5-Star</option>
                          <option>4-Star</option>
                          <option>3-Star</option>
                          <option>2-Star</option>
                          <option>1-Star</option>
                        </select>
                        {hotelErrors.starRating && <p className="text-xs text-red-600 mt-1">{hotelErrors.starRating}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Destination / City *</label>
                        <input
                          value={hotelForm.city}
                          onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
                          className={fieldClass(hotelErrors.city)}
                          placeholder="City"
                        />
                        {hotelErrors.city && <p className="text-xs text-red-600 mt-1">{hotelErrors.city}</p>}
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Full Address *</label>
                        <textarea
                          value={hotelForm.address}
                          onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
                          className={fieldClass(hotelErrors.address)}
                          rows={2}
                          placeholder="Street, locality, city, country"
                        />
                        {hotelErrors.address && <p className="text-xs text-red-600 mt-1">{hotelErrors.address}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Google Map Link</label>
                        <input
                          value={hotelForm.mapLink}
                          onChange={(e) => setHotelForm({ ...hotelForm, mapLink: e.target.value })}
                          className={fieldClass()}
                          placeholder="https://maps.google.com/..."
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Contact Email *</label>
                        <input
                          value={hotelForm.email}
                          onChange={(e) => setHotelForm({ ...hotelForm, email: e.target.value })}
                          className={fieldClass(hotelErrors.email)}
                          placeholder="reservations@hotel.com"
                        />
                        {hotelErrors.email && <p className="text-xs text-red-600 mt-1">{hotelErrors.email}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Contact Phone *</label>
                        <input
                          value={hotelForm.phone}
                          onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
                          className={fieldClass(hotelErrors.phone)}
                          placeholder="+1 555 000 1234"
                        />
                        {hotelErrors.phone && <p className="text-xs text-red-600 mt-1">{hotelErrors.phone}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Website URL</label>
                        <input
                          value={hotelForm.website}
                          onChange={(e) => setHotelForm({ ...hotelForm, website: e.target.value })}
                          className={fieldClass()}
                          placeholder="https://hotel.com"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleHotelSection('rooms')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Room Configuration</p>
                      <p className="text-xs text-gray-500">Define room types and capacity.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${hotelSections.rooms ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {hotelSections.rooms ? (
                    <div className="p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500">Add room types used for itinerary and proposal templates.</p>
                        <button
                          onClick={addRoomType}
                          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-orange-600 border border-orange-200 rounded-full hover:bg-orange-50"
                        >
                          <Plus size={14} /> Add Room Type
                        </button>
                      </div>
                      <div className="space-y-3">
                        {hotelForm.rooms.map((room, index) => (
                          <div key={`room-${index}`} className="border border-gray-200 rounded-lg p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold text-gray-800">Room Type {index + 1}</p>
                              {hotelForm.rooms.length > 1 && (
                                <button
                                  onClick={() => removeRoomType(index)}
                                  className="text-xs font-semibold text-gray-500 hover:text-red-600"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                              <div className="lg:col-span-2">
                                <label className="text-xs font-semibold text-gray-600">Room Type Name</label>
                                <input
                                  value={room.typeName}
                                  onChange={(e) => updateRoomType(index, 'typeName', e.target.value)}
                                  className={fieldClass()}
                                  placeholder="Deluxe Room"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-gray-600">Max Adults</label>
                                <input
                                  value={room.maxAdults}
                                  onChange={(e) => updateRoomType(index, 'maxAdults', e.target.value)}
                                  className={fieldClass()}
                                  placeholder="2"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-gray-600">Max Children</label>
                                <input
                                  value={room.maxChildren}
                                  onChange={(e) => updateRoomType(index, 'maxChildren', e.target.value)}
                                  className={fieldClass()}
                                  placeholder="1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-gray-600">Bed Type</label>
                                <input
                                  value={room.bedType}
                                  onChange={(e) => updateRoomType(index, 'bedType', e.target.value)}
                                  className={fieldClass()}
                                  placeholder="King / Twin"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-semibold text-gray-600">Room Size</label>
                                <input
                                  value={room.roomSize}
                                  onChange={(e) => updateRoomType(index, 'roomSize', e.target.value)}
                                  className={fieldClass()}
                                  placeholder="45 sqm"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleHotelSection('pricing')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Pricing Matrix</p>
                      <p className="text-xs text-gray-500">Spreadsheet-style pricing defaults for costing.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${hotelSections.pricing ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {hotelSections.pricing ? (
                    <div className="p-4 space-y-4">
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="grid grid-cols-2 bg-gray-50 text-xs uppercase text-gray-500">
                          <div className="px-3 py-2">Cost Type</div>
                          <div className="px-3 py-2 text-right">Amount</div>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {[
                            { label: 'Adult Cost per Night', key: 'adultCost' },
                            { label: 'Child With Bed Cost', key: 'childWithBed' },
                            { label: 'Child Without Bed Cost', key: 'childWithoutBed' },
                            { label: 'Extra Adult Cost', key: 'extraAdult' }
                          ].map((row) => (
                            <div key={row.key} className="grid grid-cols-2 items-center">
                              <div className="px-3 py-2 text-sm text-gray-700">{row.label}</div>
                              <div className="px-3 py-2 text-right">
                                <input
                                  value={hotelForm.pricing[row.key]}
                                  onChange={(e) => updateHotelPricing(row.key, e.target.value)}
                                  className="w-full max-w-[160px] ml-auto px-3 py-2 rounded-lg border border-gray-300 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-right"
                                  placeholder="0"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border border-gray-200 rounded-lg">
                        <div className="px-3 py-2 border-b border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
                          Meal Plan Prices
                        </div>
                        <div className="p-3 grid grid-cols-1 md:grid-cols-5 gap-3">
                          {[
                            { key: 'ro', label: 'RO' },
                            { key: 'bb', label: 'BB' },
                            { key: 'hb', label: 'HB' },
                            { key: 'fb', label: 'FB' },
                            { key: 'ai', label: 'AI' }
                          ].map((plan) => (
                            <div key={plan.key}>
                              <label className="text-xs font-semibold text-gray-600">{plan.label}</label>
                              <input
                                value={hotelForm.pricing.mealPlan[plan.key]}
                                onChange={(e) => updateMealPlanPrice(plan.key, e.target.value)}
                                className={fieldClass()}
                                placeholder="0"
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Tax Included</label>
                          <div className="mt-2 flex gap-3">
                            {['Yes', 'No'].map((value) => (
                              <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                  type="radio"
                                  checked={hotelForm.pricing.taxIncluded === value}
                                  onChange={() => updateHotelPricing('taxIncluded', value)}
                                  className="h-4 w-4 text-orange-600 border-gray-300"
                                />
                                {value}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Tax %</label>
                          <input
                            value={hotelForm.pricing.taxPercent}
                            onChange={(e) => updateHotelPricing('taxPercent', e.target.value)}
                            className={fieldClass(hotelErrors.taxPercent)}
                            placeholder="12"
                          />
                          {hotelErrors.taxPercent && <p className="text-xs text-red-600 mt-1">{hotelErrors.taxPercent}</p>}
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Peak Season Rate</label>
                          <input
                            value={hotelForm.pricing.peakSeasonRate}
                            onChange={(e) => updateHotelPricing('peakSeasonRate', e.target.value)}
                            className={fieldClass()}
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Off-Season Rate</label>
                          <input
                            value={hotelForm.pricing.offSeasonRate}
                            onChange={(e) => updateHotelPricing('offSeasonRate', e.target.value)}
                            className={fieldClass()}
                            placeholder="0"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Validity Start Date</label>
                          <input
                            type="date"
                            value={hotelForm.pricing.validFrom}
                            onChange={(e) => updateHotelPricing('validFrom', e.target.value)}
                            className={fieldClass()}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Validity End Date</label>
                          <input
                            type="date"
                            value={hotelForm.pricing.validTo}
                            onChange={(e) => updateHotelPricing('validTo', e.target.value)}
                            className={fieldClass()}
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleHotelSection('policies')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Hotel Policies</p>
                      <p className="text-xs text-gray-500">Operational policies shown on vouchers and proposals.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${hotelSections.policies ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {hotelSections.policies ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Check-in Time</label>
                        <input
                          type="time"
                          value={hotelForm.policies.checkIn}
                          onChange={(e) => updateHotelPolicy('checkIn', e.target.value)}
                          className={fieldClass()}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Check-out Time</label>
                        <input
                          type="time"
                          value={hotelForm.policies.checkOut}
                          onChange={(e) => updateHotelPolicy('checkOut', e.target.value)}
                          className={fieldClass()}
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Cancellation Policy</label>
                        <textarea
                          value={hotelForm.policies.cancellation}
                          onChange={(e) => updateHotelPolicy('cancellation', e.target.value)}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Cancellation terms"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Child Policy</label>
                        <textarea
                          value={hotelForm.policies.child}
                          onChange={(e) => updateHotelPolicy('child', e.target.value)}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Child policy"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Refund Policy</label>
                        <textarea
                          value={hotelForm.policies.refund}
                          onChange={(e) => updateHotelPolicy('refund', e.target.value)}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Refund policy"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleHotelSection('amenities')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Amenities & Media</p>
                      <p className="text-xs text-gray-500">Assets and features used in listings.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${hotelSections.amenities ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {hotelSections.amenities ? (
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Amenities</label>
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2 border border-gray-200 rounded-lg p-3">
                          {amenityOptions.map((amenity) => (
                            <label key={amenity} className="flex items-center gap-2 text-xs text-gray-700">
                              <input
                                type="checkbox"
                                checked={hotelForm.amenities.includes(amenity)}
                                onChange={() => toggleAmenity(amenity)}
                                className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                              />
                              {amenity}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Hotel Image Gallery</label>
                          <input
                            type="file"
                            multiple
                            onChange={(e) => handleHotelImagesChange(e.target.files)}
                            className="mt-2 w-full text-sm text-gray-600"
                          />
                          {hotelForm.hotelImages.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {hotelForm.hotelImages.map((file) => (
                                <span key={file} className="px-2 py-1 text-xs bg-gray-100 rounded-full text-gray-600">
                                  {file}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Room Images</label>
                          <input
                            type="file"
                            multiple
                            onChange={(e) => handleRoomImagesChange(e.target.files)}
                            className="mt-2 w-full text-sm text-gray-600"
                          />
                          {hotelForm.roomImages.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {hotelForm.roomImages.map((file) => (
                                <span key={file} className="px-2 py-1 text-xs bg-gray-100 rounded-full text-gray-600">
                                  {file}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Internal Notes</label>
                        <textarea
                          value={hotelForm.notes}
                          onChange={(e) => setHotelForm({ ...hotelForm, notes: e.target.value })}
                          className={fieldClass()}
                          rows={3}
                          placeholder="Internal notes for sales and operations"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleHotelCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleHotelSave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Hotel
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Hotel Master</h3>
                    <p className="text-xs text-gray-500">Manage hotels used in proposals, vouchers, and listings.</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={hotelQuery}
                        onChange={(e) => setHotelQuery(e.target.value)}
                        placeholder="Search hotels..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openHotelCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {hotelRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No hotels yet. Use "Add New" to create your first hotel.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          {dataState.hotels.columns.map((col) => (
                            <th
                              key={col.accessor}
                              className="px-4 py-3 text-left font-semibold"
                              style={col.width ? { width: col.width } : undefined}
                            >
                              {col.header}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {hotelRows.map((row) => (
                          <tr key={`${row.name}-${row.city}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            {dataState.hotels.columns.map((col) => {
                              const value = row[col.accessor];
                              const display = Array.isArray(value) ? value.join(', ') : value ?? '-';
                              return (
                                <td key={`${row._rowIndex}-${col.accessor}`} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {display}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openHotelEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : activeKey === 'roomTypes' ? (
            showRoomTypeForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Room Types Master</h3>
                      <p className="text-xs text-gray-500">Standard room definitions used across hotels.</p>
                    </div>
                    <button
                      onClick={() => setShowRoomTypeForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleRoomTypeSection('info')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Room Type Details</p>
                      <p className="text-xs text-gray-500">Core definition used in hotel room configurations.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${roomTypeSections.info ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {roomTypeSections.info ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Room Type Name *</label>
                        <input
                          value={roomTypeForm.name}
                          onChange={(e) => setRoomTypeForm({ ...roomTypeForm, name: e.target.value })}
                          className={fieldClass(roomTypeErrors.name)}
                          placeholder="Deluxe Room"
                        />
                        {roomTypeErrors.name && <p className="text-xs text-red-600 mt-1">{roomTypeErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Default Occupancy *</label>
                        <input
                          value={roomTypeForm.occupancy}
                          onChange={(e) => setRoomTypeForm({ ...roomTypeForm, occupancy: e.target.value })}
                          className={fieldClass(roomTypeErrors.occupancy)}
                          placeholder="2A+1C"
                        />
                        {roomTypeErrors.occupancy && <p className="text-xs text-red-600 mt-1">{roomTypeErrors.occupancy}</p>}
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Description</label>
                        <textarea
                          value={roomTypeForm.description}
                          onChange={(e) => setRoomTypeForm({ ...roomTypeForm, description: e.target.value })}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Short description used in proposals"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Typical Bed Type</label>
                        <input
                          value={roomTypeForm.bedType}
                          onChange={(e) => setRoomTypeForm({ ...roomTypeForm, bedType: e.target.value })}
                          className={fieldClass()}
                          placeholder="King / Twin"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-xs font-semibold text-gray-600">Notes</label>
                        <textarea
                          value={roomTypeForm.notes}
                          onChange={(e) => setRoomTypeForm({ ...roomTypeForm, notes: e.target.value })}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Internal notes"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleRoomTypeCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRoomTypeSave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Room Type
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Room Types Master</h3>
                    <p className="text-xs text-gray-500">Standard room types used across hotel configurations.</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={roomTypeQuery}
                        onChange={(e) => setRoomTypeQuery(e.target.value)}
                        placeholder="Search room types..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openRoomTypeCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {roomTypeRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No room types yet. Use "Add New" to create your first room type.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          {dataState.roomTypes.columns.map((col) => (
                            <th
                              key={col.accessor}
                              className="px-4 py-3 text-left font-semibold"
                              style={col.width ? { width: col.width } : undefined}
                            >
                              {col.header}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {roomTypeRows.map((row) => (
                          <tr key={`${row.name}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            {dataState.roomTypes.columns.map((col) => {
                              const value = row[col.accessor];
                              const display = Array.isArray(value) ? value.join(', ') : value ?? '-';
                              return (
                                <td key={`${row._rowIndex}-${col.accessor}`} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {display}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openRoomTypeEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : activeKey === 'activities' ? (
            showActivityForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Activities & Sightseeing Master</h3>
                      <p className="text-xs text-gray-500">Catalog used for itineraries, proposals, and vouchers.</p>
                    </div>
                    <button
                      onClick={() => setShowActivityForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleActivitySection('info')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Activity Info</p>
                      <p className="text-xs text-gray-500">Core details used in listings and itinerary segments.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${activitySections.info ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {activitySections.info ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Activity Name *</label>
                        <input
                          value={activityForm.name}
                          onChange={(e) => setActivityForm({ ...activityForm, name: e.target.value })}
                          className={fieldClass(activityErrors.name)}
                          placeholder="Eiffel Tower Skip-the-Line"
                        />
                        {activityErrors.name && <p className="text-xs text-red-600 mt-1">{activityErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Destination *</label>
                        <input
                          value={activityForm.destination}
                          onChange={(e) => setActivityForm({ ...activityForm, destination: e.target.value })}
                          className={fieldClass(activityErrors.destination)}
                          placeholder="Paris"
                        />
                        {activityErrors.destination && <p className="text-xs text-red-600 mt-1">{activityErrors.destination}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Category *</label>
                        <select
                          value={activityForm.category}
                          onChange={(e) => setActivityForm({ ...activityForm, category: e.target.value })}
                          className={fieldClass(activityErrors.category)}
                        >
                          <option value="">Select</option>
                          <option>Adventure</option>
                          <option>Cultural</option>
                          <option>Leisure</option>
                          <option>Cruise</option>
                          <option>Theme Park</option>
                        </select>
                        {activityErrors.category && <p className="text-xs text-red-600 mt-1">{activityErrors.category}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Duration *</label>
                        <input
                          value={activityForm.duration}
                          onChange={(e) => setActivityForm({ ...activityForm, duration: e.target.value })}
                          className={fieldClass(activityErrors.duration)}
                          placeholder="2 hrs"
                        />
                        {activityErrors.duration && <p className="text-xs text-red-600 mt-1">{activityErrors.duration}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Activity Type *</label>
                        <select
                          value={activityForm.activityType}
                          onChange={(e) => setActivityForm({ ...activityForm, activityType: e.target.value })}
                          className={fieldClass(activityErrors.activityType)}
                        >
                          <option value="">Select</option>
                          <option>Private</option>
                          <option>Shared</option>
                        </select>
                        {activityErrors.activityType && <p className="text-xs text-red-600 mt-1">{activityErrors.activityType}</p>}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleActivitySection('pricing')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Pricing</p>
                      <p className="text-xs text-gray-500">Default pricing for adults, children, and upgrades.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${activitySections.pricing ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {activitySections.pricing ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Adult Price</label>
                        <input
                          value={activityForm.adultPrice}
                          onChange={(e) => setActivityForm({ ...activityForm, adultPrice: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Child Price</label>
                        <input
                          value={activityForm.childPrice}
                          onChange={(e) => setActivityForm({ ...activityForm, childPrice: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Infant Price</label>
                        <input
                          value={activityForm.infantPrice}
                          onChange={(e) => setActivityForm({ ...activityForm, infantPrice: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Private Upgrade Cost</label>
                        <input
                          value={activityForm.privateUpgrade}
                          onChange={(e) => setActivityForm({ ...activityForm, privateUpgrade: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleActivitySection('operations')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Operational Details</p>
                      <p className="text-xs text-gray-500">Pickup, guide, and schedule defaults.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${activitySections.operations ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {activitySections.operations ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Time Slots</label>
                        <input
                          value={activityForm.timeSlots}
                          onChange={(e) => setActivityForm({ ...activityForm, timeSlots: e.target.value })}
                          className={fieldClass()}
                          placeholder="09:00, 13:00, 17:00"
                        />
                        <p className="text-xs text-gray-500 mt-1">Comma-separated slots.</p>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Language Options</label>
                        <input
                          value={activityForm.languages}
                          onChange={(e) => setActivityForm({ ...activityForm, languages: e.target.value })}
                          className={fieldClass()}
                          placeholder="English, Hindi, Arabic"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Pickup Included</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={activityForm.pickupIncluded === value}
                                onChange={() => setActivityForm({ ...activityForm, pickupIncluded: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Guide Included</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={activityForm.guideIncluded === value}
                                onChange={() => setActivityForm({ ...activityForm, guideIncluded: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleActivitySection('policies')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Policies & Content</p>
                      <p className="text-xs text-gray-500">Used in itinerary descriptions and operational guidance.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${activitySections.policies ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {activitySections.policies ? (
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Cancellation Policy</label>
                          <input
                            value={activityForm.cancellationPolicy}
                            onChange={(e) => setActivityForm({ ...activityForm, cancellationPolicy: e.target.value })}
                            className={fieldClass()}
                            placeholder="24 hrs before"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-600">Weather Dependent</label>
                          <div className="mt-2 flex gap-3">
                            {['Yes', 'No'].map((value) => (
                              <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                  type="radio"
                                  checked={activityForm.weatherDependent === value}
                                  onChange={() => setActivityForm({ ...activityForm, weatherDependent: value })}
                                  className="h-4 w-4 text-orange-600 border-gray-300"
                                />
                                {value}
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Description (for itinerary)</label>
                        <textarea
                          value={activityForm.description}
                          onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                          className={fieldClass()}
                          rows={3}
                          placeholder="Short description used in itineraries"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Image Gallery</label>
                        <input
                          type="file"
                          multiple
                          onChange={(e) => handleActivityImagesChange(e.target.files)}
                          className="mt-2 w-full text-sm text-gray-600"
                        />
                        {activityForm.images.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {activityForm.images.map((file) => (
                              <span key={file} className="px-2 py-1 text-xs bg-gray-100 rounded-full text-gray-600">
                                {file}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Internal Notes</label>
                        <textarea
                          value={activityForm.notes}
                          onChange={(e) => setActivityForm({ ...activityForm, notes: e.target.value })}
                          className={fieldClass()}
                          rows={2}
                          placeholder="Internal notes"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleActivityCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleActivitySave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Activity
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Activities & Sightseeing Master</h3>
                    <p className="text-xs text-gray-500">Manage activity listings used across itineraries.</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={activityQuery}
                        onChange={(e) => setActivityQuery(e.target.value)}
                        placeholder="Search activities..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openActivityCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {activityRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No activities yet. Use "Add New" to create your first activity.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          {dataState.activities.columns.map((col) => (
                            <th
                              key={col.accessor}
                              className="px-4 py-3 text-left font-semibold"
                              style={col.width ? { width: col.width } : undefined}
                            >
                              {col.header}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {activityRows.map((row) => (
                          <tr key={`${row.name}-${row.destination}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            {dataState.activities.columns.map((col) => {
                              const value = row[col.accessor];
                              const display = Array.isArray(value) ? value.join(', ') : value ?? '-';
                              return (
                                <td key={`${row._rowIndex}-${col.accessor}`} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {display}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openActivityEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : activeKey === 'transferTypes' ? (
            showTransferForm ? (
              <div className="space-y-4 relative">
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Transfer Types Master</h3>
                      <p className="text-xs text-gray-500">Standard transfers used across itineraries and operations.</p>
                    </div>
                    <button
                      onClick={() => setShowTransferForm(false)}
                      className="text-xs font-semibold text-gray-600 hover:text-gray-800"
                    >
                      Back to list
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleTransferSection('info')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Transfer Info</p>
                      <p className="text-xs text-gray-500">Vehicle and capacity details used in itineraries.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${transferSections.info ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {transferSections.info ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Transfer Name *</label>
                        <input
                          value={transferForm.name}
                          onChange={(e) => setTransferForm({ ...transferForm, name: e.target.value })}
                          className={fieldClass(transferErrors.name)}
                          placeholder="Sedan Airport Transfer"
                        />
                        {transferErrors.name && <p className="text-xs text-red-600 mt-1">{transferErrors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Vehicle Type *</label>
                        <input
                          value={transferForm.vehicleType}
                          onChange={(e) => setTransferForm({ ...transferForm, vehicleType: e.target.value })}
                          className={fieldClass(transferErrors.vehicleType)}
                          placeholder="Sedan / SUV / Van"
                        />
                        {transferErrors.vehicleType && <p className="text-xs text-red-600 mt-1">{transferErrors.vehicleType}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Passenger Capacity *</label>
                        <input
                          value={transferForm.passengerCapacity}
                          onChange={(e) => setTransferForm({ ...transferForm, passengerCapacity: e.target.value })}
                          className={fieldClass(transferErrors.passengerCapacity)}
                          placeholder="3"
                        />
                        {transferErrors.passengerCapacity && <p className="text-xs text-red-600 mt-1">{transferErrors.passengerCapacity}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Luggage Capacity</label>
                        <input
                          value={transferForm.luggageCapacity}
                          onChange={(e) => setTransferForm({ ...transferForm, luggageCapacity: e.target.value })}
                          className={fieldClass()}
                          placeholder="2"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Transfer Type *</label>
                        <select
                          value={transferForm.transferType}
                          onChange={(e) => setTransferForm({ ...transferForm, transferType: e.target.value })}
                          className={fieldClass(transferErrors.transferType)}
                        >
                          <option value="">Select</option>
                          <option>Airport</option>
                          <option>Intercity</option>
                          <option>Disposal</option>
                        </select>
                        {transferErrors.transferType && <p className="text-xs text-red-600 mt-1">{transferErrors.transferType}</p>}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleTransferSection('pricing')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Pricing</p>
                      <p className="text-xs text-gray-500">Default cost structure for transfer calculations.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${transferSections.pricing ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {transferSections.pricing ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Per Trip Cost</label>
                        <input
                          value={transferForm.perTripCost}
                          onChange={(e) => setTransferForm({ ...transferForm, perTripCost: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Per KM Cost</label>
                        <input
                          value={transferForm.perKmCost}
                          onChange={(e) => setTransferForm({ ...transferForm, perKmCost: e.target.value })}
                          className={fieldClass()}
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Waiting Charges</label>
                        <input
                          value={transferForm.waitingCharges}
                          onChange={(e) => setTransferForm({ ...transferForm, waitingCharges: e.target.value })}
                          className={fieldClass()}
                          placeholder="5/hr"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Night Charges</label>
                        <input
                          value={transferForm.nightCharges}
                          onChange={(e) => setTransferForm({ ...transferForm, nightCharges: e.target.value })}
                          className={fieldClass()}
                          placeholder="10"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                  <button
                    type="button"
                    onClick={() => toggleTransferSection('operational')}
                    className={sectionHeaderClass}
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Operational</p>
                      <p className="text-xs text-gray-500">Driver, AC, and toll defaults.</p>
                    </div>
                    <ChevronDown className={`h-4 w-4 transition-transform ${transferSections.operational ? 'rotate-0' : '-rotate-90'}`} />
                  </button>
                  {transferSections.operational ? (
                    <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Driver Included</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={transferForm.driverIncluded === value}
                                onChange={() => setTransferForm({ ...transferForm, driverIncluded: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">AC / Non-AC</label>
                        <div className="mt-2 flex gap-3">
                          {['AC', 'Non-AC'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={transferForm.acType === value}
                                onChange={() => setTransferForm({ ...transferForm, acType: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600">Toll / Parking Included</label>
                        <div className="mt-2 flex gap-3">
                          {['Yes', 'No'].map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                              <input
                                type="radio"
                                checked={transferForm.tollIncluded === value}
                                onChange={() => setTransferForm({ ...transferForm, tollIncluded: value })}
                                className="h-4 w-4 text-orange-600 border-gray-300"
                              />
                              {value}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="sticky bottom-4 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 flex items-center justify-end gap-2">
                  <button
                    onClick={handleTransferCancel}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleTransferSave}
                    className="px-4 py-2 rounded-lg bg-orange-600 text-white text-sm font-semibold hover:bg-orange-700"
                  >
                    Save Transfer Type
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-100">
                  <div className="flex flex-col">
                    <h3 className="text-base font-semibold text-gray-900">Transfer Types Master</h3>
                    <p className="text-xs text-gray-500">Manage airport, intercity, and disposal transfers.</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                      <input
                        value={transferQuery}
                        onChange={(e) => setTransferQuery(e.target.value)}
                        placeholder="Search transfer types..."
                        className="pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-slate-50"
                      />
                    </div>
                    <button
                      onClick={openTransferCreate}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white text-sm font-semibold rounded-lg shadow-sm hover:bg-primary-600"
                    >
                      <Plus size={16} /> Add New
                    </button>
                  </div>
                </div>
                {transferRows.length === 0 ? (
                  <div className="px-4 py-6 text-sm text-gray-500">
                    No transfer types yet. Use "Add New" to create your first transfer type.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                        <tr>
                          {dataState.transferTypes.columns.map((col) => (
                            <th
                              key={col.accessor}
                              className="px-4 py-3 text-left font-semibold"
                              style={col.width ? { width: col.width } : undefined}
                            >
                              {col.header}
                            </th>
                          ))}
                          <th className="px-4 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {transferRows.map((row) => (
                          <tr key={`${row.name}-${row.transferType}-${row._rowIndex}`} className="hover:bg-orange-50/30">
                            {dataState.transferTypes.columns.map((col) => {
                              const value = row[col.accessor];
                              const display = Array.isArray(value) ? value.join(', ') : value ?? '-';
                              return (
                                <td key={`${row._rowIndex}-${col.accessor}`} className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {display}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => openTransferEdit(row, row._rowIndex)}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full hover:bg-orange-50 text-gray-500 hover:text-orange-600"
                              >
                                <Pencil size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          ) : (
            <>
              {active && (
                <MasterTable
                  title={active.title}
                  description={active.description}
                  columns={active.columns}
                  data={active.rows}
                  onAdd={handleAdd}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}

          {activeKey === 'hotels' && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">Bulk Upload</p>
                <p className="text-xs text-gray-500">Upload hotel inventory via CSV to keep records in sync.</p>
              </div>
              <button className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2">
                <Utensils size={16} className="text-primary-500" /> Upload CSV
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MasterSettings;
