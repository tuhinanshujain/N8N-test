import React, { useEffect, useRef, useState } from 'react';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';

import { Icons } from '../../Icons';
import { Enquiry, EnquiryStatus } from '../types';
import { Button, StatsGrid } from '@travnet/ui';

import { EnquiryListView } from '../components/EnquiryListView';
import { EnquiryCardView } from '../components/EnquiryCardView';
import { EnquiryKanbanView } from '../components/EnquiryKanbanView';

import { EnquiryFilterDrawer } from './EnquiryFilterDrawer';
import { AddFollowUpModal } from '../components/AddFollowUpModal';
import { WhatsAppDrawer } from '../components/WhatsAppDrawer';
import { EmailComposeModal } from '../components/EmailComposeModal';
import { StatusChangeModal } from '../components/StatusChangeModal';
import { enquiryApi } from '../enquiry.api';
import { toast } from 'react-hot-toast';
import { EnquiryHeader } from "../components/EnquiryHeader";
import { getActiveBranchId, subscribeActiveBranch } from '../../../lib/branch-context';

import {
  EnquiryListProps,
  EnquiryViewMode,
  ActionModalType,
  EnquiryListState,
  EnquiryActionHandlers
} from '../types';

import { Link } from 'react-router-dom';
import { Header } from '../../Header';

const ENQUIRY_STATS = [
  {
    label: 'Total Enquiries',
    value: '6',
    badge: '+12%',
    color: 'bg-orange-500',
    icon: ({ size = 18, className }: { size?: number; className?: string }) => <Icons.FileText size={size} className={className} />
  },
  {
    label: 'New',
    value: '1',
    badge: '+1 Today',
    color: 'bg-blue-500',
    icon: ({ size = 18, className }: { size?: number; className?: string }) => <Icons.PlusCircle size={size} className={className} />
  },
  {
    label: 'In Progress',
    value: '3',
    badge: '+2 Active',
    color: 'bg-yellow-500',
    icon: ({ size = 18, className }: { size?: number; className?: string }) => <Icons.Clock size={size} className={className} />
  },
  {
    label: 'Converted',
    value: '1',
    badge: '17%',
    color: 'bg-green-500',
    icon: ({ size = 18, className }: { size?: number; className?: string }) => <Icons.CheckCircle size={size} className={className} />
  }
] as const;

const EnquiryStatsBase: React.FC = () => (
  <StatsGrid
    items={ENQUIRY_STATS.map((stat) => ({
      label: stat.label,
      value: stat.value,
      badge: (
        <span className="inline-flex items-center justify-center px-3 py-0.5 rounded-full text-[10px] sm:text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200 whitespace-nowrap">
          {stat.badge}
        </span>
      ),
      icon: stat.icon,
      colorClass: stat.color,
    }))}
  />
);

const EnquiryStats = React.memo(EnquiryStatsBase);

const ENQUIRY_DB_NAME = 'travnet-admin-enquiry';
const ENQUIRY_DB_VERSION = 1;
const ENQUIRY_STORE = 'cache';
const ENQUIRY_LIST_KEY = 'enquiry-list';

let enquiryDbPromise: Promise<IDBDatabase> | null = null;

const getEnquiryDb = () => {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!enquiryDbPromise) {
    enquiryDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(ENQUIRY_DB_NAME, ENQUIRY_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(ENQUIRY_STORE)) {
          db.createObjectStore(ENQUIRY_STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return enquiryDbPromise;
};

const loadEnquiriesFromIndexedDb = async (): Promise<any[] | null> => {
  try {
    const db = await getEnquiryDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(ENQUIRY_STORE, 'readonly');
      const store = tx.objectStore(ENQUIRY_STORE);
      const request = store.get(ENQUIRY_LIST_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const data = request.result;
        if (!Array.isArray(data)) {
          resolve(null);
          return;
        }
        resolve(data);
      };
    });
  } catch {
    return null;
  }
};

const saveEnquiriesToIndexedDb = async (rows: Enquiry[]) => {
  try {
    const db = await getEnquiryDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ENQUIRY_STORE, 'readwrite');
      const store = tx.objectStore(ENQUIRY_STORE);
      const request = store.put(rows, ENQUIRY_LIST_KEY);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // ignore cache persistence failures
  }
};

type UserLite = { id: string; email?: string; name?: string };

const runEnquiryWorker = async <T,>(payload: EnquiryWorkerInput): Promise<T> => {
  const workerSource = `
    self.onmessage = (event) => {
      const data = event.data || {};
      if (data.action === 'export') {
        const header = ['id','clientName','phone','email','status','destination','budget','travelDate','source','assignedCount'];
        const rows = (data.rows || []).map((e) => [
          e.id,
          e.clientName,
          e.phone,
          e.email,
          e.status,
          e.destination,
          e.budget,
          e.travelDate,
          e.source,
          e.assignedCount ?? (e.assignedUsers || []).length ?? 0
        ]);
        const csv = [header.join(','), ...rows.map((r) => r.map((v) => '"'+String(v ?? '').replace(/"/g, '""')+'"').join(','))].join('\\n');
        self.postMessage({ csv });
        return;
      }

      let parsed = [];
      try {
        const json = JSON.parse(String(data.text || '[]'));
        if (Array.isArray(json)) parsed = json;
      } catch {
        parsed = [];
      }
      self.postMessage({ parsed });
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

export const EnquiryList: React.FC<EnquiryListProps> = ({ onEnquiryClick, onCreateClick }) => {
  return <EnquiryListContent onEnquiryClick={onEnquiryClick} onCreateClick={onCreateClick} />;
};

const EnquiryListContent: React.FC<EnquiryListProps> = ({ onEnquiryClick, onCreateClick }) => {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [activeBranchId, setActiveBranchId] = useState<string | null>(() => getActiveBranchId());
  // Set default view mode to 'card' on mobile, 'list' on desktop
  const [viewMode, setViewMode] = useState<'list' | 'card' | 'kanban'>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Enquiry State for drag and drop
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCacheHydrated, setIsCacheHydrated] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Users for assignment
  const [users, setUsers] = useState<UserLite[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Action Modals State
  const [activeEnquiry, setActiveEnquiry] = useState<Enquiry | null>(null);
  const [modalType, setModalType] = useState<'none' | 'followup' | 'whatsapp' | 'email' | 'status'>('none');

  useEffect(() => subscribeActiveBranch(setActiveBranchId), []);

  const handleAction = (action: string, enquiry: Enquiry) => {
    if (['followup', 'whatsapp', 'email', 'status'].includes(action)) {
      setActiveEnquiry(enquiry);
      switch (action) {
        case 'followup': setModalType('followup'); break;
        case 'whatsapp': setModalType('whatsapp'); break;
        case 'email': setModalType('email'); break;
        case 'status': setModalType('status'); break;
      }
      return;
    }

    if (action === 'delete') {
      setEnquiries(prev => prev.filter(e => e.id !== enquiry.id));
      setSelectedIds(prev => prev.filter(id => id !== enquiry.id));
      return;
    }
  };

  const closeModals = () => {
    setModalType('none');
    setActiveEnquiry(null);
  };

  const handleStatusChange = async (enquiryId: string, newStatus: EnquiryStatus) => {
    let previousStatus: EnquiryStatus | undefined;
    setEnquiries((prev) =>
      prev.map((item) => {
        if (item.id !== enquiryId) {
          return item;
        }
        previousStatus = item.status;
        return { ...item, status: newStatus };
      })
    );

    try {
      await enquiryApi.updateEnquiryStatus(enquiryId, newStatus);
      toast.success('Status updated');
    } catch (error) {
      console.error(error);
      if (previousStatus) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === enquiryId ? { ...item, status: previousStatus as EnquiryStatus } : item))
        );
      }
      toast.error('Failed to update status');
    }
  };

  const saveStatusChange = async (newStatus: string, note?: string) => {
    if (!activeEnquiry) {
      return;
    }
    try {
      await enquiryApi.updateEnquiryStatus(activeEnquiry.id, newStatus, note);
      setEnquiries((prev) =>
        prev.map((item) => (item.id === activeEnquiry.id ? { ...item, status: newStatus as EnquiryStatus } : item))
      );
      closeModals();
      toast.success("Status updated");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    }
  };

  // Bulk Selection Logic
  const toggleSelectAll = () => {
    if (selectedIds.length === enquiries.length) setSelectedIds([]);
    else setSelectedIds(enquiries.map(e => e.id));
  };

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter(i => i !== id));
    else setSelectedIds([...selectedIds, id]);
  };

  const normalizeEnquiry = (raw: any, idx: number): Enquiry => {
    const created = raw.createdAt ? new Date(raw.createdAt) : raw.createdDate ? new Date(raw.createdDate) : new Date();
    const travelDateStart = raw.travelDateStart || raw.travelDate || raw.travel_date;
    const travelDateEnd = raw.travelDateEnd || raw.travel_date_end;
    let duration = raw.duration || raw.nights;
    let days = raw.durationDays || raw.days;
    if (travelDateStart && travelDateEnd && (!duration || !days)) {
      const start = new Date(travelDateStart);
      const end = new Date(travelDateEnd);
      const diff = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      duration = diff || duration;
      days = (diff || duration) + 1;
    }
    const travelLabel = travelDateStart
      ? `${String(travelDateStart).slice(0, 10)}${duration ? ` • ${duration}N/${days || duration + 1}D` : ''}`
      : 'TBD';

    return {
      id: raw.id || `IMPORTED-${idx + 1}`,
      enquiryNumber: raw.id,
      title: raw.title || undefined,
      clientName: raw.customerName || raw.customer?.name || raw.clientName || 'Unknown Client',
      phone: raw.customerPhone || raw.customer?.phone || raw.phone || '',
      email: raw.customerEmail || raw.customer?.email || raw.email || '',
      assignedUsers: raw.assignedUsers || [],
      assignedUserIds: (raw.assignedUsers || []).map((entry: any) => entry.userId),
      assignedCount: raw.assignedCount || (raw.assignedUsers || []).length || 0,
      status: (raw.status as EnquiryStatus) || 'New',
      followUpDate: raw.followUpAt || raw.nextActionDate || raw.followUpDate || 'TBD',
      createdDate: created ? created.toLocaleString('en-US', { hour12: true }) : 'Today',
      updatedAt: raw.updatedAt || raw.createdAt || created.toISOString(),
      source: raw.source || raw.leadSource || 'Website',
      destination: raw.destination || 'TBD',
      budget: raw.budget ? String(raw.budget) : raw.budget || '$-',
      travelDate: travelLabel,
      requirements: Array.isArray(raw.requirements)
        ? raw.requirements
        : Array.isArray(raw.preferredServices)
          ? raw.preferredServices
          : raw.requirement
            ? [raw.requirement]
            : undefined,
      tags: raw.tags,
      notes: raw.notes,
      lastActivityAt: raw.lastActivityAt,
    };
  };

  const { data: initialData, isLoading: isQueryLoading } = useQuery({
    queryKey: ['enquiries', 'list', activeBranchId],
    queryFn: async () => {
      try {
        const res = await enquiryApi.getAllEnquiries({
        branchId: activeBranchId
      });

        const list = (res?.items || res?.data || []) as any[];
        return list.map((item, idx) => normalizeEnquiry(item, idx));
      } catch (err) {
        console.error(err);
        toast.error('Failed to load enquiries');
        return [];
      }
    },
    staleTime: 1000 * 60,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    enabled: Boolean(activeBranchId),
  });

  const { data: enquiryStats } = useQuery({
    queryKey: ['enquiries', 'stats'],
    queryFn: async () => {
      try {
        return await enquiryApi.getEnquiryStats();
      } catch {
        return { total: 0, breakdown: {} as Record<string, number> };
      }
    },
    staleTime: 1000 * 60,
    enabled: Boolean(activeBranchId),
  });

  const mergeEnquiries = (current: Enquiry[], next: Enquiry[]) => {
    if (!current.length) return next;
    if (!next.length) return current;

    const nextById = new Map(next.map((item) => [item.id, item]));
    const currentIds = new Set(current.map((item) => item.id));

    const merged = current.map((item) => {
      const updated = nextById.get(item.id);
      if (!updated) return item;
      return { ...item, ...updated };
    });

    for (const item of next) {
      if (!currentIds.has(item.id)) {
        merged.push(item);
      }
    }

    return merged;
  };

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const cached = await loadEnquiriesFromIndexedDb();
      if (!mounted) return;
      if (cached?.length) {
        setEnquiries((prev) => (prev.length ? prev : (cached as Enquiry[])));
      }
      setIsCacheHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (initialData) {
      setEnquiries((prev) => mergeEnquiries(prev, initialData as Enquiry[]));
    }
    setIsLoading(!activeBranchId || isQueryLoading);
  }, [activeBranchId, initialData, isQueryLoading]);

  useEffect(() => {
    if (!isCacheHydrated || !enquiries.length) return;
    void saveEnquiriesToIndexedDb(enquiries);
  }, [enquiries, isCacheHydrated]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail as Enquiry | undefined;
      if (!detail?.id) return;

      setEnquiries((prev) => {
        if (prev.some((item) => item.id === detail.id)) return prev;
        return [detail, ...prev];
      });

      queryClient.setQueryData<Enquiry[]>(["enquiries", "list"], (prev = []) => {
        if (prev.some((item) => item.id === detail.id)) return prev;
        return [detail, ...prev];
      });
    };

    window.addEventListener("travnet:enquiry-created", handler);
    return () => {
      window.removeEventListener("travnet:enquiry-created", handler);
    };
  }, [queryClient]);

  useEffect(() => {
    const state = location.state as any;
    const created = state?.createdEnquiry as Enquiry | undefined;
    if (!created?.id) return;

    setEnquiries((prev) => {
      if (prev.some((item) => item.id === created.id)) return prev;
      return [created, ...prev];
    });

    queryClient.setQueryData<Enquiry[]>(["enquiries", "list"], (prev = []) => {
      if (prev.some((item) => item.id === created.id)) return prev;
      return [created, ...prev];
    });
  }, [location.state, queryClient]);

  const handleExport = async () => {
    try {
      const { csv } = await runEnquiryWorker<{ csv: string }>({ action: 'export', rows: enquiries });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'enquiries.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export enquiries', error);
      toast.error('Export failed');
    }
  };

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = async (evt: React.ChangeEvent<HTMLInputElement>) => {
    const file = evt.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const { parsed } = await runEnquiryWorker<{ parsed: any[] }>({ action: 'import', text });
      if (Array.isArray(parsed)) {
        const next = parsed.map((item, idx) => normalizeEnquiry(item, idx));
        setEnquiries(prev => mergeEnquiries(prev, next));
        setSelectedIds([]);
      }
    } catch (err) {
      console.error('Failed to import file', err);
    } finally {
      evt.target.value = '';
    }
  };

  const handleAssign = (id: string, userId: string) => {
    setEnquiries((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;

        const existingAssignedTo =
          typeof e.assignedTo === 'string'
            ? ({ name: e.assignedTo } as { name: string; id?: string })
            : (e.assignedTo || { name: 'Unassigned' });

        return {
          ...e,
          assignedTo: {
            ...existingAssignedTo,
            id: userId,
            name: users.find((u) => u.id === userId)?.email || 'Unassigned',
          },
        };
      })
    );
  };

  const mockFallback: Enquiry[] = [
    {
      id: 'ENQ-1001',
      clientName: 'Rahul Sharma',
      phone: '+91 98989 11111',
      email: 'rahul@client.com',
      destination: 'Bali',
      status: 'New',
      travelDate: '2025-12-10 • 5N/6D',
      budget: '?1,20,000',
      requirements: ['Hotel', 'Flight'],
      tags: ['Urgent'],
      assignedTo: { name: 'Alex Morgan' },
      followUpDate: '2025-12-08, 10:00',
      createdDate: new Date().toLocaleString('en-US', { hour12: true }),
      source: 'Website',
    } as Enquiry,

    {
      id: 'ENQ-1002',
      clientName: 'Priya & Karan',
      phone: '+91 90909 22222',
      email: 'priya@example.com',
      destination: 'Dubai',
      status: 'Follow-Up',
      travelDate: '2025-12-12 • 4N/5D',
      budget: '?95,000',
      requirements: ['Hotel'],
      tags: ['Family'],
      assignedTo: { name: 'Sarah Jenkins' },
      followUpDate: '2025-12-09, 15:00',
      createdDate: new Date().toLocaleString('en-US', { hour12: true }),
      source: 'Referral',
    } as Enquiry,

    {
      id: 'ENQ-1003',
      clientName: 'Acme Corp',
      phone: '+1 202 555 0111',
      email: 'travel@acme.com',
      destination: 'Singapore',
      status: 'Quotation Sent',
      travelDate: '2025-12-15 • 3N/4D',
      budget: '?3,50,000',
      requirements: ['Flight'],
      tags: ['Corporate'],
      assignedTo: { name: 'Mike Ross' },
      followUpDate: '2025-12-11, 11:30',
    } as Enquiry,
  ];

  useEffect(() => {
    const checkIfMobile = () => {
      const nextIsMobile = window.innerWidth < 640;
      setIsMobile((prev) => (prev === nextIsMobile ? prev : nextIsMobile));
      if (nextIsMobile) {
        setViewMode((prev) => (prev === 'card' ? prev : 'card'));
      }
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col bg-gradient-to-br from-[#F8FAFD] via-[#FDF7F2] to-[#F6F9FF] min-h-screen w-full overflow-x-hidden">
      {/* Action Modals */}
      {activeEnquiry && (
        <>
          <AddFollowUpModal
            isOpen={modalType === 'followup'}
            onClose={closeModals}
            enquiryId={activeEnquiry.id}
            clientName={activeEnquiry.clientName}
          />
          <WhatsAppDrawer
            isOpen={modalType === 'whatsapp'}
            onClose={closeModals}
            clientName={activeEnquiry.clientName}
            phone={activeEnquiry.phone}
          />
          <EmailComposeModal
            isOpen={modalType === 'email'}
            onClose={closeModals}
            clientName={activeEnquiry.clientName}
            clientEmail={activeEnquiry.email}
            enquiryId={activeEnquiry.id}
          />
          <StatusChangeModal
            isOpen={modalType === 'status'}
            onClose={closeModals}
            currentStatus={activeEnquiry.status}
            onStatusChange={saveStatusChange}
          />
        </>
      )}

      <EnquiryFilterDrawer isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportFile}
      />

      {/* Header Section */}
      <div className="bg-white/95 backdrop-blur border border-border-subtle rounded-lg mx-2 mt-2 px-2 py-1 sm:rounded-2xl sm:mx-4 sm:mt-4 sm:px-6 sm:py-5 sticky top-0 z-20 shadow-sm">
        <header className="bg-white pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Header />
            <div className="flex flex-wrap items-center gap-2 relative">

              <div className="flex flex-wrap items-center gap-2 relative">
                <div className="hidden sm:flex flex-wrap items-center gap-2">
                  <Button
                    unstyled
                    className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                  >
                    <Icons.Globe size={14} />
                    <span>US</span>
                    <Icons.ChevronDown size={10} className="text-gray-400" />
                  </Button>

                  <Button
                    unstyled
                    className="flex items-center gap-1.5 px-3 py-2 bg-white border border-border-subtle rounded-lg text-sm"
                  >
                    <Icons.DollarSign size={14} />
                    <span>USD</span>
                    <Icons.ChevronDown size={10} className="text-gray-400" />
                  </Button>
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
                </div>

                {/* ALWAYS VISIBLE (MOBILE + DESKTOP) */}
                <Link to="/admin/enquiries/new">
                  <Button
                    unstyled
                    onClick={onCreateClick}
                    className="px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm bg-primary-500 text-white rounded-md md:rounded-lg font-medium transition-all"
                  >
                    {/* Mobile & Tablet ( <768px ) */}
                    <span className="md:hidden">Create</span>

                    {/* Desktop ( ≥768px ) */}
                    <span className="hidden md:inline">+ Create Enquiry</span>
                  </Button>
                </Link>
                <div className="relative z-30 sm:hidden pointer-events-auto">
                  <Button
                    unstyled
                    type="button"
                    onClick={() => setOpen(prev => !prev)}
                    className=" p-2 min-w-[30px] min-h-[30px] border rounded-lg bg-white flex items-center justify-center "
                  >
                    <Icons.More size={16} className="pointer-events-none" />
                  </Button>
                </div>
              </div>

              {open && (
                <div
                  ref={dropdownRef}
                  className="absolute right-0 top-12 w-52 bg-white border rounded-xl shadow-lg z-50"
                >
                  <Button
                    unstyled
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                  >
                    <Icons.Globe size={14} /> Country (US)
                  </Button>

                  <Button
                    unstyled
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                  >
                    <Icons.DollarSign size={14} /> Currency (USD)
                  </Button>

                  <Button
                    unstyled
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                  >
                    <Icons.Export size={14} /> Export
                  </Button>

                  <Button
                    unstyled
                    onClick={handleImportClick}
                    className="flex items-center gap-2 px-4 py-2 w-full text-sm hover:bg-gray-50"
                  >
                    <Icons.Download size={14} /> Import
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ================= STATS ================= */}
        <EnquiryStats total={enquiryStats?.total || 0} breakdown={enquiryStats?.breakdown || {}} />

        {/* Bulk Actions (Conditional) */}
        {selectedIds.length > 0 && (
          <div className="mb-4 flex items-center gap-3 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm animate-in fade-in slide-in-from-top-2 shadow-lg">
            <span className="font-bold">{selectedIds.length} Selected</span>
            <div className="h-4 w-px bg-gray-700 mx-2"></div>
            <Button
              unstyled
              className="hover:text-primary-400 transition-colors font-medium"
            >
              Assign Agent
            </Button>
            <Button
              unstyled
              className="hover:text-primary-400 transition-colors font-medium"
            >
              Update Status
            </Button>
            <Button
              unstyled
              className="hover:text-red-400 transition-colors font-medium ml-auto"
            >
              Delete
            </Button>
          </div>
        )}

        {/* Mobile View - Single Row Layout */}
        <div className="sm:hidden flex flex-col gap-2">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by Name, Enquiry ID, Phone..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-100 focus:border-primary-400 focus:outline-none"
            />
          </div>

          {/* Bottom Row - Filters and View Toggle */}
          <div className="flex items-center justify-between gap-2 pb-2">
            {/* Filters Button */}
            <Button
              unstyled
              onClick={() => setIsFilterOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Icons.Filter size={16} />
              <span>Filters</span>
            </Button>

            {/* View Toggle */}
            <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5">
              <Button
                unstyled
                onClick={() => setViewMode('card')}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${viewMode === 'card' ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-50'
                  }`}
              >
                Cards
              </Button>
              <Button
                unstyled
                onClick={() => setViewMode('list')}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-50'
                  }`}
              >
                List
              </Button>
              <Button
                unstyled
                onClick={() => setViewMode('kanban')}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${viewMode === 'kanban' ? 'bg-primary-500 text-white' : 'text-gray-500 hover:bg-gray-50'
                  }`}
              >
                Kanban
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop View - Original Layout */}
        <div className="hidden sm:flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          {/* Search & Filter Group */}
          <div className="flex gap-3 flex-1 min-w-0">
            <div className="flex h-10 items-center gap-3 flex-1 min-w-0 bg-gray-50 px-2 rounded-xl border border-gray-200 transition-all focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100">
              <div className="relative flex-1">
                <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by Name, Enquiry ID, Phone..."
                  className="h-8 w-full pl-10 pr-4 text-sm bg-transparent border-none focus:ring-0 placeholder:text-gray-400 text-gray-900"
                />
              </div>
            </div>

            <Button
              unstyled
              onClick={() => setIsFilterOpen(true)}
              className={`h-10 flex items-center gap-2 px-4 text-sm font-medium rounded-lg border transition-all shadow-sm ${isFilterOpen ? 'bg-primary-50 text-primary-700 border-primary-200' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
            >
              <Icons.Filter size={16} />
              Show Filters
            </Button>
          </div>

          {/* View Switcher */}
          <div className="md:flex h-10 items-center bg-white border border-gray-200 px-1 rounded-lg shadow-sm">
            <div className="sm:flex items-center">
              <Button
                unstyled
                onClick={() => setViewMode('card')}
                className={`h-8 flex items-center gap-2 px-3 rounded-md text-xs font-bold transition-all ${viewMode === 'card'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <Icons.GridView size={14} /> Cards
              </Button>
              <Button
                unstyled
                onClick={() => setViewMode('list')}
                className={`hidden h-8 sm:flex items-center gap-2 px-3 rounded-md text-xs font-bold transition-all ${viewMode === 'list'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <Icons.ListView size={14} /> List
              </Button>
              <Button
                unstyled
                onClick={() => setViewMode('kanban')}
                className={`h-8 flex items-center gap-2 px-3 rounded-md text-xs font-bold transition-all ${viewMode === 'kanban'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <Icons.KanbanView size={14} /> Kanban
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-2 sm:p-4">
        {isLoading ? (
          <div className="w-full h-40 flex items-center justify-center text-gray-500 text-sm">
            Loading enquiries...
          </div>
        ) : (
          <>
            {viewMode === 'list' && (
              <EnquiryListView
                enquiries={enquiries}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
                onEnquiryClick={onEnquiryClick}
                onAction={handleAction}
              />
            )}
            {viewMode === 'card' && (
              <EnquiryCardView
                enquiries={enquiries}
                onEnquiryClick={onEnquiryClick}
                onAction={handleAction}
              />
            )}
            {viewMode === 'kanban' && (
              <EnquiryKanbanView
                enquiries={enquiries}
                onEnquiryClick={onEnquiryClick}
                onAction={handleAction}
                onStatusChange={handleStatusChange}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

