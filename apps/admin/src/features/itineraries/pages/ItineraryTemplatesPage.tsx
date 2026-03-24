import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../../Icons';

type TemplateStatus = 'Active' | 'Inactive';

interface ItineraryTemplate {
  id: string;
  name: string;
  destinationSummary: string;
  durationLabel: string;
  category?: string;
  tags: string[];
  paxSummary?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isDefaultForDestination?: boolean;
  isActive: boolean;
}

const mockTemplates: ItineraryTemplate[] = [
  {
    id: 'TPL-1001',
    name: 'Bali 5D4N Honeymoon',
    destinationSummary: 'Bali, Indonesia',
    durationLabel: '5D / 4N',
    category: 'Honeymoon',
    tags: ['bali', 'beach', 'luxury'],
    paxSummary: '2 Adults',
    createdBy: 'Alex Morgan',
    createdAt: '2025-01-05',
    updatedAt: '2025-02-10',
    isDefaultForDestination: true,
    isActive: true
  },
  {
    id: 'TPL-1002',
    name: 'Swiss Alps Family Escape',
    destinationSummary: 'Zurich, Lucerne',
    durationLabel: '7D / 6N',
    category: 'Family',
    tags: ['family', 'mountain', 'switzerland'],
    paxSummary: '2 Adults, 2 Children',
    createdBy: 'Sarah Jenkins',
    createdAt: '2024-12-12',
    updatedAt: '2025-01-20',
    isDefaultForDestination: false,
    isActive: true
  },
  {
    id: 'TPL-1003',
    name: 'Corporate Singapore Express',
    destinationSummary: 'Singapore',
    durationLabel: '3D / 2N',
    category: 'Corporate',
    tags: ['singapore', 'city', 'short break'],
    paxSummary: '10 Pax',
    createdBy: 'Mike Ross',
    createdAt: '2024-11-01',
    updatedAt: '2024-11-15',
    isDefaultForDestination: false,
    isActive: false
  }
];

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

export const ItineraryTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [destination, setDestination] = useState('All');
  const [status, setStatus] = useState<'All' | TemplateStatus>('All');
  const [onlyDefault, setOnlyDefault] = useState(false);

  const categories = ['Honeymoon', 'Family', 'Group', 'Corporate', 'Weekend', 'Custom'];
  const destinations = ['Bali', 'Singapore', 'Switzerland', 'London', 'New York'];

  const filtered = useMemo(() => {
    return mockTemplates.filter((tpl) => {
      const haystack = `${tpl.name} ${tpl.destinationSummary} ${tpl.category ?? ''} ${tpl.tags.join(' ')}`.toLowerCase();
      const matchesSearch = haystack.includes(search.toLowerCase());
      const matchesCategory = category === 'All' || tpl.category === category;
      const matchesDestination = destination === 'All' || tpl.destinationSummary.toLowerCase().includes(destination.toLowerCase());
      const matchesStatus = status === 'All' || (status === 'Active' ? tpl.isActive : !tpl.isActive);
      const matchesDefault = !onlyDefault || tpl.isDefaultForDestination;
      return matchesSearch && matchesCategory && matchesDestination && matchesStatus && matchesDefault;
    });
  }, [search, category, destination, status, onlyDefault]);

  const handleUse = (id: string) => {
    console.log('Use template', id);
  };

  const handleEdit = (id: string) => {
    console.log('Edit template', id);
  };

  const handleDuplicate = (tpl: ItineraryTemplate) => {
    console.log('Duplicate template', tpl.id);
  };

  const handleDelete = (tpl: ItineraryTemplate) => {
    console.log('Delete template', tpl.id);
  };

  const handlePreview = (tpl: ItineraryTemplate) => {
    console.log('Preview template', tpl.id);
  };

  const TagPill: React.FC<{ text: string }> = ({ text }) => (
    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-semibold border border-gray-200">{text}</span>
  );

  const statusBadge = (tpl: ItineraryTemplate) => (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
        tpl.isActive ? 'bg-green-50 text-green-700 border-green-100' : 'bg-gray-100 text-gray-600 border-gray-200'
      }`}
    >
      {tpl.isActive ? 'Active' : 'Inactive'}
    </span>
  );

  const gridView = (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {filtered.map((tpl) => (
        <div key={tpl.id} className={`${cardClass} p-4 hover:shadow-md transition`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-gray-900">{tpl.name}</p>
              <p className="text-xs text-gray-600">
                {tpl.destinationSummary} • {tpl.durationLabel}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                {tpl.category && <TagPill text={tpl.category} />}
                {tpl.isDefaultForDestination && <TagPill text="Default for destination" />}
              </div>
            </div>
            {statusBadge(tpl)}
          </div>

          <div className="flex flex-wrap gap-1 mt-3">
            {tpl.tags.slice(0, 3).map((tag) => (
              <TagPill key={tag} text={tag} />
            ))}
            {tpl.tags.length > 3 && <TagPill text={`+${tpl.tags.length - 3} more`} />}
          </div>

          <div className="mt-3 text-xs text-gray-600 space-y-1">
            <p>Created by {tpl.createdBy}</p>
            <p>
              Created on {tpl.createdAt} · Updated {tpl.updatedAt}
            </p>
            {tpl.paxSummary && <p>Pax: {tpl.paxSummary}</p>}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => handleUse(tpl.id)}
              className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold shadow-sm hover:bg-primary-600"
            >
              Use Template
            </button>
            <div className="flex items-center gap-2 text-gray-500">
              <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handlePreview(tpl)}>
                <Icons.Preview size={16} />
              </button>
              <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleEdit(tpl.id)}>
                <Icons.Edit size={16} />
              </button>
              <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleDuplicate(tpl)}>
                <Icons.Copy size={16} />
              </button>
              <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleDelete(tpl)}>
                <Icons.Delete size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const tableView = (
    <div className={`${cardClass} overflow-hidden`}>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 uppercase bg-gray-50">
              <th className="px-3 py-3 text-left font-semibold">Template Name</th>
              <th className="px-3 py-3 text-left font-semibold">Destination / Duration</th>
              <th className="px-3 py-3 text-left font-semibold">Category</th>
              <th className="px-3 py-3 text-left font-semibold">Tags</th>
              <th className="px-3 py-3 text-left font-semibold">Created By</th>
              <th className="px-3 py-3 text-left font-semibold">Created On</th>
              <th className="px-3 py-3 text-left font-semibold">Updated On</th>
              <th className="px-3 py-3 text-left font-semibold">Status</th>
              <th className="px-3 py-3 text-left font-semibold">Default</th>
              <th className="px-3 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((tpl) => (
              <tr key={tpl.id} className="hover:bg-orange-50/40 transition-colors">
                <td className="px-3 py-3 text-primary-600 font-semibold">
                  <button onClick={() => handleUse(tpl.id)} className="hover:underline">
                    {tpl.name}
                  </button>
                </td>
                <td className="px-3 py-3 text-gray-700">
                  {tpl.destinationSummary} · {tpl.durationLabel}
                </td>
                <td className="px-3 py-3 text-gray-700">{tpl.category || '—'}</td>
                <td className="px-3 py-3 text-gray-700 truncate max-w-xs">{tpl.tags.join(', ')}</td>
                <td className="px-3 py-3 text-gray-700">{tpl.createdBy}</td>
                <td className="px-3 py-3 text-gray-700">{tpl.createdAt}</td>
                <td className="px-3 py-3 text-gray-700">{tpl.updatedAt}</td>
                <td className="px-3 py-3">{statusBadge(tpl)}</td>
                <td className="px-3 py-3 text-gray-700">{tpl.isDefaultForDestination ? 'Yes' : 'No'}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2 text-gray-500">
                    <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handlePreview(tpl)}>
                      <Icons.Preview size={16} />
                    </button>
                    <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleEdit(tpl.id)}>
                      <Icons.Edit size={16} />
                    </button>
                    <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleDuplicate(tpl)}>
                      <Icons.Copy size={16} />
                    </button>
                    <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50" onClick={() => handleDelete(tpl)}>
                      <Icons.Delete size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <div className="p-8 text-center text-gray-600">
          <p className="text-lg font-semibold text-gray-900 mb-2">No templates match your filters.</p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setDestination('All');
              setStatus('All');
              setOnlyDefault(false);
            }}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );

  const emptyState = (
    <div className={`${cardClass} p-10 text-center`}>
      <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-orange-50 text-primary-600 flex items-center justify-center border border-orange-100">
        <Icons.Template size={20} />
      </div>
      <p className="text-lg font-semibold text-gray-900 mb-2">No templates yet</p>
      <p className="text-sm text-gray-600 mb-4">Save an itinerary as a template or create a new one from scratch.</p>
      <button
        onClick={() => navigate('/itineraries')}
        className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
      >
        Create Template
      </button>
    </div>
  );

  return (
    <div className="flex h-full bg-[#F7F7F7] p-6">
      <div className="flex-1 space-y-4">
        <div className={`${cardClass} px-6 py-5`}>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Icons.Home size={14} />
            <span>Home</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span>Itineraries</span>
            <Icons.ChevronRight size={14} className="text-gray-400" />
            <span className="text-gray-900 font-semibold">Templates</span>
          </div>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Itinerary Templates</h1>
              <p className="text-sm text-gray-600 mt-1">Manage reusable templates for faster itinerary creation.</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">Import</button>
              <button className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50">Export</button>
              <button
                onClick={() => navigate('/itineraries')}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600"
              >
                + New Template
              </button>
            </div>
          </div>
        </div>

        <div className={`${cardClass} p-4 space-y-3`}>
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="flex-1 flex items-center gap-2">
              <Icons.Search size={16} className="text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                placeholder="Search templates by name, destination, category, or tag..."
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('grid')}
                className={`p-2 rounded-lg border ${view === 'grid' ? 'bg-orange-50 border-primary-200 text-primary-700' : 'border-gray-200 text-gray-500'}`}
              >
                <Icons.GridView size={16} />
              </button>
              <button
                onClick={() => setView('table')}
                className={`p-2 rounded-lg border ${view === 'table' ? 'bg-orange-50 border-primary-200 text-primary-700' : 'border-gray-200 text-gray-500'}`}
              >
                <Icons.ListView size={16} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
            >
              <option value="All">All Destinations</option>
              {destinations.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={onlyDefault} onChange={() => setOnlyDefault((v) => !v)} className="text-primary-500" />
              Only default templates
            </label>
          </div>
        </div>

        {mockTemplates.length === 0 ? emptyState : view === 'grid' ? gridView : tableView}
      </div>
    </div>
  );
};

export default ItineraryTemplatesPage;
