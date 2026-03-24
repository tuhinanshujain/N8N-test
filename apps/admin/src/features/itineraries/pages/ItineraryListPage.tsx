import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Icons } from '../../Icons';
import { Breadcrumb } from '../../Breadcrumb';
import { ItinerariesCardGrid } from '../components/ItinerariesCardGrid';
import { ActionMenu, Button, toast } from '@travnet/ui';
import { VirtualList } from '../../settings/components/VirtualList';
import { listItineraries, createItinerary, updateItinerary, deleteItinerary } from '../itineraries.api';

type Status = 'Draft' | 'Published' | 'Archived';

interface ItineraryRow {
  id: string;
  name: string;
  destinations: string[];
  days: number;
  nights: number;
  validUntil: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  status: Status;
}

const STATUS_TONE: Record<Status, string> = {
  Draft: 'bg-gray-50 text-gray-700 border-gray-200',
  Published: 'bg-green-50 text-green-700 border-green-100',
  Archived: 'bg-red-50 text-red-700 border-red-100',
};

const cardClass = 'bg-white rounded-2xl border border-gray-200 shadow-sm';

const mapStatus = (status?: string): Status => {
  if (!status) return 'Draft';
  const normalized = status.toString().toLowerCase();
  if (normalized === 'draft') return 'Draft';
  if (['sent', 'published', 'approved'].includes(normalized)) return 'Published';
  if (['rejected', 'expired', 'archived'].includes(normalized)) return 'Archived';
  return 'Draft';
};

const toItineraryRow = (item: any): ItineraryRow => ({
  id: item.id,
  name: item.title || item.name || item.id,
  destinations: item.destinations || (item.destination ? [item.destination] : []),
  days: item.dayCount ?? item.days ?? item.ItineraryDay?.length ?? 0,
  nights: item.nights ?? 0,
  validUntil: item.validUntil || (item.endDate ? new Date(item.endDate).toISOString().slice(0, 10) : ''),
  createdBy: item.createdBy || '',
  createdAt: item.createdAt ? new Date(item.createdAt).toLocaleString() : '',
  updatedAt: item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '',
  status: mapStatus(item.status),
});

type CsvWorkerInput =
  | { action: 'export'; rows: ItineraryRow[] }
  | { action: 'import'; text: string };

const runCsvWorker = async <T,>(payload: CsvWorkerInput): Promise<T> => {
  const workerSource = `
    const normalizeStatus = (value) => {
      if (!value) return "Draft";
      const lower = String(value).toLowerCase();
      if (lower === "published") return "Published";
      if (lower === "archived") return "Archived";
      return "Draft";
    };

    self.onmessage = (event) => {
      const data = event.data || {};
      if (data.action === "export") {
        const header = ["id","name","destinations","days","nights","validUntil","createdBy","createdAt","updatedAt","status"];
        const rows = (data.rows || []).map((item) => [
          item.id,
          item.name,
          (item.destinations || []).join("; "),
          item.days,
          item.nights,
          item.validUntil,
          item.createdBy,
          item.createdAt,
          item.updatedAt,
          item.status
        ]);
        const csv = [header.join(","), ...rows.map((r) => r.map((v) => "\\""+String(v ?? "").replace(/\\"/g, "\\"\\"")+"\\"").join(","))].join("\\n");
        self.postMessage({ csv });
        return;
      }

      const text = String(data.text || "");
      const lines = text.trim().split(/\\r?\\n/);
      if (!lines.length) {
        self.postMessage({ rows: [] });
        return;
      }
      const [headerLine, ...rawRows] = lines;
      const headers = (headerLine || "").split(",").map((h) => h.trim().replace(/\\"/g, ""));
      const idx = (name, fallback) => {
        const index = headers.indexOf(name);
        return index >= 0 ? index : fallback;
      };
      const idIndex = idx("id", 0);
      const nameIndex = idx("name", 1);
      const destIndex = idx("destinations", 2);
      const daysIndex = idx("days", -1);
      const nightsIndex = idx("nights", -1);
      const validUntilIndex = idx("validUntil", -1);
      const createdByIndex = idx("createdBy", -1);
      const createdAtIndex = idx("createdAt", -1);
      const updatedAtIndex = idx("updatedAt", -1);
      const statusIndex = idx("status", 9);

      const now = new Date().toISOString().slice(0, 16).replace("T", " ");
      const rows = rawRows
        .map((line) => line.split(",").map((cell) => cell.replace(/^\\"|\\"$/g, "")))
        .filter((cols) => cols.length > 1)
        .map((cols, rowIndex) => ({
          id: cols[idIndex] || "ITY-IMPORT-" + (rowIndex + 1),
          name: cols[nameIndex] || "Imported Itinerary",
          destinations: (cols[destIndex] || "Unknown").split(";").map((d) => d.trim()).filter(Boolean),
          days: Number(cols[daysIndex]) || 1,
          nights: Number(cols[nightsIndex]) || 0,
          validUntil: cols[validUntilIndex] || "2025-12-31",
          createdBy: cols[createdByIndex] || "Imported",
          createdAt: cols[createdAtIndex] || now,
          updatedAt: cols[updatedAtIndex] || now,
          status: normalizeStatus(cols[statusIndex])
        }));

      self.postMessage({ rows });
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

const ItineraryListPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [itineraries, setItineraries] = useState<ItineraryRow[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<Status | 'All'>('All');
  const [destination, setDestination] = useState('');
  const [createdBy, setCreatedBy] = useState<string | 'All'>('All');
  const [validFrom, setValidFrom] = useState('');
  const [validTo, setValidTo] = useState('');
  const [sortBy, setSortBy] = useState<keyof ItineraryRow>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const importRef = useRef<HTMLInputElement | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: apiItineraries = [], isLoading: isRequesting } = useQuery({
    queryKey: ['itineraries', 'list'],
    queryFn: async () => {
      const response = await listItineraries({ page: 1, limit: 200 });
      return Array.isArray(response.items) ? response.items : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    const nextItineraries = Array.isArray(apiItineraries) ? apiItineraries.map(toItineraryRow) : [];
    const isSame =
      itineraries.length === nextItineraries.length &&
      itineraries.every((item, idx) => {
        const next = nextItineraries[idx];
        return (
          next &&
          item.id === next.id &&
          item.name === next.name &&
          item.destinations.join(',') === next.destinations.join(',') &&
          item.createdBy === next.createdBy &&
          item.status === next.status
        );
      });

    if (!isSame) {
      setItineraries(nextItineraries);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiItineraries]);


  const filtered = useMemo(() => {
    const filteredItems = itineraries.filter((i) => {
      const searchMatch =
        i.id.toLowerCase().includes(search.toLowerCase()) ||
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.destinations.join(',').toLowerCase().includes(search.toLowerCase());
      const statusMatch = status === 'All' || i.status === status;
      const destMatch = destination.trim() === '' || i.destinations.some((d) => d.toLowerCase().includes(destination.toLowerCase()));
      const creatorMatch = createdBy === 'All' || i.createdBy === createdBy;
      const validDate = new Date(i.validUntil);
      const fromOk = !validFrom || validDate >= new Date(validFrom);
      const toOk = !validTo || validDate <= new Date(validTo);
      return searchMatch && statusMatch && destMatch && creatorMatch && fromOk && toOk;
    });

    const sortedItems = [...filteredItems].sort((a, b) => {
      const values = {
        id: a.id.localeCompare(b.id),
        name: a.name.localeCompare(b.name),
        destinations: a.destinations.join(',').localeCompare(b.destinations.join(',')),
        days: a.days - b.days,
        nights: a.nights - b.nights,
        validUntil: new Date(a.validUntil).getTime() - new Date(b.validUntil).getTime(),
        createdBy: a.createdBy.localeCompare(b.createdBy),
        createdAt: new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        updatedAt: new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
        status: a.status.localeCompare(b.status),
      } as const;

      const diff = values[sortBy] ?? 0;
      return sortDirection === 'asc' ? diff : -diff;
    });

    return sortedItems;
  }, [itineraries, search, status, destination, createdBy, validFrom, validTo, sortBy, sortDirection]);

  const navigateToDetail = (id: string) => navigate(`/admin/itineraries/${encodeURIComponent(id)}`);

  const [shareRow, setShareRow] = useState<ItineraryRow | null>(null);

  const getShareUrl = (id: string) => `${window.location.origin}/itineraries/${encodeURIComponent(id)}`;

  const handleSort = (field: keyof ItineraryRow) => {
    if (field === 'status') {
      // status sorting is supported
    }
    setSortBy((prev) => {
      if (prev === field) {
        setSortDirection((dir) => (dir === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortDirection('asc');
      }
      return field;
    });
  };

  const handleShowShare = (row: ItineraryRow) => {
    setShareRow(row);
  };

  const handleShareWhatsapp = () => {
    if (!shareRow) return;
    const shareUrl = getShareUrl(shareRow.id);
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const handleShareTelegram = () => {
    if (!shareRow) return;
    const shareUrl = getShareUrl(shareRow.id);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareRow.name)}`, '_blank');
  };

  const handleShareMail = () => {
    if (!shareRow) return;
    const shareUrl = getShareUrl(shareRow.id);
    window.location.href = `mailto:?subject=${encodeURIComponent('Check out this itinerary')}&body=${encodeURIComponent(`View itinerary: ${shareUrl}`)}`;
  };

  const handleShareCopy = async () => {
    if (!shareRow) return;
    const shareUrl = getShareUrl(shareRow.id);
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied to clipboard.');
    } catch (err) {
      console.error(err);
      toast.error('Copy failed.');
    }
  };

  const handleCloseShare = () => setShareRow(null);

  const handleDuplicate = async (row: ItineraryRow) => {
    try {
      const payload = {
        title: `${row.name} (Copy)`,
        destination: row.destinations?.[0] || '',
        startDate: row.validUntil ? new Date(row.validUntil).toISOString() : undefined,
        endDate: row.validUntil ? new Date(row.validUntil).toISOString() : undefined,
        numberOfPax: row.days || undefined,
        status: 'DRAFT',
      };
      const created = await createItinerary(payload);
      const createdRow = toItineraryRow(created);
      setItineraries((prev) => [createdRow, ...prev]);
      queryClient.invalidateQueries({ queryKey: ['itineraries', 'list'] });
      navigateToDetail(createdRow.id);
    } catch (error: any) {
      console.error('Duplicate itinerary failed', error);
      const responseData = error?.response?.data;
      const message =
        responseData?.error?.details ||
        responseData?.error?.message ||
        responseData?.message ||
        JSON.stringify(responseData) ||
        error?.message ||
        'Failed to duplicate itinerary. Please try again.';
      alert(`Failed to duplicate itinerary: ${message}`);
    }
  };

  const handleShare = (id: string) => {
    const url = `${window.location.origin}/itineraries/${encodeURIComponent(id)}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(
        () => alert('Link copied to clipboard.'),
        () => window.prompt('Copy this link:', url)
      );
    } else {
      window.prompt('Copy this link:', url);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this itinerary?')) return;
    try {
      await deleteItinerary(id);
      setItineraries((prev) => prev.filter((i) => i.id !== id));
      queryClient.invalidateQueries({ queryKey: ['itineraries', 'list'] });
    } catch (error) {
      console.error('Delete itinerary failed', error);
      alert('Failed to delete itinerary. Please try again.');
    }
  };

  const handleCreate = async () => {
    try {
      const timestamp = Date.now().toString().slice(-4);
      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const payload = {
        title: 'New Itinerary',
        destination: 'Unassigned',
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        numberOfPax: 2,
        status: 'DRAFT',
        totalCost: 0,
        currency: 'USD',
        days: [
          {
            dayNumber: 1,
            date: start.toISOString(),
            title: 'Day 1',
            description: 'Quick start plan',
            activities: [],
          },
        ],
      };

      const created = await createItinerary(payload);
      const createdRow = toItineraryRow(created);
      setItineraries((prev) => [createdRow, ...prev]);
      queryClient.invalidateQueries({ queryKey: ['itineraries', 'list'] });
      navigate(`/admin/itineraries/${encodeURIComponent(createdRow.id)}`);
    } catch (error: any) {
      console.error('Create itinerary failed', error);
      const responseData = error?.response?.data;
      const message =
        responseData?.error?.details ||
        responseData?.error?.message ||
        responseData?.message ||
        JSON.stringify(responseData) ||
        error?.message ||
        'Failed to create itinerary. Please try again.';
      alert(`Failed to create itinerary: ${message}`);
    }
  };

  const handleExport = async () => {
    try {
      const { csv } = await runCsvWorker<{ csv: string }>({ action: 'export', rows: itineraries });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'itineraries.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
      alert('Export failed. Please try again.');
    }
  };

  const handleImportClick = () => importRef.current?.click();

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const text = String(reader.result || '');
        const { rows } = await runCsvWorker<{ rows: ItineraryRow[] }>({ action: 'import', text });

        if (!rows.length) {
          alert('No rows found in CSV.');
          return;
        }

        const createdRows: ItineraryRow[] = [];
        const errors: string[] = [];

        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          try {
            const payload = {
              title: row.name || `Imported Itinerary ${Date.now()}-${i}`,
              destination: row.destinations?.[0] || 'Unassigned',
              startDate: row.validUntil ? new Date(row.validUntil).toISOString() : undefined,
              endDate: row.validUntil ? new Date(row.validUntil).toISOString() : undefined,
              numberOfPax: row.days > 0 ? row.days : 1,
              status: row.status?.toUpperCase() || 'DRAFT',
              totalCost: 0,
              currency: 'USD',
            };

            const created = await createItinerary(payload);
            createdRows.push(toItineraryRow(created));
          } catch (error: any) {
            console.error(`Failed to create itinerary from CSV row ${i + 1}`, error);
            const msg =
              error?.response?.data?.error?.message ||
              error?.response?.data?.message ||
              error?.message ||
              'Unknown error';
            errors.push(`Row ${i + 1}: ${msg}`);
          }
        }

        if (createdRows.length) {
          setItineraries((prev) => [...createdRows, ...prev]);
          queryClient.invalidateQueries({ queryKey: ['itineraries', 'list'] });
        }

        const summaryMessage = `Imported ${createdRows.length}/${rows.length} itineraries.`;
        if (errors.length) {
          console.warn('Import with partial errors', errors);
          alert(`${summaryMessage}\nSome rows failed:\n${errors.join('\n')}`);
        } else {
          alert(summaryMessage);
        }
      } catch (err) {
        console.error('Import failed', err);
        alert('Import failed. Please check the file format.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    setSearch('');
    setStatus('All');
    setDestination('');
    setCreatedBy('All');
    setValidFrom('');
    setValidTo('');
  };

  const empty = itineraries.length === 0;
  const noneMatch = !empty && filtered.length === 0;
  const shouldVirtualizeListView = viewMode === 'list' && filtered.length > 120;
  const listRowHeight = 56;
  const listHeight = Math.min(650, Math.max(240, filtered.length * listRowHeight));

  const renderVirtualRow = (row: ItineraryRow) => {
    return (
      <div
        className="h-full grid grid-cols-[160px_260px_220px_110px_150px_170px_170px_170px_120px_200px] items-center px-4 py-3 text-sm border-b border-gray-100 hover:bg-orange-50/40 transition-colors [&>div]:pr-4"
      >
        <div className="text-primary-600 font-semibold whitespace-nowrap">
          <button onClick={() => navigateToDetail(row.id)} className="hover:underline">
            {row.id}
          </button>
        </div>
        <div className="text-gray-900 font-semibold min-w-0">
          <div className="truncate max-w-[240px]" title={row.name}>
            {row.name}
          </div>
        </div>
        <div className="text-gray-700 min-w-0">
          <div className="truncate max-w-[200px]" title={row.destinations.join(', ')}>
            {row.destinations.join(', ')}
          </div>
        </div>
        <div className="text-gray-700 whitespace-nowrap">
          {row.days}D / {row.nights}N
        </div>
        <div className="text-gray-700 whitespace-nowrap">Valid until {row.validUntil}</div>
        <div className="text-gray-900 min-w-0">
          <div className="truncate max-w-[160px]" title={row.createdBy}>
            {row.createdBy}
          </div>
        </div>
        <div className="text-gray-700 whitespace-nowrap">
          <div className="truncate max-w-[160px]" title={row.createdAt}>
            {row.createdAt}
          </div>
        </div>
        <div className="text-gray-700 whitespace-nowrap">
          <div className="truncate max-w-[160px]" title={row.updatedAt}>
            {row.updatedAt}
          </div>
        </div>
        <div className="whitespace-nowrap">
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_TONE[row.status]}`}>
            {row.status}
          </span>
        </div>
        <div className="whitespace-nowrap">
          <div className="flex items-center gap-2">
            <button onClick={() => navigateToDetail(row.id)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
              <Icons.Preview size={16} />
            </button>
            <button onClick={() => navigateToDetail(row.id)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
              <Icons.Edit size={16} />
            </button>
            <button onClick={() => handleDuplicate(row)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
              <Icons.Copy size={16} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleShowShare(row);
              }}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100"
            >
              <Icons.Share size={16} />
            </button>
            <ActionMenu
              actions={[
                { label: 'View', onSelect: () => navigateToDetail(row.id) },
                { label: 'Duplicate', onSelect: () => handleDuplicate(row) },
                { label: 'Delete', onSelect: () => handleDelete(row.id), tone: 'danger' },
              ]}
            />
          </div>
        </div>
      </div>
    );
  };

  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setViewMode('card');
      } else {
        setViewMode('list');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <div className="h-full overflow-y-auto bg-[#F7F7F7] sm:p-2 lg:p-4 space-y-2 lg:space-y-4">
        <input type="file" ref={importRef} className="hidden" accept=".csv" onChange={handleImport} />

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm sticky top-0 z-20 px-4 py-3 sm:px-5 sm:py-4 space-y-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="mb-1">
                <Breadcrumb />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-start md:justify-end">
              <Button
                unstyled
                onClick={() => setFiltersOpen(true)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
              >
                Filters
              </Button>
              <Button
                unstyled
                onClick={handleExport}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
              >
                Export
              </Button>
              <Button
                unstyled
                onClick={handleImportClick}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
              >
                Import
              </Button>
              <Button
                unstyled
                onClick={handleCreate}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600 transition"
              >
                + Create Itinerary
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Total Itineraries', value: itineraries.length, icon: Icons.ListView },
              { label: 'Published', value: itineraries.filter((i) => i.status === 'Published').length, icon: Icons.CheckCircle },
              { label: 'Drafts', value: itineraries.filter((i) => i.status === 'Draft').length, icon: Icons.File },
              { label: 'Archived', value: itineraries.filter((i) => i.status === 'Archived').length, icon: Icons.Archive },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className={`${cardClass} p-4 flex items-center gap-3`}>
                  <span className="p-3 rounded-xl bg-orange-50 text-primary-600 border border-orange-100 shadow-sm">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase">{stat.label}</p>
                    <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-3 flex-1 min-w-0">
              <div className="flex h-10 items-center gap-3 flex-1 min-w-0 bg-gray-50 px-2 rounded-xl border border-gray-200 transition-all focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100">
                <div className="relative flex-1">
                  <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    type="text"
                    placeholder="Search by itinerary ID, name, or destination..."
                    className="h-8 w-full pl-10 pr-4 text-sm bg-transparent border-none focus:ring-0 placeholder:text-gray-400 text-gray-900"
                  />
                </div>
              </div>
            </div>

            <div className="hidden md:flex h-10 items-center bg-white border border-gray-200 px-1 rounded-lg shadow-sm">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setViewMode('card')}
                  className={`h-8 flex items-center gap-1.5 rounded-md font-bold transition-all px-2 text-[11px] md:px-3 md:text-xs ${
                    viewMode === 'card' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icons.GridView size={12} className="md:hidden" />
                  <Icons.GridView size={14} className="hidden md:block" />
                  Cards
                </button>

                <button
                  onClick={() => setViewMode('list')}
                  className={`h-8 flex items-center gap-1.5 rounded-md font-bold transition-all px-2 text-[11px] md:px-3 md:text-xs ${
                    viewMode === 'list' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icons.ListView size={12} className="md:hidden" />
                  <Icons.ListView size={14} className="hidden md:block" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>

        {viewMode === 'list' ? (
          <div className={`${cardClass}`}>
            <div className="overflow-x-auto -mx-3 sm:mx-0">
              {shouldVirtualizeListView ? (
                <div className="min-w-[1560px]">
                  <div className="grid grid-cols-[160px_260px_220px_110px_150px_170px_170px_170px_120px_200px] bg-gray-50 border-b border-gray-200 text-xs text-gray-500 uppercase font-semibold px-4 py-3 whitespace-nowrap [&>div]:pr-4">
                    <div onDoubleClick={() => handleSort('id')} className="cursor-pointer">ID{sortBy === 'id' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('name')} className="cursor-pointer">Itinerary Name{sortBy === 'name' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('destinations')} className="cursor-pointer">Destinations{sortBy === 'destinations' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('days')} className="cursor-pointer">Duration{sortBy === 'days' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('validUntil')} className="cursor-pointer">Validity{sortBy === 'validUntil' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('createdBy')} className="cursor-pointer">Created By{sortBy === 'createdBy' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('createdAt')} className="cursor-pointer">Created On{sortBy === 'createdAt' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('updatedAt')} className="cursor-pointer">Last Updated{sortBy === 'updatedAt' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div onDoubleClick={() => handleSort('status')} className="cursor-pointer">Status{sortBy === 'status' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</div>
                    <div>Actions</div>
                  </div>
                  <VirtualList
                    className="overflow-y-auto overflow-x-hidden"
                    height={listHeight}
                    items={filtered}
                    rowHeight={listRowHeight}
                    renderRow={(row) => renderVirtualRow(row as ItineraryRow)}
                  />
                </div>
              ) : (
                <table className="min-w-[1560px] w-full text-left border-collapse [&_th]:px-4 [&_td]:px-4 [&_th]:py-3 [&_td]:py-3">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs text-gray-500 uppercase font-semibold">
                      <th onDoubleClick={() => handleSort('id')} className="cursor-pointer">ID{sortBy === 'id' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('name')} className="cursor-pointer">Itinerary Name{sortBy === 'name' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('destinations')} className="cursor-pointer">Destinations{sortBy === 'destinations' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('days')} className="cursor-pointer">Duration{sortBy === 'days' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('validUntil')} className="cursor-pointer">Validity{sortBy === 'validUntil' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('createdBy')} className="cursor-pointer">Created By{sortBy === 'createdBy' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('createdAt')} className="cursor-pointer">Created On{sortBy === 'createdAt' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('updatedAt')} className="cursor-pointer">Last Updated{sortBy === 'updatedAt' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th onDoubleClick={() => handleSort('status')} className="cursor-pointer">Status{sortBy === 'status' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filtered.map((row) => (
                      <tr
                        key={row.id}
                        className="text-sm hover:bg-orange-50/40 transition-colors cursor-pointer"
                        onClick={() => navigateToDetail(row.id)}
                      >
                        <td className="text-primary-600 font-semibold whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigateToDetail(row.id);
                            }}
                            className="hover:underline cursor-pointer"
                          >
                            {row.id}
                          </button>
                        </td>
                        <td className="text-gray-900 font-semibold">
                          <div className="truncate max-w-[240px]" title={row.name}>{row.name}</div>
                        </td>
                        <td className="text-gray-700">
                          <div className="truncate max-w-[200px]" title={row.destinations.join(', ')}>
                            {row.destinations.join(', ')}
                          </div>
                        </td>
                        <td className="text-gray-700 whitespace-nowrap">
                          {row.days}D / {row.nights}N
                        </td>
                        <td className="text-gray-700 whitespace-nowrap">Valid until {row.validUntil}</td>
                        <td className="text-gray-900">
                          <div className="truncate max-w-[160px]" title={row.createdBy}>{row.createdBy}</div>
                        </td>
                        <td className="text-gray-700 whitespace-nowrap">
                          <div className="truncate max-w-[160px]" title={row.createdAt}>{row.createdAt}</div>
                        </td>
                        <td className="text-gray-700 whitespace-nowrap">
                          <div className="truncate max-w-[160px]" title={row.updatedAt}>{row.updatedAt}</div>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_TONE[row.status]}`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button onClick={() => navigateToDetail(row.id)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                              <Icons.Preview size={16} />
                            </button>
                            <button onClick={() => navigateToDetail(row.id)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                              <Icons.Edit size={16} />
                            </button>
                            <button onClick={() => handleDuplicate(row)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100">
                              <Icons.Copy size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShowShare(row);
                              }}
                              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100"
                            >
                              <Icons.Share size={16} />
                            </button>
                            <ActionMenu
                              actions={[
                                { label: 'View', onSelect: () => navigateToDetail(row.id) },
                                { label: 'Duplicate', onSelect: () => handleDuplicate(row) },
                                { label: 'Delete', onSelect: () => handleDelete(row.id), tone: 'danger' },
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {noneMatch && (
              <div className="p-10 text-center text-gray-600">
                <p className="text-lg font-semibold text-gray-900 mb-2">No itineraries match your filters.</p>
                <button onClick={handleReset} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
                  Clear Filters
                </button>
              </div>
            )}
            {empty && (
              <div className="p-10 text-center text-gray-600">
                <p className="text-lg font-semibold text-gray-900 mb-2">No itineraries yet</p>
                <p className="text-sm text-gray-500 mb-4">Create your first itinerary to get started.</p>
                <button onClick={handleCreate} className="px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-primary-600">
                  + Create Itinerary
                </button>
              </div>
            )}
          </div>
        ) : (
          <ItinerariesCardGrid
            itineraries={filtered.map((row) => ({
              id: row.id,
              name: row.name,
              destinations: row.destinations,
              days: row.days,
              nights: row.nights,
              status: row.status,
              createdBy: row.createdBy,
              updatedAt: row.updatedAt,
            }))}
            onDuplicate={(itn) => handleDuplicate(itineraries.find((r) => r.id === itn.id) || (itn as ItineraryRow))}
            onShare={(itn) => {
              const row = itineraries.find((r) => r.id === itn.id);
              if (row) handleShowShare(row);
            }}
          />
        )}

        {shareRow && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={handleCloseShare}>
            <div className="bg-white rounded-xl p-5 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Share {shareRow.name}</h3>
                <button onClick={handleCloseShare} className="text-gray-500 hover:text-gray-700">✕</button>
              </div>
              <div className="grid gap-2">
                <button onClick={handleShareCopy} className="w-full rounded-lg border border-gray-200 p-2 flex items-center gap-2 text-left hover:bg-gray-50" style={{ backgroundColor: 'var(--tv-color-primary-soft)' }}>
                  <Icons.Copy size={18} />
                  <span>Copy Link</span>
                </button>
                <button onClick={handleShareWhatsapp} className="w-full rounded-lg border border-gray-200 p-2 flex items-center gap-2 text-left hover:bg-[#25D366]/10" style={{ backgroundColor: 'rgba(37, 211, 102, 0.08)' }}>
                  <Icons.WhatsApp size={18} />
                  <span className="text-[#128C7E] font-semibold">WhatsApp</span>
                </button>
                <button onClick={handleShareTelegram} className="w-full rounded-lg border border-gray-200 p-2 flex items-center gap-2 text-left hover:bg-[#0088CC]/10" style={{ backgroundColor: 'rgba(0, 136, 204, 0.08)' }}>
                  <Icons.Send size={18} />
                  <span className="text-[#0088CC] font-semibold">Telegram</span>
                </button>
                <button onClick={handleShareMail} className="w-full rounded-lg border border-gray-200 p-2 flex items-center gap-2 text-left hover:bg-[#2563EB]/10" style={{ backgroundColor: 'rgba(37, 99, 235, 0.08)' }}>
                  <Icons.EmailNew size={18} />
                  <span className="text-[#1D4ED8] font-semibold">Email</span>
                </button>
                {navigator.share && (
                  <button
                    onClick={async () => {
                      try {
                        await navigator.share({
                          title: shareRow.name,
                          text: `Check out this itinerary: ${shareRow.name}`,
                          url: getShareUrl(shareRow.id),
                        });
                        handleCloseShare();
                      } catch (err) {
                        console.warn('Web share canceled or failed.', err);
                      }
                    }}
                    className="w-full rounded-lg border border-gray-200 p-2 flex items-center gap-2 text-left hover:bg-gray-50"
                    style={{ backgroundColor: 'var(--tv-color-primary-soft)' }}
                  >
                    <Icons.Globe size={18} />
                    <span>Native Share</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-3">Select a channel to share your itinerary link quickly.</p>
            </div>
          </div>
        )}

        <div className={`${cardClass} p-3 flex items-center justify-between`}>
          <p className="text-sm text-gray-600">Total itineraries: {itineraries.length}</p>
          <div className="flex items-center gap-2">
            <button onClick={handleExport} className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:bg-gray-50">
              Export
            </button>
            <button onClick={handleCreate} className="px-3 py-1.5 bg-primary-500 text-white rounded-lg text-xs font-semibold shadow-sm hover:bg-primary-600">
              + Create Itinerary
            </button>
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/30" onClick={() => setFiltersOpen(false)} />
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold">Filters</p>
                <p className="text-lg font-bold text-gray-900">Refine itineraries</p>
              </div>
              <button onClick={() => setFiltersOpen(false)} className="p-2 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
                <Icons.Close size={16} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Status | 'All')}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  <option value="All">All Status</option>
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Destination</label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  placeholder="Destination"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Valid from</label>
                  <input
                    type="date"
                    value={validFrom}
                    onChange={(e) => setValidFrom(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-600 font-semibold">Valid to</label>
                  <input
                    type="date"
                    value={validTo}
                    onChange={(e) => setValidTo(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-semibold">Creator</label>
                <select
                  value={createdBy}
                  onChange={(e) => setCreatedBy(e.target.value as string | 'All')}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-primary-400"
                >
                  <option value="All">All Creators</option>
                  {Array.from(new Set(itineraries.map((i) => i.createdBy)))
                    .filter((creator): creator is string => typeof creator === 'string')
                    .map((creator) => (
                      <option key={creator} value={creator}>
                        {creator}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => {
                  handleReset();
                  setFiltersOpen(false);
                }}
                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Reset
              </button>
              <button
                onClick={() => setFiltersOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ItineraryListPage;
