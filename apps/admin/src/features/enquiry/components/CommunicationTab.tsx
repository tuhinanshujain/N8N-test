import React, { useMemo, useState } from 'react';
import {
  Phone,
  Mail,
  MessageCircle,
  Calendar,
  Filter,
  Clock,
  User,
  FileText,
  CheckCircle2,
  Send,
  Edit3,
  ArrowUpRight
} from 'lucide-react';

type ActivityType = 'call' | 'email' | 'whatsapp' | 'meeting' | 'note';
type FilterType = 'all' | 'call' | 'email' | 'whatsapp' | 'note';
type ComposerTab = 'call' | 'email' | 'whatsapp' | 'meeting';

type ActivityItem = {
  id: string;
  type: ActivityType;
  timestamp: string;
  agent: string;
  direction?: 'Inbound' | 'Outbound';
  duration?: string;
  outcome?: string;
  sentiment?: string;
  subject?: string;
  preview?: string;
  status?: string;
  messages?: { from: 'Client' | 'Agent'; text: string }[];
  agenda?: string;
  location?: string;
  notes?: string;
};

const activities: ActivityItem[] = [
  {
    id: 'ACT-101',
    type: 'call',
    timestamp: '2 hours ago',
    agent: 'Alex Morgan',
    direction: 'Outbound',
    duration: '4m 32s',
    outcome: 'Answered',
    sentiment: 'Positive',
    notes: 'Discussed the Bali itinerary. Client wants to upgrade to a Pool Villa.'
  },
  {
    id: 'ACT-102',
    type: 'email',
    timestamp: 'Yesterday, 4:12 PM',
    agent: 'Alex Morgan',
    subject: 'Revised Quotation for Bali Trip',
    preview: 'Hi Farhan, attached is the revised quotation with a villa upgrade and updated meal plan.',
    status: 'Opened 2h ago'
  },
  {
    id: 'ACT-103',
    type: 'whatsapp',
    timestamp: 'Yesterday, 1:05 PM',
    agent: 'Alex Morgan',
    messages: [
      { from: 'Client', text: 'Can you send the hotel pics?' },
      { from: 'Agent', text: 'Sent. Please check your WhatsApp.' }
    ]
  },
  {
    id: 'ACT-104',
    type: 'meeting',
    timestamp: '12 Oct 2025, 11:30 AM',
    agent: 'Sarah Jenkins',
    agenda: 'Walkthrough of itinerary options and upgrade discussion.',
    location: 'Google Meet'
  },
  {
    id: 'ACT-105',
    type: 'note',
    timestamp: '11 Oct 2025, 6:10 PM',
    agent: 'Alex Morgan',
    notes: 'Client prefers early morning flights. Keep a premium cabin upgrade ready.'
  }
];

const tabOptions: { id: ComposerTab; label: string; icon: React.ElementType }[] = [
  { id: 'call', label: 'Log Call', icon: Phone },
  { id: 'email', label: 'Send Email', icon: Mail },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'meeting', label: 'Meeting', icon: Calendar }
];

const filterOptions: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'call', label: 'Calls Only' },
  { id: 'email', label: 'Emails' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'note', label: 'Notes' }
];

const typeIconStyles: Record<ActivityType, { bg: string; text: string; icon: React.ElementType }> = {
  call: { bg: 'bg-orange-50', text: 'text-orange-600', icon: Phone },
  email: { bg: 'bg-blue-50', text: 'text-blue-600', icon: Mail },
  whatsapp: { bg: 'bg-green-50', text: 'text-green-600', icon: MessageCircle },
  meeting: { bg: 'bg-purple-50', text: 'text-purple-600', icon: Calendar },
  note: { bg: 'bg-slate-100', text: 'text-slate-600', icon: FileText },
};

export const CommunicationTab: React.FC = () => {
  const [composerTab, setComposerTab] = useState<ComposerTab>('call');
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredActivities = useMemo(() => {
    if (filter === 'all') return activities;
    if (filter === 'call') return activities.filter((item) => item.type === 'call');
    if (filter === 'email') return activities.filter((item) => item.type === 'email');
    if (filter === 'whatsapp') return activities.filter((item) => item.type === 'whatsapp');
    return activities.filter((item) => item.type === 'note');
  }, [filter]);

  return (
    <div className="w-full max-w-none">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* Composer */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                <Filter size={16} className="text-primary-600" />
                Communication Composer
              </div>
              <div className="flex flex-wrap gap-2">
                {tabOptions.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setComposerTab(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        composerTab === tab.id
                          ? 'bg-orange-50 text-primary-700 border-orange-200 shadow-sm'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-orange-200 hover:text-primary-600'
                      }`}
                    >
                      <Icon size={16}/>
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {composerTab === 'call' && (
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Outcome</label>
                  <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm">
                    <option>Answered</option>
                    <option>Not Answered</option>
                    <option>Call Back</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Duration</label>
                  <input className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="4m 32s" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Agent</label>
                  <input className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="Alex Morgan" />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="Discussed itinerary, client preferences, next steps..."
                  />
                </div>
                <div className="md:col-span-3 flex justify-end">
                  <button className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600">
                    <Phone size={16} /> Log Call
                  </button>
                </div>
              </div>
            )}

            {composerTab === 'email' && (
              <div className="grid gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Subject</label>
                  <input
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="Revised Quotation for Bali Trip"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Message</label>
                  <textarea
                    rows={4}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="Write the email body here..."
                  />
                </div>
                <div className="flex justify-end">
                  <button className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600">
                    <Send size={16} /> Send Email
                  </button>
                </div>
              </div>
            )}

            {composerTab === 'whatsapp' && (
              <div className="grid gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Message</label>
                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="Type a WhatsApp message..."
                  />
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['Share hotel pics', 'Send updated quote', 'Confirm travel dates'].map((chip) => (
                    <button
                      key={chip}
                      className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-gray-600 hover:border-orange-200 hover:text-primary-600"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <div className="flex justify-end">
                  <button className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600">
                    <MessageCircle size={16} /> Send WhatsApp
                  </button>
                </div>
              </div>
            )}

            {composerTab === 'meeting' && (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Date & Time</label>
                  <input type="datetime-local" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Location</label>
                  <input className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" placeholder="Google Meet link" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Agenda</label>
                  <textarea
                    rows={3}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="Meeting agenda and outcomes..."
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600">
                    <Calendar size={16} /> Schedule Meeting
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  filter === item.id
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-200 hover:text-primary-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Timeline */}
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
            <div className="space-y-6">
              {filteredActivities.map((activity) => {
                const config = typeIconStyles[activity.type];
                const Icon = config.icon;

                return (
                  <div key={activity.id} className="relative pl-12">
                    <div className={`absolute left-0 top-4 h-8 w-8 rounded-full ${config.bg} ${config.text} flex items-center justify-center border border-white shadow-sm`}>
                      <Icon size={16} />
                    </div>
                    <div className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all p-5 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          {activity.type === 'call' && (
                            <div className="text-sm font-semibold text-gray-900">
                              {activity.direction || 'Call'} Call - Duration: {activity.duration} - Agent: {activity.agent}
                            </div>
                          )}
                          {activity.type === 'email' && (
                            <div className="text-sm font-semibold text-gray-900">Subject: {activity.subject}</div>
                          )}
                          {activity.type === 'whatsapp' && (
                            <div className="text-sm font-semibold text-gray-900">WhatsApp Conversation</div>
                          )}
                          {activity.type === 'meeting' && (
                            <div className="text-sm font-semibold text-gray-900">Meeting Scheduled - Agent: {activity.agent}</div>
                          )}
                          {activity.type === 'note' && (
                            <div className="text-sm font-semibold text-gray-900">Internal Note</div>
                          )}
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <Clock size={12} />
                            {activity.timestamp}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="text-xs text-gray-400">ID: {activity.id}</div>
                          <div className="opacity-0 group-hover:opacity-100 transition flex items-center gap-2">
                            <button className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-600 hover:border-orange-200 hover:text-primary-600">
                              <Edit3 size={12} /> Edit
                            </button>
                            <button className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-600 hover:border-orange-200 hover:text-primary-600">
                              <ArrowUpRight size={12} /> Reply
                            </button>
                          </div>
                        </div>
                      </div>

                      {activity.type === 'call' && (
                        <>
                          <p className="text-sm text-gray-600">{activity.notes}</p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="rounded-full bg-green-50 text-green-700 border border-green-100 px-2 py-0.5">
                              {activity.outcome || 'Answered'}
                            </span>
                            <span className="rounded-full bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5">
                              {activity.sentiment || 'Positive'}
                            </span>
                          </div>
                        </>
                      )}

                      {activity.type === 'email' && (
                        <>
                          <p className="text-sm text-gray-600 line-clamp-2">{activity.preview}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5">
                              <CheckCircle2 size={12} /> {activity.status}
                            </span>
                            <button className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700">
                              View Full Thread <ArrowUpRight size={12} />
                            </button>
                          </div>
                        </>
                      )}

                      {activity.type === 'whatsapp' && (
                        <div className="space-y-2">
                          {activity.messages?.map((msg, idx) => (
                            <div
                              key={`${activity.id}-msg-${idx}`}
                              className={`rounded-lg px-3 py-2 text-sm ${
                                msg.from === 'Client' ? 'bg-gray-50 text-gray-700 border border-gray-100' : 'bg-green-50 text-green-700 border border-green-100'
                              }`}
                            >
                              <span className="font-semibold">{msg.from}:</span> {msg.text}
                            </div>
                          ))}
                        </div>
                      )}

                      {activity.type === 'meeting' && (
                        <div className="space-y-2 text-sm text-gray-600">
                          <p>{activity.agenda}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <User size={12} /> {activity.agent} - {activity.location}
                          </div>
                        </div>
                      )}

                      {activity.type === 'note' && (
                        <div className="text-sm text-gray-600">{activity.notes}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
