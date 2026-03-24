// import React, { useMemo, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Icons } from '../../Icons';
// import { ActionMenu } from '../../enquiry/components/ActionMenu';

// type Status = 'Active' | 'Prospect' | 'Inactive' | 'Blocked' | 'VIP';
// type Source = 'Website' | 'WhatsApp' | 'Referral' | 'Walk-in' | 'Other';
// type Method = 'call' | 'email' | 'whatsapp';

// interface ClientRow {
//   id: string;
//   name: string;
//   created: string;
//   email: string;
//   phone: string;
//   location: string;
//   enquiries: number;
//   trips: number;
//   revenue: string;
//   status: Status;
//   source: Source;
//   assignedTo: { name: string };
//   lastInteraction: { date: string; method: Method };
// }

// const STATUS_TONE: Record<Status, string> = {
//   Active: 'bg-green-50 text-green-700 border-green-100',
//   Prospect: 'bg-blue-50 text-blue-700 border-blue-100',
//   Inactive: 'bg-gray-50 text-gray-600 border-gray-200',
//   Blocked: 'bg-red-50 text-red-700 border-red-100',
//   VIP: 'bg-amber-50 text-amber-700 border-amber-100',
// };

// const mockClientsBase: ClientRow[] = [
//   { id: 'CL-10201', name: 'Sarah Johnson', created: '2024-01-15', email: 'sarah.johnson@email.com', phone: '+1 (555) 123-4567', location: 'Paris, France', enquiries: 7, trips: 3, revenue: '₹12,400', status: 'VIP', source: 'Referral', assignedTo: { name: 'Lisa Brown' }, lastInteraction: { date: '15-06-2024', method: 'call' } },
//   { id: 'CL-10202', name: 'David Wilson', created: '2024-02-01', email: 'david.wilson@email.com', phone: '+44 7700 900077', location: 'London, UK', enquiries: 5, trips: 2, revenue: '₹9,800', status: 'Active', source: 'Website', assignedTo: { name: 'Alex Morgan' }, lastInteraction: { date: '12-05-2024', method: 'email' } },
//   { id: 'CL-10203', name: 'Priya Patel', created: '2024-03-10', email: 'priya.p@gmail.com', phone: '+91 98989 89898', location: 'Dubai, UAE', enquiries: 6, trips: 4, revenue: '₹18,600', status: 'VIP', source: 'WhatsApp', assignedTo: { name: 'Sarah Jenkins' }, lastInteraction: { date: '01-06-2024', method: 'whatsapp' } },
//   { id: 'CL-10204', name: 'Michael Brown', created: '2024-04-05', email: 'michael.brown@email.com', phone: '+1 555 7788', location: 'New York, USA', enquiries: 3, trips: 1, revenue: '₹4,200', status: 'Prospect', source: 'Referral', assignedTo: { name: 'John Doe' }, lastInteraction: { date: '20-05-2024', method: 'email' } },
//   { id: 'CL-10205', name: 'Aisha Khan', created: '2024-05-22', email: 'aisha.khan@email.com', phone: '+971 50 123 4567', location: 'Abu Dhabi, UAE', enquiries: 8, trips: 5, revenue: '₹22,300', status: 'Active', source: 'Walk-in', assignedTo: { name: 'Mike Ross' }, lastInteraction: { date: '18-06-2024', method: 'call' } },
//   { id: 'CL-10206', name: 'Tom Lee', created: '2024-06-12', email: 'tom.lee@email.com', phone: '+65 800 123 456', location: 'Singapore', enquiries: 2, trips: 2, revenue: '₹8,700', status: 'Inactive', source: 'Website', assignedTo: { name: 'Lisa Brown' }, lastInteraction: { date: '10-06-2024', method: 'whatsapp' } },
//   { id: 'CL-10207', name: 'Yuki Tanaka', created: '2024-07-03', email: 'yuki.tanaka@email.com', phone: '+81 90 1234 5678', location: 'Tokyo, Japan', enquiries: 4, trips: 4, revenue: '₹17,600', status: 'VIP', source: 'Referral', assignedTo: { name: 'Sarah Jenkins' }, lastInteraction: { date: '04-07-2024', method: 'email' } },
//   { id: 'CL-10208', name: 'Jean Dupont', created: '2024-02-18', email: 'jean.dupont@email.com', phone: '+33 6 12 34 56 78', location: 'Paris, France', enquiries: 2, trips: 2, revenue: '₹9,200', status: 'Active', source: 'Referral', assignedTo: { name: 'Alex Morgan' }, lastInteraction: { date: '02-06-2024', method: 'call' } },
//   { id: 'CL-10209', name: 'Maria Rossi', created: '2024-01-25', email: 'maria.rossi@email.com', phone: '+39 320 123 4567', location: 'Rome, Italy', enquiries: 3, trips: 3, revenue: '₹11,500', status: 'Active', source: 'Walk-in', assignedTo: { name: 'John Doe' }, lastInteraction: { date: '28-05-2024', method: 'whatsapp' } },
//   { id: 'CL-10210', name: 'Oliver Smith', created: '2024-03-12', email: 'oliver.smith@email.com', phone: '+1 555 7789', location: 'Austin, USA', enquiries: 1, trips: 2, revenue: '₹9,900', status: 'Prospect', source: 'Website', assignedTo: { name: 'Mike Ross' }, lastInteraction: { date: '16-06-2024', method: 'email' } },
// ];

// const methodIcon: Record<Method, React.ComponentType<{ size?: number; className?: string }>> = {
//   call: Icons.Phone,
//   email: Icons.Email,
//   whatsapp: Icons.WhatsApp,
// };

// const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

// export const ClientListPage: React.FC = () => {
//   const navigate = useNavigate();
//   const [clients, setClients] = useState<ClientRow[]>(mockClientsBase);
//   const [search, setSearch] = useState('');
//   const [status, setStatus] = useState<Status | 'All'>('All');
//   const [source, setSource] = useState<Source | 'All'>('All');
//   const [agent, setAgent] = useState<string | 'All'>('All');
//   const [showFilters, setShowFilters] = useState(false);
//   const [showFiltersOverlay, setShowFiltersOverlay] = useState(false);
//   const importRef = useRef<HTMLInputElement | null>(null);

//   const filtered = useMemo(() => {
//     return clients.filter((c) => {
//       const searchMatch =
//         c.name.toLowerCase().includes(search.toLowerCase()) ||
//         c.email.toLowerCase().includes(search.toLowerCase()) ||
//         c.phone.toLowerCase().includes(search.toLowerCase()) ||
//         c.location.toLowerCase().includes(search.toLowerCase());
//       const statusMatch = status === 'All' || c.status === status;
//       const sourceMatch = source === 'All' || c.source === source;
//       const agentMatch = agent === 'All' || c.assignedTo.name === agent;
//       return searchMatch && statusMatch && sourceMatch && agentMatch;
//     });
//   }, [search, status, source, agent]);

//   const openDetail = (id: string) => navigate(`/admin/clients/${encodeURIComponent(id)}`);

//   const handleAddClient = () => {
//     const nextIdNum = 10210 + clients.length + 1;
//     const newClient: ClientRow = {
//       id: `CL-${nextIdNum}`,
//       name: 'New Client',
//       created: new Date().toISOString().slice(0, 10),
//       email: 'new.client@example.com',
//       phone: '+1 000 000 0000',
//       location: 'City, Country',
//       enquiries: 0,
//       trips: 0,
//       revenue: '$0',
//       status: 'Prospect',
//       source: 'Other',
//       assignedTo: { name: 'Unassigned' },
//       lastInteraction: { date: new Date().toISOString().slice(0, 10), method: 'email' },
//     };
//     setClients((prev) => [newClient, ...prev]);
//     navigate("/admin/clients/clientadd")
//   };

//   const handleExport = () => {
//     const header = ['id','name','created','email','phone','location','enquiries','trips','revenue','status','source','assignedTo','lastInteractionDate','lastInteractionMethod'];
//     const rows = clients.map(c => [
//       c.id, c.name, c.created, c.email, c.phone, c.location,
//       c.enquiries, c.trips, c.revenue, c.status, c.source, c.assignedTo.name,
//       c.lastInteraction.date, c.lastInteraction.method
//     ]);
//     const csv = [header.join(','), ...rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(','))].join('\n');
//     const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement('a');
//     link.href = url;
//     link.download = 'clients.csv';
//     link.click();
//     URL.revokeObjectURL(url);
//   };

//   const handleImportClick = () => importRef.current?.click();

//   const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     try {
//       const text = await file.text();
//       const parsed = JSON.parse(text);
//       if (Array.isArray(parsed)) {
//         const normalized: ClientRow[] = parsed.map((c, idx) => ({
//           id: c.id || `CL-IM-${idx + 1}`,
//           name: c.name || 'Imported Client',
//           created: c.created || new Date().toISOString().slice(0,10),
//           email: c.email || 'unknown@example.com',
//           phone: c.phone || '+1 000 000 0000',
//           location: c.location || '—',
//           enquiries: c.enquiries || 0,
//           trips: c.trips || 0,
//           revenue: c.revenue || '$0',
//           status: (c.status as Status) || 'Prospect',
//           source: (c.source as Source) || 'Other',
//           assignedTo: c.assignedTo || { name: 'Unassigned' },
//           lastInteraction: c.lastInteraction || { date: new Date().toISOString().slice(0,10), method: 'email' },
//         }));
//         setClients(normalized);
//       }
//     } catch (err) {
//       console.error('Import failed', err);
//     } finally {
//       e.target.value = '';
//     }
//   };

//   return (
//     <div className="flex flex-col h-full bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF]">
//       <input ref={importRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
//       {showFiltersOverlay && (
//         <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setShowFiltersOverlay(false)}>
//           <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-bold text-gray-900">Filters</h3>
//               <button onClick={() => setShowFiltersOverlay(false)} className="text-gray-500 hover:text-gray-700">
//                 <Icons.Close size={18} />
//               </button>
//             </div>
//             <div className="space-y-4">
//               <div>
//                 <p className="text-xs font-semibold text-gray-500 mb-2">Search</p>
//                 <div className="relative">
//                   <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
//                   <input
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                     placeholder="Search by name, email, phone or location…"
//                     className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300"
//                   />
//                 </div>
//               </div>
//               <div>
//                 <p className="text-xs font-semibold text-gray-500 mb-2">Status</p>
//                 <div className="space-y-2">
//                   {['Active','Prospect','Inactive','Blocked','VIP'].map((s) => (
//                     <label key={s} className="flex items-center gap-2 text-sm text-gray-700">
//                       <input
//                         type="checkbox"
//                         checked={status === s}
//                         onChange={() => setStatus(status === s ? 'All' : (s as Status))}
//                         className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
//                       />
//                       {s}
//                     </label>
//                   ))}
//                 </div>
//               </div>
//               <div>
//                 <p className="text-xs font-semibold text-gray-500 mb-2">Assigned Agent</p>
//                 <select
//                   value={agent}
//                   onChange={(e) => setAgent(e.target.value as string | 'All')}
//                   className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
//                 >
//                   <option value="All">All Agents</option>
//                   <option value="Lisa Brown">Lisa Brown</option>
//                   <option value="Alex Morgan">Alex Morgan</option>
//                   <option value="Sarah Jenkins">Sarah Jenkins</option>
//                   <option value="John Doe">John Doe</option>
//                   <option value="Mike Ross">Mike Ross</option>
//                 </select>
//               </div>
//               <div>
//                 <p className="text-xs font-semibold text-gray-500 mb-2">Lead Source</p>
//                 <div className="flex flex-wrap gap-2">
//                   {['Website','WhatsApp','Referral','Walk-in','Other'].map((src) => (
//                     <button
//                       key={src}
//                       onClick={() => setSource(source === src ? 'All' : (src as Source))}
//                       className={`px-3 py-1.5 rounded-full text-sm border ${
//                         source === src ? 'bg-primary-50 text-primary-700 border-primary-200' : 'bg-white text-gray-700 border-gray-200'
//                       }`}
//                     >
//                       {src}
//                     </button>
//                   ))}
//                 </div>
//               </div>
//               <div>
//                 <p className="text-xs font-semibold text-gray-500 mb-2">Last Interaction</p>
//                 <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
//               </div>
//             </div>
//             <div className="flex items-center justify-between mt-6">
//               <button
//                 onClick={() => { setSearch(''); setStatus('All'); setSource('All'); setAgent('All'); }}
//                 className="px-4 py-2 text-sm font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
//               >
//                 Reset
//               </button>
//               <button
//                 onClick={() => setShowFiltersOverlay(false)}
//                 className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
//               >
//                 Apply Filters
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//       <header className="bg-white border border-gray-200 rounded-2xl mx-4 mt-4 px-6 py-5 shadow-sm">
//         <div className="flex items-center justify-between mb-4">
//           <div className="flex items-center gap-2 text-sm text-gray-500">
//             <Icons.Home size={15} />
//             <Icons.ChevronRight size={14} className="text-gray-400" />
//             <span className="font-bold text-primary-600 bg-orange-50 px-2 py-0.5 rounded-md">Clients</span>
//           </div>
//           <div className="flex items-center gap-3">
//             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all">
//               <Icons.Export size={16} /> Export
//             </button>
//             <button onClick={handleImportClick} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-all">
//               <Icons.Download size={16} /> Import
//             </button>
//             <button onClick={handleAddClient} className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 shadow-md transition-all hover:shadow-lg">
//               <Icons.Plus size={16} /> New Client
//             </button>
//           </div>
//         </div>

//         <div className="grid grid-cols-4 gap-5">
//           {[
//             { label: 'Total Clients', value: '128', icon: Icons.Users, color: 'bg-primary-500' },
//             { label: 'Active Clients', value: '94', icon: Icons.CheckCircle, color: 'bg-green-500', badge: '+12%' },
//             { label: 'Upcoming Trips', value: '24', icon: Icons.Calendar, color: 'bg-blue-500' },
//             { label: 'High Value Clients', value: '18', icon: Icons.DollarSign, color: 'bg-amber-500' },
//           ].map((stat) => (
//             <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between shadow-sm hover:shadow-md transition hover:-translate-y-0.5">
//               <div className="flex items-center gap-4">
//                 <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center text-white shadow-md`}>
//                   <stat.icon size={22} />
//                 </div>
//                 <div>
//                   <h4 className="text-2xl font-bold text-gray-900 leading-none">{stat.value}</h4>
//                   <p className="text-sm font-medium text-gray-600 mt-1">{stat.label}</p>
//                 </div>
//               </div>
//               {stat.badge && (
//                 <span className="px-2.5 py-1 rounded-full bg-green-50 text-xs font-bold text-green-700 border border-green-100 shadow-inner">
//                   {stat.badge}
//                 </span>
//               )}
//             </div>
//           ))}
//         </div>
//         <div className="mt-4 flex items-center gap-3">
//           <div className="relative flex-1 max-w-3xl">
//             <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
//             <input
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search by name, email, phone or location…"
//               className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300"
//             />
//           </div>
//           <button
//             onClick={() => { setShowFiltersOverlay(true); setShowFilters(true); }}
//             className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-all shadow-sm ${
//               showFilters ? 'bg-primary-50 text-primary-700 border-primary-200' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
//             }`}
//           >
//             <Icons.Filter size={16} />
//             Show Filters
//           </button>
//         </div>
//       </header>

//       <main className="flex-1 overflow-y-auto p-6">
//         <div className={`${cardClass} overflow-hidden`}>
//           <div className="overflow-x-auto">
//             <table className="w-full text-left border-collapse">
//               <thead className="sticky top-0 z-10">
//                 <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
//                   <th className="px-4 py-3 w-10"></th>
//                   <th className="px-4 py-3">Client ID</th>
//                   <th className="px-4 py-3">Client</th>
//                   <th className="px-4 py-3">Contact</th>
//                   <th className="px-4 py-3">Location</th>
//                   <th className="px-4 py-3">Enquiries</th>
//                   <th className="px-4 py-3">Trips</th>
//                   <th className="px-4 py-3">Revenue</th>
//                   <th className="px-4 py-3">Status</th>
//                   <th className="px-4 py-3">Assigned</th>
//                   <th className="px-4 py-3">Last Interaction</th>
//                   <th className="px-4 py-3 text-right sticky right-0 bg-gray-50 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)]">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-100">
//                 {filtered.length === 0 && (
//                   <tr>
//                     <td colSpan={11} className="py-12">
//                       <div className="max-w-sm mx-auto bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center shadow-sm">
//                         <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
//                           <Icons.Filter size={20} />
//                         </div>
//                         <p className="text-sm font-semibold text-gray-900">No clients found</p>
//                         <p className="text-xs text-gray-500 mt-1">Try adjusting your filters or add a new client.</p>
//                         <button className="mt-3 px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600" onClick={() => { setSearch(''); setStatus('All'); setSource('All'); setAgent('All'); }}>
//                           Clear Filters
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 )}
//                 {filtered.map((client) => {
//                   const Icon = methodIcon[client.lastInteraction.method];
//                   return (
//                     <tr key={client.id} className="hover:bg-orange-50/30 transition-colors group">
//                       <td className="px-4 py-3">
//                         <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
//                       </td>
//                       <td onClick={() => openDetail(client.id)} className="px-4 py-3 text-sm font-semibold text-primary-600">{client.id}</td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <button onClick={() => openDetail(client.id)} className="text-sm font-bold text-gray-900 hover:text-primary-600">
//                           {client.name}
//                         </button>
//                         <div className="text-[11px] text-gray-500">Created {client.created}</div>
//                       </td>
//                       <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
//                         <div className="flex flex-col">
//                           <span>{client.email}</span>
//                           <span className="text-xs text-gray-500">{client.phone}</span>
//                         </div>
//                       </td>
//                       <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{client.location}</td>
//                       <td className="px-4 py-3 text-sm text-gray-700">{client.enquiries}</td>
//                       <td className="px-4 py-3 text-sm text-gray-700">{client.trips}</td>
//                       <td className="px-4 py-3 text-sm font-semibold text-gray-900">{client.revenue}</td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_TONE[client.status]}`}>
//                           {client.status}
//                         </span>
//                       </td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <div className="flex items-center gap-2">
//                           <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-bold text-gray-600 border border-gray-200">
//                             {client.assignedTo.name.charAt(0)}
//                           </div>
//                           <span className="text-sm text-gray-800 truncate max-w-[120px]">{client.assignedTo.name}</span>
//                         </div>
//                       </td>
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <div className="flex items-center gap-1 text-sm text-gray-700">
//                           <Icon size={12} className="text-gray-400" />
//                           <span>{client.lastInteraction.date}</span>
//                         </div>
//                       </td>
//                       <td className="px-4 py-3 text-right whitespace-nowrap sticky right-0 bg-white group-hover:bg-orange-50/30 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)]">
//                         <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
//                           <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="Call">
//                             <Icons.Phone size={14} />
//                           </button>
//                           <button className="p-1.5 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50" title="WhatsApp">
//                             <Icons.WhatsApp size={14} />
//                           </button>
//                           <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50" title="Email">
//                             <Icons.Email size={14} />
//                           </button>
//                           <button onClick={() => openDetail(client.id)} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="View">
//                             <Icons.Preview size={14} />
//                           </button>
//                           <ActionMenu
//                             actions={[
//                               { label: 'View Client', onSelect: () => openDetail(client.id), tone: 'primary' },
//                               { label: 'Delete Client', onSelect: () => setClients((prev) => prev.filter((c) => c.id !== client.id)), tone: 'danger' },
//                             ]}
//                           />
//                         </div>
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// };




















import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '../../Icons';
import { Breadcrumb } from '../../Breadcrumb';
import { clientApi } from '../client.api';
import { ActionMenu, Button, StatsGrid } from '@travnet/ui';
import { VirtualList } from '../../settings/components/VirtualList';

type Status = 'Active' | 'Prospect' | 'Inactive' | 'Blocked' | 'VIP';
type Source = 'Website' | 'WhatsApp' | 'Referral' | 'Walk-in' | 'Other';
type Method = 'call' | 'email' | 'whatsapp';

interface ClientRow {
  id: string;
  name: string;
  created: string;
  email: string;
  phone: string;
  location: string;
  enquiries: number;
  trips: number;
  revenue: string;
  status: Status;
  source: Source;
  assignedTo: { name: string };
  lastInteraction: { date: string; method: Method };
}

const STATUS_TONE: Record<Status, string> = {
  Active: 'bg-green-50 text-green-700 border-green-100',
  Prospect: 'bg-blue-50 text-blue-700 border-blue-100',
  Inactive: 'bg-gray-50 text-gray-600 border-gray-200',
  Blocked: 'bg-red-50 text-red-700 border-red-100',
  VIP: 'bg-amber-50 text-amber-700 border-amber-100',
};

const mockClientsBase: ClientRow[] = [
  { id: 'CL-10201', name: 'Sarah Johnson', created: '2024-01-15', email: 'sarah.johnson@email.com', phone: '+1 (555) 123-4567', location: 'Paris, France', enquiries: 7, trips: 3, revenue: '₹12,400', status: 'VIP', source: 'Referral', assignedTo: { name: 'Lisa Brown' }, lastInteraction: { date: '15-06-2024', method: 'call' } },
  { id: 'CL-10202', name: 'David Wilson', created: '2024-02-01', email: 'david.wilson@email.com', phone: '+44 7700 900077', location: 'London, UK', enquiries: 5, trips: 2, revenue: '₹9,800', status: 'Active', source: 'Website', assignedTo: { name: 'Alex Morgan' }, lastInteraction: { date: '12-05-2024', method: 'email' } },
  { id: 'CL-10203', name: 'Priya Patel', created: '2024-03-10', email: 'priya.p@gmail.com', phone: '+91 98989 89898', location: 'Dubai, UAE', enquiries: 6, trips: 4, revenue: '₹18,600', status: 'VIP', source: 'WhatsApp', assignedTo: { name: 'Sarah Jenkins' }, lastInteraction: { date: '01-06-2024', method: 'whatsapp' } },
  { id: 'CL-10204', name: 'Michael Brown', created: '2024-04-05', email: 'michael.brown@email.com', phone: '+1 555 7788', location: 'New York, USA', enquiries: 3, trips: 1, revenue: '₹4,200', status: 'Prospect', source: 'Referral', assignedTo: { name: 'John Doe' }, lastInteraction: { date: '20-05-2024', method: 'email' } },
  { id: 'CL-10205', name: 'Aisha Khan', created: '2024-05-22', email: 'aisha.khan@email.com', phone: '+971 50 123 4567', location: 'Abu Dhabi, UAE', enquiries: 8, trips: 5, revenue: '₹22,300', status: 'Active', source: 'Walk-in', assignedTo: { name: 'Mike Ross' }, lastInteraction: { date: '18-06-2024', method: 'call' } },
  { id: 'CL-10206', name: 'Tom Lee', created: '2024-06-12', email: 'tom.lee@email.com', phone: '+65 800 123 456', location: 'Singapore', enquiries: 2, trips: 2, revenue: '₹8,700', status: 'Inactive', source: 'Website', assignedTo: { name: 'Lisa Brown' }, lastInteraction: { date: '10-06-2024', method: 'whatsapp' } },
  { id: 'CL-10207', name: 'Yuki Tanaka', created: '2024-07-03', email: 'yuki.tanaka@email.com', phone: '+81 90 1234 5678', location: 'Tokyo, Japan', enquiries: 4, trips: 4, revenue: '₹17,600', status: 'VIP', source: 'Referral', assignedTo: { name: 'Sarah Jenkins' }, lastInteraction: { date: '04-07-2024', method: 'email' } },
  { id: 'CL-10208', name: 'Jean Dupont', created: '2024-02-18', email: 'jean.dupont@email.com', phone: '+33 6 12 34 56 78', location: 'Paris, France', enquiries: 2, trips: 2, revenue: '₹9,200', status: 'Active', source: 'Referral', assignedTo: { name: 'Alex Morgan' }, lastInteraction: { date: '02-06-2024', method: 'call' } },
  { id: 'CL-10209', name: 'Maria Rossi', created: '2024-01-25', email: 'maria.rossi@email.com', phone: '+39 320 123 4567', location: 'Rome, Italy', enquiries: 3, trips: 3, revenue: '₹11,500', status: 'Active', source: 'Walk-in', assignedTo: { name: 'John Doe' }, lastInteraction: { date: '28-05-2024', method: 'whatsapp' } },
  { id: 'CL-10210', name: 'Oliver Smith', created: '2024-03-12', email: 'oliver.smith@email.com', phone: '+1 555 7789', location: 'Austin, USA', enquiries: 1, trips: 2, revenue: '₹9,900', status: 'Prospect', source: 'Website', assignedTo: { name: 'Mike Ross' }, lastInteraction: { date: '16-06-2024', method: 'email' } },
];

const methodIcon: Record<Method, React.ComponentType<any>> = {
  call: Icons.Phone,
  email: Icons.Email,
  whatsapp: Icons.WhatsApp,
};

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';
const CLIENT_DB_NAME = 'travnet-admin-client';
const CLIENT_DB_VERSION = 1;
const CLIENT_STORE = 'cache';
const CLIENT_LIST_KEY = 'clients-list';

let clientDbPromise: Promise<IDBDatabase> | null = null;

const getClientDb = () => {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!clientDbPromise) {
    clientDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(CLIENT_DB_NAME, CLIENT_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(CLIENT_STORE)) {
          db.createObjectStore(CLIENT_STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return clientDbPromise;
};

const loadClientsFromIndexedDb = async (): Promise<ClientRow[] | null> => {
  try {
    const db = await getClientDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(CLIENT_STORE, 'readonly');
      const store = tx.objectStore(CLIENT_STORE);
      const request = store.get(CLIENT_LIST_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const data = request.result;
        if (!Array.isArray(data)) {
          resolve(null);
          return;
        }
        resolve(data as ClientRow[]);
      };
    });
  } catch {
    return null;
  }
};

const saveClientsToIndexedDb = async (data: ClientRow[]) => {
  try {
    const db = await getClientDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(CLIENT_STORE, 'readwrite');
      const store = tx.objectStore(CLIENT_STORE);
      const request = store.put(data, CLIENT_LIST_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // ignore cache persistence failures
  }
};

export const ClientListPage: React.FC = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState<ClientRow[]>(mockClientsBase);
  const [isCacheHydrated, setIsCacheHydrated] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<Status | 'All'>('All');
  const [source, setSource] = useState<Source | 'All'>('All');
  const [agent, setAgent] = useState<string | 'All'>('All');
  const [showFilters, setShowFilters] = useState(false);
  const [showFiltersOverlay, setShowFiltersOverlay] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);

  type ClientIoWorkerInput =
    | { action: 'exportCsv'; clients: ClientRow[] }
    | { action: 'importJson'; text: string };

  const runClientIoWorker = async <T,>(payload: ClientIoWorkerInput): Promise<T> => {
    const workerSource = `
      const csvEscape = (value) => {
        const str = String(value ?? "");
        return "\\"" + str.replace(/"/g, "\\"\\"") + "\\"" ;
      };

      self.onmessage = (event) => {
        const data = event.data || {};
        if (data.action === "exportCsv") {
          const clients = Array.isArray(data.clients) ? data.clients : [];
          const header = ["id","name","created","email","phone","location","enquiries","trips","revenue","status","source","assignedTo","lastInteractionDate","lastInteractionMethod"];
          const rows = clients.map((c) => ([
            c.id, c.name, c.created, c.email, c.phone, c.location,
            c.enquiries, c.trips, c.revenue, c.status, c.source, (c.assignedTo && c.assignedTo.name) || "",
            (c.lastInteraction && c.lastInteraction.date) || "", (c.lastInteraction && c.lastInteraction.method) || ""
          ]));
          const csv = [header.join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\\n");
          self.postMessage({ csv });
          return;
        }

        const text = String(data.text || "");
        try {
          const parsed = JSON.parse(text);
          self.postMessage({ rows: Array.isArray(parsed) ? parsed : [] });
        } catch (err) {
          self.postMessage({ rows: [], error: (err && err.message) ? err.message : "Invalid JSON" });
        }
      };
    `;

    return new Promise<T>((resolve, reject) => {
      const blob = new Blob([workerSource], { type: 'application/javascript' });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);

      worker.onmessage = (event) => {
        resolve(event.data as T);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      };

      worker.onerror = (error) => {
        reject(error);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      };

      worker.postMessage(payload);
    });
  };

  const normalizeClient = (raw: any, idx: number): ClientRow => {
    return {
      id: raw.id || `CL-IM-${idx + 1}`,
      name: raw.name || 'Imported Client',
      created: raw.created || new Date().toISOString().slice(0, 10),
      email: raw.email || 'unknown@example.com',
      phone: raw.phone || '+1 000 000 0000',
      location: raw.location || '—',
      enquiries: raw.enquiries ?? 0,
      trips: raw.trips ?? 0,
      revenue: raw.revenue ?? '$0',
      status: (raw.status as Status) || 'Prospect',
      source: (raw.source as Source) || 'Other',
      assignedTo: raw.assignedTo || { name: 'Unassigned' },
      lastInteraction: raw.lastInteraction || { date: new Date().toISOString().slice(0, 10), method: 'email' as Method },
    };
  };

  const { data: apiClients = [], isLoading: isQueryLoading } = useQuery({
    queryKey: ['clients', 'list'],
    queryFn: async () => {
      try {
        const res = await clientApi.getAllClients();
        const list = (res?.data || res?.items || []) as any[];
        if (!Array.isArray(list) || !list.length) return mockClientsBase;
        return list.map((item, idx) => normalizeClient(item, idx));
      } catch {
        // Fallback to mock data on error
        return mockClientsBase;
      }
    },
    staleTime: 1000 * 60,
  });

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const cached = await loadClientsFromIndexedDb();
      if (!mounted) return;
      if (cached?.length) {
        setClients(cached);
      }
      setIsCacheHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (Array.isArray(apiClients) && apiClients.length) {
      setClients(apiClients as ClientRow[]);
      return;
    }
    if (isCacheHydrated) {
      setClients((prev) => (prev.length ? prev : mockClientsBase));
    }
  }, [apiClients, isCacheHydrated]);

  useEffect(() => {
    if (!isCacheHydrated || !clients.length) return;
    void saveClientsToIndexedDb(clients);
  }, [clients, isCacheHydrated]);

  const filtered = useMemo(() => {
    return clients.filter((c) => {
      const searchMatch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase());
      const statusMatch = status === 'All' || c.status === status;
      const sourceMatch = source === 'All' || c.source === source;
      const agentMatch = agent === 'All' || c.assignedTo.name === agent;
      return searchMatch && statusMatch && sourceMatch && agentMatch;
    });
  }, [search, status, source, agent]);

  const openDetail = (id: string) => navigate(`/admin/clients/${encodeURIComponent(id)}`);

  const shouldVirtualize = filtered.length > 200;
  const rowHeight = 72;
  const listHeight = Math.min(700, Math.max(320, filtered.length * rowHeight));

  const renderVirtualRow = (client: ClientRow) => {
    const Icon = methodIcon[client.lastInteraction.method];

    return (
      <div
        className="h-full grid grid-cols-[52px_130px_220px_240px_140px_90px_80px_120px_120px_160px_170px_198px] items-center px-4 py-3 text-sm border-b border-gray-100 [&>div]:pr-4"
      >
        <div>
          <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
        </div>

        <div
          onClick={() => openDetail(client.id)}
          className="text-sm font-semibold text-primary-600 cursor-pointer whitespace-nowrap"
        >
          {client.id}
        </div>

        <div className="whitespace-nowrap min-w-0">
          <button
            onClick={() => openDetail(client.id)}
            className="text-sm font-bold text-gray-900 hover:text-primary-600"
          >
            {client.name}
          </button>
          <div className="text-[11px] text-gray-500">Created {client.created}</div>
        </div>

        <div className="whitespace-nowrap text-sm text-gray-700 min-w-0">
          <div className="flex flex-col">
            <span className="truncate">{client.email}</span>
            <span className="text-xs text-gray-500 truncate">{client.phone}</span>
          </div>
        </div>

        <div className="text-sm text-gray-700 whitespace-nowrap">{client.location}</div>
        <div className="text-sm text-gray-700">{client.enquiries}</div>
        <div className="text-sm text-gray-700">{client.trips}</div>
        <div className="text-sm font-semibold text-gray-900">{client.revenue}</div>

        <div className="whitespace-nowrap">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_TONE[client.status]}`}>
            {client.status}
          </span>
        </div>

        <div className="whitespace-nowrap">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-bold text-gray-600 border border-gray-200">
              {client.assignedTo.name.charAt(0)}
            </div>
            <span className="text-sm text-gray-800 truncate max-w-[120px]">{client.assignedTo.name}</span>
          </div>
        </div>

        <div className="whitespace-nowrap">
          <div className="flex items-center gap-1 text-sm text-gray-700">
            <Icon size={12} className="text-gray-400" />
            <span>{client.lastInteraction.date}</span>
          </div>
        </div>

        <div className="whitespace-nowrap sticky right-0 bg-white shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)] z-20 focus-within:z-50 pr-0">
          <div className="flex items-center gap-1">
            <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="Call">
              <Icons.Phone size={14} />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50" title="WhatsApp">
              <Icons.WhatsApp size={14} />
            </button>
            <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50" title="Email">
              <Icons.Email size={14} />
            </button>
            <button onClick={() => openDetail(client.id)} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="View">
              <Icons.Preview size={14} />
            </button>
            <div className="relative">
              <ActionMenu
                actions={[
                  { label: 'View', onSelect: () => openDetail(client.id) },
                  {
                    label: 'Duplicate',
                    onSelect: () => {
                      const duplicatedClient = { ...client, id: `${client.id}-COPY`, name: `${client.name} (Copy)` };
                      setClients((prev) => [duplicatedClient, ...prev]);
                    },
                  },
                  { label: 'Delete', onSelect: () => setClients((prev) => prev.filter((c) => c.id !== client.id)), tone: 'danger' },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleAddClient = () => {
    const nextIdNum = 10210 + clients.length + 1;
    const newClient: ClientRow = {
      id: `CL-${nextIdNum}`,
      name: 'New Client',
      created: new Date().toISOString().slice(0, 10),
      email: 'new.client@example.com',
      phone: '+1 000 000 0000',
      location: 'City, Country',
      enquiries: 0,
      trips: 0,
      revenue: '$0',
      status: 'Prospect',
      source: 'Other',
      assignedTo: { name: 'Unassigned' },
      lastInteraction: { date: new Date().toISOString().slice(0, 10), method: 'email' },
    };
    setClients((prev) => [newClient, ...prev]);
    navigate('/admin/clients/new');
  };

  const handleExport = async () => {
    try {
      const { csv } = await runClientIoWorker<{ csv: string }>({ action: 'exportCsv', clients });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'clients.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
      alert('Export failed. Please try again.');
    }
  };

  const handleImportClick = () => importRef.current?.click();

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const { rows, error } = await runClientIoWorker<{ rows: unknown[]; error?: string }>({ action: 'importJson', text });
      if (error) {
        alert(error);
        return;
      }
      if (Array.isArray(rows)) {
        const normalized: ClientRow[] = rows.map((c, idx) => normalizeClient(c, idx));
        setClients(normalized);
      }
    } catch (err) {
      console.error('Import failed', err);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF]">
      <input ref={importRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
      {showFiltersOverlay && (
        <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setShowFiltersOverlay(false)}>
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Filters</h3>
              <button onClick={() => setShowFiltersOverlay(false)} className="text-gray-500 hover:text-gray-700">
                <Icons.Close size={18} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Search</p>
                <div className="relative">
                  <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name, email, phone or location…"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300"
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Status</p>
                <div className="space-y-2">
                  {['Active', 'Prospect', 'Inactive', 'Blocked', 'VIP'].map((s) => (
                    <label key={s} className="flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={status === s}
                        onChange={() => setStatus(status === s ? 'All' : (s as Status))}
                        className="rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Assigned Agent</p>
                <select
                  value={agent}
                  onChange={(e) => setAgent(e.target.value as string | 'All')}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="All">All Agents</option>
                  <option value="Lisa Brown">Lisa Brown</option>
                  <option value="Alex Morgan">Alex Morgan</option>
                  <option value="Sarah Jenkins">Sarah Jenkins</option>
                  <option value="John Doe">John Doe</option>
                  <option value="Mike Ross">Mike Ross</option>
                </select>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Lead Source</p>
                <div className="flex flex-wrap gap-2">
                  {['Website', 'WhatsApp', 'Referral', 'Walk-in', 'Other'].map((src) => (
                    <button
                      key={src}
                      onClick={() => setSource(source === src ? 'All' : (src as Source))}
                      className={`px-3 py-1.5 rounded-full text-sm border ${source === src ? 'bg-primary-50 text-primary-700 border-primary-200' : 'bg-white text-gray-700 border-gray-200'
                        }`}
                    >
                      {src}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-2">Last Interaction</p>
                <input type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={() => { setSearch(''); setStatus('All'); setSource('All'); setAgent('All'); }}
                className="px-4 py-2 text-sm font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Reset
              </button>
              <button
                onClick={() => setShowFiltersOverlay(false)}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
       <header className="bg-white/95 backdrop-blur border border-border-subtle rounded-lg mx-2 mt-2 px-2 py-1 sm:rounded-2xl sm:mx-4 sm:mt-4 sm:px-6 sm:py-5 sticky top-0 z-20 shadow-sm">
        {/* ---------- TOP BAR: Breadcrumb & Primary Actions ---------- */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          {/* Breadcrumb */}
          <Breadcrumb />

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <div className="hidden sm:flex flex-wrap items-center gap-2">
              <Button
                unstyled
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                type="button"
              >
                <Icons.Globe size={14} />
                <span>US</span>
                <Icons.ChevronDown size={10} className="text-gray-400" />
              </Button>
              <Button
                unstyled
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                type="button"
              >
                <Icons.DollarSign size={14} />
                <span>USD</span>
                <Icons.ChevronDown size={10} className="text-gray-400" />
              </Button>
            </div>
            <Button
              unstyled
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
            >
              <Icons.Export size={14} />
              <span>Export</span>
            </Button>

            <Button
              unstyled
              onClick={handleImportClick}
              className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
            >
              <Icons.Download size={14} />
              <span>Import</span>
            </Button>

            <Button
              unstyled
              onClick={handleAddClient}
              className="px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm bg-primary-500 text-white rounded-md md:rounded-lg font-medium transition-all"
            >
              <span className="hidden md:inline">+ New Client</span>
              <span className="md:hidden">New</span>
            </Button>
          </div>
        </div>


        {/* ---------- STATS GRID ---------- */}
        <StatsGrid
          className="mb-4"
          items={[
            { label: 'Total Clients', value: '128', icon: Icons.Users, colorClass: 'bg-primary-500' },
            { label: 'Active Clients', value: '94', icon: Icons.CheckCircle, colorClass: 'bg-green-500' },
            { label: 'Upcoming Trips', value: '24', icon: Icons.Calendar, colorClass: 'bg-blue-500' },
            { label: 'High Value', value: '18', icon: Icons.DollarSign, colorClass: 'bg-amber-500' },
          ]}
        />

        {/* ---------- SEARCH & FILTER BAR ---------- */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:flex-1">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clients..."
              className="w-full pl-10 pr-4 py-2 sm:py-2.5 text-sm bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300"
            />
          </div>
          <button
            onClick={() => { setShowFiltersOverlay(true); setShowFilters(true); }}
            className={`w-full sm:w-auto flex items-center justify-center gap-1 px-4 py-2 sm:py-2.5 text-sm font-medium rounded-xl border transition-all shadow-sm ${showFilters
              ? 'bg-primary-50 text-primary-700 border-primary-200'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
          >
            <Icons.Filter size={16} />
            <span className="whitespace-nowrap">Show Filters</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            {shouldVirtualize ? (
              <div className="min-w-[1720px]">
                <div className="grid grid-cols-[52px_130px_220px_240px_140px_90px_80px_120px_120px_160px_170px_198px] bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap px-4 py-3 [&>div]:pr-4">
                  <div></div>
                  <div>Client ID</div>
                  <div>Client</div>
                  <div>Contact</div>
                  <div>Location</div>
                  <div>Enquiries</div>
                  <div>Trips</div>
                  <div>Revenue</div>
                  <div>Status</div>
                  <div>Assigned</div>
                  <div>Last Interaction</div>
                  <div className="sticky right-0 bg-gray-50 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)] pr-0">Actions</div>
                </div>
                <VirtualList
                  className="overflow-y-auto overflow-x-hidden"
                  height={listHeight}
                  items={filtered}
                  rowHeight={rowHeight}
                  renderRow={(client) => renderVirtualRow(client)}
                />
              </div>
            ) : (
              <table className="w-full text-left border-collapse [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3">
              <thead className="sticky top-0 z-10">
                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  <th className="px-4 py-3 w-10"></th>
                  <th className="px-4 py-3">Client ID</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Enquiries</th>
                  <th className="px-4 py-3">Trips</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Last Interaction</th>
                  <th className="px-4 py-3 sticky right-0 bg-gray-50 shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} className="py-12">
                      <div className="max-w-sm mx-auto bg-white rounded-2xl border border-dashed border-gray-200 p-6 text-center shadow-sm">
                        <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                          <Icons.Filter size={20} />
                        </div>
                        <p className="text-sm font-semibold text-gray-900">No clients found</p>
                        <p className="text-xs text-gray-500 mt-1">Try adjusting your filters or add a new client.</p>
                        <button className="mt-3 px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600" onClick={() => { setSearch(''); setStatus('All'); setSource('All'); setAgent('All'); }}>
                          Clear Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                {filtered.map((client) => {
                  const Icon = methodIcon[client.lastInteraction.method];
                  return (
                    /* 1. Removed hover:bg-orange-50/30 and group */
                    <tr key={client.id} className="border-b border-gray-100">
                      <td className="px-4 py-3">
                        <input type="checkbox" className="rounded border-gray-300 text-primary-500 focus:ring-primary-500" />
                      </td>
                      <td onClick={() => openDetail(client.id)} className="px-4 py-3 text-sm font-semibold text-primary-600 cursor-pointer">
                        {client.id}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button onClick={() => openDetail(client.id)} className="text-sm font-bold text-gray-900 hover:text-primary-600">
                          {client.name}
                        </button>
                        <div className="text-[11px] text-gray-500">Created {client.created}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        <div className="flex flex-col">
                          <span>{client.email}</span>
                          <span className="text-xs text-gray-500">{client.phone}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{client.location}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{client.enquiries}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{client.trips}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{client.revenue}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_TONE[client.status]}`}>
                          {client.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-bold text-gray-600 border border-gray-200">
                            {client.assignedTo.name.charAt(0)}
                          </div>
                          <span className="text-sm text-gray-800 truncate max-w-[120px]">{client.assignedTo.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-sm text-gray-700">
                          <Icon size={12} className="text-gray-400" />
                          <span>{client.lastInteraction.date}</span>
                        </div>
                      </td>
                      {/* 2. Removed group-hover from background color */}
                      <td className="px-4 py-3 whitespace-nowrap sticky right-0 bg-white shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.05)] z-20 focus-within:z-50">
                        <div className="flex items-center gap-1">
                          {/* Action Buttons */}
                          <button className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="Call">
                            <Icons.Phone size={14} />
                          </button>
                          <button className="p-1.5 text-gray-400 hover:text-green-600 rounded-md hover:bg-green-50" title="WhatsApp">
                            <Icons.WhatsApp size={14} />
                          </button>
                          <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-blue-50" title="Email">
                            <Icons.Email size={14} />
                          </button>
                          <button onClick={() => openDetail(client.id)} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-md hover:bg-gray-100" title="View">
                            <Icons.Preview size={14} />
                          </button>

                          {/* The Menu Wrapper */}
                          <div className="relative">
                            <ActionMenu
                              actions={[
                                { label: 'View', onSelect: () => openDetail(client.id) },
                                {
                                  label: 'Duplicate',
                                  onSelect: () => {
                                    const duplicatedClient = { ...client, id: `${client.id}-COPY`, name: `${client.name} (Copy)` };
                                    setClients((prev) => [duplicatedClient, ...prev]);
                                  },
                                },
                                { label: 'Delete', onSelect: () => setClients((prev) => prev.filter((c) => c.id !== client.id)), tone: 'danger' },
                              ]}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            )}

          </div>
        </div>
      </main>
    </div>
  );
};
