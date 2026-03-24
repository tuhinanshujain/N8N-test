import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '../../Icons';
import { CLIENTS, CLIENT_TRAVELS, CLIENT_INVOICES } from '../../../../mockClients';
import { ProposalsTab } from '../../enquiry/components/ProposalsTab';
import { DocumentsTab } from '../../enquiry/components/DocumentsTab';
import { CommunicationTab } from '../../enquiry/components/CommunicationTab';
import { TasksTab } from '../../enquiry/components/TasksTab';
import { HistoryTab } from '../../enquiry/components/HistoryTab';
import { clientApi } from '../client.api';
import { ActionMenu, Button, Card } from '@travnet/ui';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  location?: string;
  status: string;
  totalSpend?: string | number;
  tripsCount?: number;
  owner?: string;
  company?: string;
}

interface TravelRecord {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  amount: number;
  rating: number;
  status: string;
  reference: string;
}

interface Invoice {
  id: string;
  clientName: string;
  title: string;
  status: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  itemsCount: number;
}

type ClientStatus = Client['status'] | 'VIP' | 'Inactive' | 'Blocked';

const STATUS_TONE: Record<ClientStatus, string> = {
  Active: 'bg-green-50 text-green-700 border-green-100',
  Prospect: 'bg-blue-50 text-blue-700 border-blue-100',
  Churned: 'bg-gray-50 text-gray-600 border-gray-200',
  VIP: 'bg-amber-50 text-amber-700 border-amber-100',
  Inactive: 'bg-gray-50 text-gray-600 border-gray-200',
  Blocked: 'bg-red-50 text-red-700 border-red-100'
};

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

const FALLBACK_CLIENTS = [
  { id: 'CL-10201', name: 'Sarah Johnson', email: 'sarah.johnson@email.com', phone: '+1 (555) 123-4567', location: 'Paris, France', status: 'VIP', revenue: 'â‚¹12,400', trips: 3, owner: 'Lisa Brown' },
  { id: 'CL-10202', name: 'David Wilson', email: 'david.wilson@email.com', phone: '+44 7700 900077', location: 'London, UK', status: 'Active', revenue: 'â‚¹9,800', trips: 2, owner: 'Alex Morgan' },
  { id: 'CL-10203', name: 'Priya Patel', email: 'priya.p@gmail.com', phone: '+91 98989 89898', location: 'Dubai, UAE', status: 'VIP', revenue: 'â‚¹18,600', trips: 4, owner: 'Sarah Jenkins' },
  { id: 'CL-10204', name: 'Michael Brown', email: 'michael.brown@email.com', phone: '+1 555 7788', location: 'New York, USA', status: 'Prospect', revenue: 'â‚¹4,200', trips: 1, owner: 'John Doe' },
  { id: 'CL-10205', name: 'Aisha Khan', email: 'aisha.khan@email.com', phone: '+971 50 123 4567', location: 'Abu Dhabi, UAE', status: 'Active', revenue: 'â‚¹22,300', trips: 5, owner: 'Mike Ross' }
];

const mockClientEnquiries = [
  { id: 'ENQ-1023', destination: 'Bali, Indonesia', dates: '15 Mar - 22 Mar 2025', pax: '2A + 1C', budget: 'â‚¹5,000 - â‚¹7,000', status: 'In Progress', agent: 'Alex Morgan', updated: '15 Oct 2025', source: 'WhatsApp', confirmed: true },
  { id: 'ENQ-1023-1', destination: 'Dubai, UAE', dates: '10 May - 15 May 2025', pax: '4A', budget: 'â‚¹6,500', status: 'New', agent: 'Sarah Jenkins', updated: '20 Oct 2025', source: 'Website', confirmed: false },
  { id: 'ENQ-1024', destination: 'London, UK', dates: '20 Dec - 27 Dec 2025', pax: '2A', budget: 'â‚¹4,800', status: 'Quotation Sent', agent: 'John Doe', updated: '12 Oct 2025', source: 'Referral', confirmed: false }
];

const mockPayments = [
  { id: 'PAY-001', date: '12 Jan 2025', reference: 'TX-55421', description: 'Deposit for Bali trip', amount: '$2,500', status: 'Paid', method: 'Card' },
  { id: 'PAY-002', date: '05 Feb 2025', reference: 'TX-55890', description: 'Part payment for Tokyo', amount: '$1,200', status: 'Pending', method: 'Wire' },
  { id: 'PAY-003', date: '10 Mar 2025', reference: 'TX-56001', description: 'Balance for Santorini', amount: '$2,100', status: 'Paid', method: 'Card' }
];

const mockActivity = [
  { id: 'ACT-01', time: '15 Oct 2025, 10:00 AM', actor: 'Alex Morgan', action: 'Follow-up scheduled with client', type: 'Call' },
  { id: 'ACT-02', time: '14 Oct 2025, 04:30 PM', actor: 'Alex Morgan', action: 'Proposal sent for Bali Adventure package', type: 'Email' },
  { id: 'ACT-03', time: '12 Oct 2025, 11:00 AM', actor: 'Sarah Jenkins', action: 'Call logged: client prefers private pool villa', type: 'Call' },
  { id: 'ACT-04', time: '10 Oct 2025, 09:15 AM', actor: 'System', action: 'Enquiry ENQ-1023 created from WhatsApp', type: 'System' }
];

const mockOperations = [
  { id: 'OP-01', title: 'Ticketing', status: 'In Progress', owner: 'Alex', due: '18 Oct 2025' },
  { id: 'OP-02', title: 'Visa Processing', status: 'Pending', owner: 'Sarah', due: '20 Oct 2025' },
  { id: 'OP-03', title: 'Hotel Confirmation', status: 'Done', owner: 'John', due: '15 Oct 2025' },
  { id: 'OP-04', title: 'Insurance', status: 'Pending', owner: 'Alex', due: '22 Oct 2025' }
];

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

export const ClientDetail: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'proposals' | 'documents' | 'communication' | 'tasks' | 'history' | 'payments' | 'invoices' | 'profit' | 'operations'
  >('overview');

  const fallbackClient = useMemo(() => FALLBACK_CLIENTS.find((c) => c.id === clientId), [clientId]);

  const { data: apiClient } = useQuery({
    queryKey: ['clients', 'detail', clientId],
    enabled: !!clientId,
    queryFn: async () => {
      if (!clientId) return null;
      try {
        const res = await clientApi.getClientById(clientId);
        return res as any;
      } catch {
        return null;
      }
    },
    staleTime: 1000 * 60,
  });

  const client: Client | undefined = useMemo(() => {
    if (apiClient) {
      const normalized: Client = {
        id: apiClient.id ?? clientId ?? 'CL-UNKNOWN',
        name: apiClient.name ?? apiClient.fullName ?? 'Client',
        email: apiClient.email ?? '',
        phone: apiClient.phone ?? '',
        location: apiClient.location ?? '',
        status: (apiClient.status as ClientStatus) ?? 'Active',
        totalSpend: apiClient.totalSpend ?? apiClient.revenue ?? '₹0',
        tripsCount: apiClient.tripsCount ?? apiClient.trips ?? 0,
        owner: apiClient.owner ?? apiClient.assignedTo ?? 'Unassigned',
        company: (apiClient as any).company,
      } as Client;
      return normalized;
    }

    const match = CLIENTS.find((c) => c.id === clientId);
    if (match) return match;
    if (fallbackClient) {
      return {
        id: fallbackClient.id,
        name: fallbackClient.name,
        email: fallbackClient.email,
        phone: fallbackClient.phone,
        location: fallbackClient.location,
        status: fallbackClient.status as ClientStatus,
        totalSpend: fallbackClient.revenue,
        tripsCount: fallbackClient.trips,
        owner: fallbackClient.owner,
      } as Client;
    }
    return undefined;
  }, [apiClient, clientId, fallbackClient]);

  const travels: TravelRecord[] = useMemo(() => {
    if (!clientId) return [];
    if (CLIENT_TRAVELS[clientId]) return CLIENT_TRAVELS[clientId] as unknown as TravelRecord[];
    if (fallbackClient) {
      return [
        {
          id: `${fallbackClient.id}-TRIP-1`,
          destination: fallbackClient.location || 'Upcoming trip',
          startDate: '01 Jan 2025',
          endDate: '07 Jan 2025',
          travelers: 2,
          amount: parseInt((fallbackClient.revenue || '').replace(/[^0-9]/g, ''), 10) || 0,
          rating: 4.6,
          status: 'Upcoming',
          reference: `${fallbackClient.id}-REF-1`
        }
      ];
    }
    return [];
  }, [clientId, fallbackClient]);

  const invoices: Invoice[] = useMemo(() => {
    if (clientId && CLIENT_INVOICES[clientId]) return CLIENT_INVOICES[clientId];
    return [
      { id: 'INV-2025-001', clientName: client?.name || 'Client', title: 'Sample Package', status: 'Paid', issueDate: 'Jan 10, 2025', dueDate: 'Jan 25, 2025', amount: 4500, itemsCount: 8 },
      { id: 'INV-2025-002', clientName: client?.name || 'Client', title: 'Tokyo Cultural Experience', status: 'Pending', issueDate: 'Jan 15, 2025', dueDate: 'Feb 15, 2025', amount: 6200, itemsCount: 12 },
      { id: 'INV-2025-003', clientName: client?.name || 'Client', title: 'London Business Travel', status: 'Overdue', issueDate: 'Dec 20, 2024', dueDate: 'Jan 20, 2025', amount: 3800, itemsCount: 6 }
    ];
  }, [clientId, client?.name]);

  if (!client) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F7F7F7]">
        <Card unstyled className={`${cardClass} p-10 max-w-lg text-center space-y-4`}>
          <div className="mx-auto w-12 h-12 rounded-full bg-orange-50 text-primary-600 flex items-center justify-center">
            <Icons.Warning size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Client not found</h2>
          <p className="text-gray-600">The client you&apos;re looking for does not exist or has been removed.</p>
          <Button
            onClick={() => navigate('/admin/clients')}
            className="px-5 py-2 bg-primary-500 text-white rounded-lg font-semibold shadow-sm hover:bg-primary-600 transition-colors"
            unstyled
          >
            Back to Clients
          </Button>
        </Card>
      </div>
    );
  }

  const statusTone = STATUS_TONE[client.status as ClientStatus] || 'bg-gray-50 text-gray-700 border-gray-200';

  const handleNewEnquiry = () => navigate('/admin/enquiries/new');
  const handleViewEnquiry = (id: string) => navigate(`/admin/enquiries/${encodeURIComponent(id)}`);
  const primaryEnquiryId = mockClientEnquiries[0]?.id || 'ENQ-0000';
  const primaryEnquiry = mockClientEnquiries[0];
  const parsePax = (pax?: string) => {
    if (!pax) return { adults: 2, children: 0, infants: 0 };
    const adults = parseInt((pax.match(/(\d+)A/) || [])[1] || '0', 10) || 0;
    const children = parseInt((pax.match(/(\d+)C/) || [])[1] || '0', 10) || 0;
    const infants = parseInt((pax.match(/(\d+)I/) || [])[1] || '0', 10) || 0;
    return { adults: adults || 2, children, infants };
  };
  const paxCounts = parsePax(primaryEnquiry?.pax);
  const preferredDestinations =
    primaryEnquiry?.destination?.split(',').map((d) => d.trim()).filter(Boolean) || ['Bali', 'Ubud', 'Nusa Dua'];
  const travelWindow = primaryEnquiry?.dates || '-';
  const formatBudget = (value?: string | number) => {
    if (value === null || value === undefined || value === '') return '-';
    const trimmed = String(value).trim();
    if (/^[₹$€ƒ]/.test(trimmed)) return trimmed;
    if (trimmed.startsWith('₹')) return trimmed;
    return `₹${trimmed}`;
  };
  const clientOverview = {
    travelType: 'Leisure',
    tripType: 'Family',
    budget: primaryEnquiry?.budget || client.totalSpend || '₹1,20,000',
    budgetCurrency: 'INR',
    budgetType: 'Total',
    pax: paxCounts,
    preferredDestinations,
    travelDates: travelWindow,
    nights: undefined as number | undefined,
    days: undefined as number | undefined,
    preferredServices: ['Hotel', 'Flight'],
    hotelStarRating: '4-Star',
    mealPlan: 'Breakfast Only',
    roomType: 'Double',
    visaAssistance: true,
    specialRequests:
      'Prefers premium hotels near city center. Vegetarian meal preference for flights. Interested in cultural activities and small group tours.',
    leadSource: primaryEnquiry?.source || 'Website',
    referralAgent: primaryEnquiry?.agent || client.owner || 'Unassigned',
    campaignName: 'Website Retargeting',
    marketingConsent: true,
    utmSource: 'website',
    utmMedium: 'organic',
    utmCampaign: 'travnet-crm',
    status: primaryEnquiry?.status || client.status,
    priority: 'High',
    assignedTo: client.owner || 'Unassigned',
    createdDate: primaryEnquiry?.updated || '10 Oct 2025',
    followUpDate: '15 Oct 2025, 10:00 AM',
    clientType: 'Individual',
    internalNotes:
      'Prefers premium hotels near city center. Vegetarian meal preference for flights. Interested in cultural activities and small group tours.',
    tags: ['High Value', 'Website']
  };

  return (
    <div className="flex h-full bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] min-w-[260px] border-r border-gray-200 bg-white/95 backdrop-blur flex flex-col h-full overflow-y-auto z-10 relative shadow-md">
        <div className="p-6 text-center border-b border-gray-100 bg-gradient-to-b from-orange-50/80 to-white">
          <div className="w-16 h-16 bg-orange-100 text-primary-600 rounded-full mx-auto flex items-center justify-center text-xl font-bold mb-3 shadow-sm">
            {getInitials(client.name)}
          </div>
          <h2 className="text-lg font-bold text-gray-900 leading-tight">{client.name}</h2>
          {client.company && <p className="text-sm text-gray-500 mt-1">{client.company}</p>}
          <span className={`inline-flex mt-3 px-3 py-1 rounded-full text-xs font-semibold border ${statusTone}`}>{client.status}</span>

          <div className="mt-5 grid grid-cols-4 gap-2">
            <button className="p-2 rounded-lg bg-white border border-gray-200 hover:border-primary-200 text-gray-600 hover:text-primary-600 hover:bg-orange-50 transition-all flex justify-center" title="Call">
              <Icons.Phone size={16} />
            </button>
            <button className="p-2 rounded-lg bg-white border border-gray-200 hover:border-green-200 text-gray-600 hover:text-green-600 hover:bg-green-50 transition-all flex justify-center" title="WhatsApp">
              <Icons.WhatsApp size={16} />
            </button>
            <button className="p-2 rounded-lg bg-white border border-gray-200 hover:border-blue-200 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all flex justify-center" title="Email">
              <Icons.Email size={16} />
            </button>
            <button onClick={() => setActiveTab('tasks')} className="p-2 rounded-lg bg-white border border-gray-200 hover:border-purple-200 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-all flex justify-center" title="Tasks">
              <Icons.Task size={16} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Icons.Phone size={14} className="text-gray-400" />
                <span>{client.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Icons.Email size={14} className="text-gray-400" />
                <span className="break-all">{client.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-700">
                <Icons.Map size={14} className="text-gray-400" />
                <span>{client.location || 'â€”'}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              <Card unstyled className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase mb-1">Total Trips</p>
                <p className="text-xl font-bold text-gray-900">{client.tripsCount ?? 0}</p>
              </Card>
              <Card unstyled className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase mb-1">Total Spend</p>
                <p className="text-xl font-bold text-gray-900">{String(client.totalSpend ?? '')}</p>
              </Card>
              <Card unstyled className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase mb-1">Owner</p>
                <p className="text-sm font-semibold text-gray-900">{client.owner || 'Unassigned'}</p>
              </Card>
              <Card unstyled className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase mb-1">Last Contact</p>
                <p className="text-sm font-semibold text-gray-900">15 Oct 2025</p>
              </Card>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              onClick={handleNewEnquiry}
              className="w-full flex items-center justify-center gap-2 bg-primary-500 text-white font-semibold py-2.5 rounded-lg shadow-sm hover:bg-primary-600 transition-colors"
              unstyled
            >
              <Icons.Plus size={16} /> New Enquiry
            </Button>
            <Button
              className="w-full flex items-center justify-center gap-2 bg-white text-primary-600 font-semibold py-2.5 rounded-lg border border-primary-200 hover:bg-orange-50 transition-colors"
              unstyled
            >
              <Icons.Task size={16} /> Add Follow-Up
            </Button>
          </div>

          <div>
            <Card unstyled className="p-3 rounded-xl border border-gray-100 bg-white">
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-gray-600">Engagement</span>
                <span className="text-primary-600 font-bold">68%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 w-[68%] rounded-full"></div>
              </div>
            </Card>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#F7F7F7] relative z-0">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur border border-gray-200 rounded-2xl mx-4 mt-4 px-8 py-5 shrink-0 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
            <button onClick={() => navigate('/admin/clients')} className="hover:text-primary-500 flex items-center gap-1 font-medium">
              <Icons.Back size={14} /> Clients
            </button>
            <span>/</span>
            <span className="text-gray-900 font-semibold">{client.name}</span>
          </div>

          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{client.name}</h1>
              <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${statusTone}`}>{client.status}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <Button
                onClick={handleNewEnquiry}
                className="inline-flex items-center gap-2 px-3 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 transition-colors"
                unstyled
              >
                <Icons.Plus size={16} /> New Enquiry
              </Button>
              <Button
                onClick={() => setActiveTab('tasks')}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-primary-200 text-primary-600 rounded-lg text-sm font-semibold hover:bg-orange-50 transition-colors"
                unstyled
              >
                <Icons.Task size={16} /> Add Follow-Up
              </Button>
              <Button
                onClick={() => setActiveTab('documents')}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors"
                unstyled
              >
                <Icons.FileText size={16} /> Add Document
              </Button>
              <Button
                onClick={() => setActiveTab('communication')}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors"
                unstyled
              >
                <Icons.WhatsApp size={16} /> Send WhatsApp
              </Button>
              <Button
                onClick={() => setActiveTab('communication')}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors"
                unstyled
              >
                <Icons.Email size={16} /> Send Email
              </Button>
              <Button
                onClick={() => setActiveTab('history')}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors"
                unstyled
              >
                <Icons.Close size={16} /> Close Client
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6 border-b border-gray-100 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Switch Enquiry:</span>
            {mockClientEnquiries.map((enq) => (
              <button
                key={enq.id}
                onClick={() => handleViewEnquiry(enq.id)}
                className={`text-sm font-medium px-3 py-1 rounded-md transition-all flex items-center gap-2 border ${
                  enq.confirmed
                    ? 'bg-green-50 text-green-700 border-green-100 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
                title={enq.confirmed ? 'Confirmed itinerary' : 'View enquiry'}
              >
                {enq.confirmed && (
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-green-500 text-white text-[11px] font-extrabold">
                    C
                  </span>
                )}
                <span>{enq.id}</span>
              </button>
            ))}
            <button
              onClick={handleNewEnquiry}
              className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700 px-2 py-1 transition-colors bg-orange-50/70 rounded hover:bg-orange-100"
            >
              <Icons.Plus size={14} /> New
            </button>
          </div>

          <div className="flex items-center gap-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'proposals', label: 'Proposals & Itineraries' },
              { id: 'documents', label: 'Documents' },
              { id: 'communication', label: 'Communication' },
              { id: 'tasks', label: 'Tasks' },
              { id: 'history', label: 'History' },
              { id: 'payments', label: 'Payments' },
              { id: 'invoices', label: 'Invoices' },
              { id: 'profit', label: 'Profit & Loss' },
              { id: 'operations', label: 'Operations' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`pb-3 text-sm font-medium transition-all relative ${
                  activeTab === tab.id ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full"></span>}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-3 gap-8 h-full">
              <div className="col-span-2 space-y-6">
                <Card unstyled className={`${cardClass} p-6`}>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Travel Information</h3>
                    <button className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors">
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Travel Type</label>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        <Icons.Plane size={16} className="text-gray-400" /> {clientOverview.travelType}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Trip Type</label>
                      <div className="font-medium text-gray-900">{clientOverview.tripType}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Budget</label>
                      <div className="font-medium text-gray-900 text-lg">{formatBudget(clientOverview.budget)}</div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        {clientOverview.budgetCurrency} {clientOverview.budgetType ? `- ${clientOverview.budgetType}` : ''}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Passengers</label>
                      <div className="font-medium text-gray-900">
                        {clientOverview.pax.adults} Adults, {clientOverview.pax.children} Children{clientOverview.pax.infants ? `, ${clientOverview.pax.infants} Infants` : ''}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Preferred Destinations</label>
                      <div className="flex gap-2 flex-wrap">
                        {clientOverview.preferredDestinations.map((d) => (
                          <span key={d} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100">{d}</span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Travel Dates</label>
                      <div className="font-medium text-gray-900">{clientOverview.travelDates}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Duration</label>
                      <div className="font-medium text-gray-900">
                        {clientOverview.nights ? `${clientOverview.nights} Nights` : '-'}
                        {clientOverview.days ? ` / ${clientOverview.days} Days` : ''}
                      </div>
                    </div>
                  </div>
                </Card>

                <div className={`${cardClass} p-6`}>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Preferences & Special Requests</h3>
                    <button className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors">
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Preferred Services</label>
                      <div className="flex flex-wrap gap-2">
                        {clientOverview.preferredServices.map((req) => (
                          <span key={req} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium border border-gray-200 flex items-center gap-1">
                            {req === 'Flight' && <Icons.Plane size={12} />}
                            {req === 'Hotel' && <Icons.Hotel size={12} />}
                            {req}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Hotel Star Rating</label>
                      <div className="font-medium text-gray-900">{clientOverview.hotelStarRating}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Meal Plan</label>
                      <div className="font-medium text-gray-900">{clientOverview.mealPlan}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Room Type</label>
                      <div className="font-medium text-gray-900">{clientOverview.roomType}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Visa Assistance</label>
                      <div className="font-medium text-gray-900">{clientOverview.visaAssistance ? 'Required' : 'Not Required'}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Special Requests</label>
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed">
                        {clientOverview.specialRequests}
                      </p>
                    </div>
                  </div>
                </div>

                <div className={`${cardClass} p-6`}>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Lead Source & Marketing</h3>
                    <button className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors">
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Lead Source</label>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        {clientOverview.leadSource === 'WhatsApp' ? (
                          <Icons.WhatsApp size={16} className="text-green-500" />
                        ) : (
                          <Icons.Globe size={16} className="text-blue-500" />
                        )}
                        {clientOverview.leadSource}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Referral Agent</label>
                      <div className="font-medium text-gray-900">{clientOverview.referralAgent}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Campaign Name / ID</label>
                      <div className="font-medium text-gray-900">{clientOverview.campaignName}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Marketing Consent</label>
                      <div className="font-medium text-gray-900">{clientOverview.marketingConsent ? 'Yes' : 'No'}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">UTM Parameters</label>
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Source</p>
                          <p className="font-medium text-gray-900">{clientOverview.utmSource}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Medium</p>
                          <p className="font-medium text-gray-900">{clientOverview.utmMedium}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Campaign</p>
                          <p className="font-medium text-gray-900">{clientOverview.utmCampaign}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`${cardClass} p-6`}>
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Internal Tracking & Assignment</h3>
                    <button className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors">
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Status</label>
                      <div className="font-medium text-gray-900 bg-gray-50 px-3 py-1.5 rounded-lg inline-block border border-gray-100">{clientOverview.status}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Priority</label>
                      <div className="font-medium text-orange-600 flex items-center gap-1">
                        <Icons.Flag size={14} fill="currentColor" /> {clientOverview.priority}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Assigned To</label>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold">
                          {getInitials(clientOverview.assignedTo)}
                        </div>
                        <span className="font-medium text-gray-900">{clientOverview.assignedTo}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Created</label>
                      <div className="font-medium text-gray-900">{clientOverview.createdDate}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Follow-up Date</label>
                      <div className="font-medium text-gray-900">{clientOverview.followUpDate}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Type</label>
                      <div className="font-medium text-gray-900">{clientOverview.clientType}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Internal Notes</label>
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed">
                        {clientOverview.internalNotes}
                      </p>
                    </div>
                    {clientOverview.tags?.length ? (
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Tags</label>
                        <div className="flex flex-wrap gap-2">
                          {clientOverview.tags.map((t) => (
                            <span key={t} className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100 text-xs font-semibold">{t}</span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="col-span-1">
                <div className={`${cardClass} p-6 h-full flex flex-col`}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-base font-bold text-gray-900">Activity & Timeline</h3>
                    <button className="text-xs font-bold text-primary-600 hover:text-white hover:bg-primary-600 border border-primary-200 bg-orange-50 px-3 py-1.5 rounded-lg transition-all">
                      + Add Follow-up
                    </button>
                  </div>
                  <div className="mb-6 p-4 bg-orange-50 rounded-xl border border-orange-100 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white rounded-full text-orange-500 shadow-sm shrink-0">
                        <Icons.Clock size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-orange-800 uppercase mb-1">Next Action</p>
                        <p className="text-sm font-bold text-gray-900">{clientOverview.followUpDate}</p>
                        <p className="text-sm text-gray-600 mt-1">Call client to discuss proposal details.</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                    {mockActivity.map((item, index) => (
                      <div key={item.id} className="relative pl-10">
                        {index !== mockActivity.length - 1 && <span className="absolute left-[15px] top-7 bottom-0 w-px bg-gray-200" />}
                        <div className="absolute left-0 top-1">
                          <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm text-primary-600">
                            <Icons.Clock size={16} />
                          </div>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                          <p className="text-sm font-semibold text-gray-900">{item.action}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {item.time} - {item.actor}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'proposals' && (
            <ProposalsTab enquiryId={primaryEnquiryId} clientName={client.name} primaryEmail={client.email} />
          )}

          {activeTab === 'documents' && <DocumentsTab />}

          {activeTab === 'communication' && <CommunicationTab />}

          {activeTab === 'tasks' && <TasksTab enquiryId={primaryEnquiryId} clientName={client.name} />}

          {activeTab === 'history' && <HistoryTab />}

          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Total Invoiced', value: '$12,300', tone: 'bg-green-50 text-green-700 border-green-100', icon: Icons.DollarSign },
                  { label: 'Total Paid', value: '$8,700', tone: 'bg-blue-50 text-blue-800 border-blue-100', icon: Icons.CheckCircle },
                  { label: 'Outstanding', value: '$3,800', tone: 'bg-amber-50 text-amber-800 border-amber-100', icon: Icons.Warning },
                  { label: 'Refunds', value: '$0', tone: 'bg-red-50 text-red-800 border-red-100', icon: Icons.ArrowRightLeft }
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className={`${cardClass} p-4 ${card.tone}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="p-2 rounded-full bg-white/70 border border-white text-inherit shadow-sm">
                          <Icon size={16} />
                        </span>
                        <p className="text-xs font-semibold text-gray-600 uppercase">{card.label}</p>
                      </div>
                      <p className="text-xl font-bold text-gray-900">{card.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className={`${cardClass} p-6`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-full bg-orange-50 border border-orange-100 text-primary-600 shadow-sm">
                      <Icons.DollarSign size={16} />
                    </span>
                    <h3 className="text-base font-bold text-gray-900">Payments & Revenue</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1.5 bg-white border border-primary-200 text-primary-600 rounded-lg text-xs font-semibold hover:bg-orange-50">
                      Export
                    </button>
                    <button className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600">
                      Add Payment
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-xs text-gray-500 uppercase bg-gray-50">
                        <th className="px-3 py-3 text-left font-semibold">Date</th>
                        <th className="px-3 py-3 text-left font-semibold">Reference</th>
                        <th className="px-3 py-3 text-left font-semibold">Description</th>
                        <th className="px-3 py-3 text-left font-semibold">Amount</th>
                        <th className="px-3 py-3 text-left font-semibold">Status</th>
                        <th className="px-3 py-3 text-left font-semibold">Method</th>
                        <th className="px-3 py-3 text-left font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {mockPayments.map((pay) => (
                        <tr key={pay.id} className="hover:bg-orange-50/40 transition-colors">
                          <td className="px-3 py-3 text-gray-900">{pay.date}</td>
                          <td className="px-3 py-3 text-primary-600 font-semibold">{pay.reference}</td>
                          <td className="px-3 py-3 text-gray-700">{pay.description}</td>
                          <td className="px-3 py-3 text-gray-900 font-semibold">{pay.amount}</td>
                          <td className="px-3 py-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                pay.status === 'Paid'
                                  ? 'bg-green-50 text-green-700 border-green-100'
                                  : pay.status === 'Pending'
                                  ? 'bg-amber-50 text-amber-700 border-amber-100'
                                  : 'bg-red-50 text-red-700 border-red-100'
                              }`}
                            >
                              {pay.status}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-gray-900">{pay.method}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">View Receipt</button>
                              <ActionMenu
                                actions={[
                                  { label: 'Send receipt', onSelect: () => undefined },
                                  { label: 'Refund', onSelect: () => undefined, tone: 'danger' }
                                ]}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Paid', value: '$12,300', tone: 'bg-green-50 text-green-700 border-green-100', icon: Icons.CheckCircle },
                  { label: 'Pending', value: '$10,400', tone: 'bg-amber-50 text-amber-700 border-amber-100', icon: Icons.Clock },
                  { label: 'Overdue', value: '$3,800', tone: 'bg-red-50 text-red-700 border-red-100', icon: Icons.Warning },
                  { label: 'Draft', value: '$5,100', tone: 'bg-gray-50 text-gray-700 border-gray-200', icon: Icons.File }
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className={`${cardClass} p-4 ${card.tone}`}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="p-2 rounded-full bg-white/70 border border-white text-inherit shadow-sm">
                          <Icon size={16} />
                        </span>
                        <p className="text-xs font-semibold text-gray-600 uppercase">{card.label}</p>
                      </div>
                      <p className="text-xl font-bold text-gray-900">{card.value}</p>
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-3 gap-4">
                {invoices.map((inv) => (
                  <div key={inv.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-gray-900">{inv.id}</p>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                          inv.status === 'Paid'
                            ? 'bg-green-50 text-green-700 border-green-100'
                            : inv.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : inv.status === 'Overdue'
                            ? 'bg-red-50 text-red-700 border-red-100'
                            : 'bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
                      <Icons.FileText size={16} className="text-primary-500" /> {inv.title}
                    </p>
                    <p className="text-lg font-bold text-gray-900 mb-2">${inv.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-600">Issue: {inv.issueDate}</p>
                    <p className="text-xs text-gray-600">Due: {inv.dueDate}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-100 flex items-center gap-1">
                        <Icons.Preview size={14} /> View
                      </button>
                      <button className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold hover:bg-gray-100 flex items-center gap-1">
                        <Icons.Download size={14} /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'profit' && (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: '$32,500', tone: 'bg-green-50 text-green-700 border-green-100' },
                  { label: 'Total Cost', value: '$21,400', tone: 'bg-blue-50 text-blue-800 border-blue-100' },
                  { label: 'Gross Profit', value: '$11,100', tone: 'bg-amber-50 text-amber-800 border-amber-100' },
                  { label: 'Margin', value: '34%', tone: 'bg-purple-50 text-purple-800 border-purple-100' }
                ].map((card) => (
                  <div key={card.label} className={`${cardClass} p-4 ${card.tone}`}>
                    <p className="text-xs font-semibold text-gray-600 uppercase mb-1">{card.label}</p>
                    <p className="text-xl font-bold text-gray-900">{card.value}</p>
                  </div>
                ))}
              </div>
              <div className={`${cardClass} p-6`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Profit & Loss by Trip</h3>
                  <button className="px-3 py-1.5 bg-white border border-primary-200 text-primary-600 rounded-lg text-xs font-semibold hover:bg-orange-50">
                    Export
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="text-xs text-gray-500 uppercase bg-gray-50">
                        <th className="px-3 py-3 text-left font-semibold">Trip</th>
                        <th className="px-3 py-3 text-left font-semibold">Destination</th>
                        <th className="px-3 py-3 text-left font-semibold">Revenue</th>
                        <th className="px-3 py-3 text-left font-semibold">Cost</th>
                        <th className="px-3 py-3 text-left font-semibold">Profit</th>
                        <th className="px-3 py-3 text-left font-semibold">Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {travels.map((trip) => {
                        const revenue = trip.amount || 0;
                        const cost = Math.round(revenue * 0.65);
                        const profit = revenue - cost;
                        const margin = revenue ? Math.round((profit / revenue) * 100) : 0;
                        return (
                          <tr key={trip.id} className="hover:bg-orange-50/40 transition-colors">
                            <td className="px-3 py-3 text-gray-900 font-semibold">{trip.id}</td>
                            <td className="px-3 py-3 text-gray-700">{trip.destination}</td>
                            <td className="px-3 py-3 text-gray-900 font-semibold">${revenue.toLocaleString()}</td>
                            <td className="px-3 py-3 text-gray-900 font-semibold">${cost.toLocaleString()}</td>
                            <td className="px-3 py-3 text-gray-900 font-semibold">${profit.toLocaleString()}</td>
                            <td className="px-3 py-3 text-gray-900 font-semibold">{margin}%</td>
                          </tr>
                        );
                      })}
                      {travels.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-3 py-6 text-center text-sm text-gray-600">
                            No trips available to calculate profit & loss.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'operations' && (
            <div className={`${cardClass} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">Operations</h3>
                <button className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold hover:bg-primary-600">+ Add Task</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 uppercase bg-gray-50">
                      <th className="px-3 py-3 text-left font-semibold">Item</th>
                      <th className="px-3 py-3 text-left font-semibold">Status</th>
                      <th className="px-3 py-3 text-left font-semibold">Owner</th>
                      <th className="px-3 py-3 text-left font-semibold">Due</th>
                      <th className="px-3 py-3 text-left font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {mockOperations.map((op) => (
                      <tr key={op.id} className="hover:bg-orange-50/40 transition-colors">
                        <td className="px-3 py-3 text-gray-900 font-semibold">{op.title}</td>
                        <td className="px-3 py-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              op.status === 'Done'
                                ? 'bg-green-50 text-green-700 border-green-100'
                                : op.status === 'In Progress'
                                ? 'bg-amber-50 text-amber-700 border-amber-100'
                                : 'bg-gray-50 text-gray-700 border-gray-200'
                            }`}
                          >
                            {op.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-gray-900">{op.owner}</td>
                        <td className="px-3 py-3 text-gray-700">{op.due}</td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                              <Icons.Edit size={16} />
                            </button>
                            <ActionMenu actions={[{ label: 'Delete', onSelect: () => undefined, tone: 'danger' }]} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ClientDetail;
