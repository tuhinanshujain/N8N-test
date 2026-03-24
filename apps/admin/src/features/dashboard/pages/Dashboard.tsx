import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { PageShell } from '../../../components/layout/PageShell';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Icons } from '../../Icons';
import { DashboardHeaderActions } from '../components/DashboardHeaderActions';
import { MetricsGrid } from '../components/MetricsGrid';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { TasksPanel } from '../components/TasksPanel';
import { ProposalCallout } from '../components/ProposalCallout';
import type { Metric, Highlight, Task } from '../dashboardConfig';

const DASHBOARD_DB_NAME = 'travnet-admin-dashboard';
const DASHBOARD_DB_VERSION = 1;
const DASHBOARD_STORE = 'cache';

let dashboardDbPromise: Promise<IDBDatabase> | null = null;

const getDashboardDb = () => {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB not available'));
  }

  if (!dashboardDbPromise) {
    dashboardDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DASHBOARD_DB_NAME, DASHBOARD_DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DASHBOARD_STORE)) {
          db.createObjectStore(DASHBOARD_STORE);
        }
      };

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return dashboardDbPromise;
};

const getDashboardCache = async <T,>(key: string): Promise<T | null> => {
  try {
    const db = await getDashboardDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DASHBOARD_STORE, 'readonly');
      const store = tx.objectStore(DASHBOARD_STORE);
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        resolve((request.result as T) ?? null);
      };
    });
  } catch {
    return null;
  }
};

const setDashboardCache = async <T,>(key: string, value: T) => {
  try {
    const db = await getDashboardDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DASHBOARD_STORE, 'readwrite');
      const store = tx.objectStore(DASHBOARD_STORE);
      const request = store.put(value, key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  } catch {
    // keep UI resilient if cache persistence fails
  }
};

function useDashboardMetrics(): Metric[] {
  const { data = [] } = useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: async () => {
      const cached = await getDashboardCache<Metric[]>('metrics');
      if (cached?.length) return cached;

      const base: Metric[] = [
        { label: 'Total Enquiries', value: '124', icon: Icons.Enquiries, accent: 'from-orange-500 to-orange-400' },
        { label: 'Confirmed Bookings', value: '45', icon: Icons.Success, accent: 'from-green-500 to-emerald-400' },
        { label: 'Total Revenue', value: '$128k', icon: Icons.Wallet, accent: 'from-purple-500 to-indigo-400' },
        { label: 'Pending Actions', value: '12', icon: Icons.Warning, accent: 'from-amber-500 to-orange-400' },
      ];
      void setDashboardCache('metrics', base);
      return base;
    },
    staleTime: 1000 * 60,
  });
  return data as Metric[];
}

function useDashboardHighlights(): Highlight[] {
  const { data = [] } = useQuery({
    queryKey: ['dashboard', 'highlights'],
    queryFn: async () => {
      const cached = await getDashboardCache<Highlight[]>('highlights');
      if (cached?.length) return cached;

      const base: Highlight[] = [
        { title: 'New enquiry assigned', meta: '2 mins ago - Alex', tone: 'blue' },
        { title: 'Proposal sent to Sarah', meta: '12 mins ago - John', tone: 'green' },
        { title: 'Payment received - $4,200', meta: '25 mins ago - Finance', tone: 'purple' },
      ];
      void setDashboardCache('highlights', base);
      return base;
    },
    staleTime: 1000 * 60,
  });
  return data as Highlight[];
}

function useDashboardTasks(): Task[] {
  const { data = [] } = useQuery({
    queryKey: ['dashboard', 'tasks'],
    queryFn: async () => {
      const cached = await getDashboardCache<Task[]>('tasks');
      if (cached?.length) return cached;

      const base: Task[] = [
        { title: 'Follow up with Michael (NYC trip)', due: 'Today, 4:00 PM', icon: Icons.Phone, tone: 'orange' },
        { title: 'Send revised itinerary to Priya', due: 'Today, 6:00 PM', icon: Icons.Email, tone: 'blue' },
        { title: 'Lock hotel rates for Bali group', due: 'Tomorrow, 10:00 AM', icon: Icons.Hotel, tone: 'green' },
      ];
      void setDashboardCache('tasks', base);
      return base;
    },
    staleTime: 1000 * 60,
  });
  return data as Task[];
}

const DashboardContent: React.FC = () => {
  const metrics = useDashboardMetrics();
  const highlights = useDashboardHighlights();
  const tasks = useDashboardTasks();

  return (
    <PageShell>
      <PageHeader
        title="Dashboard"
        subtitle="Monitor performance, pipelines, and follow-ups."
        eyebrow="Overview"
        icon={Icons.Dashboard}
        actions={<DashboardHeaderActions />}
      />
          <MetricsGrid metrics={metrics} />
        
     

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        <ActivityTimeline highlights={highlights} />

        <div className="space-y-3">
          <TasksPanel tasks={tasks} />
          <ProposalCallout />
        </div>
      </div>
    </PageShell>
  );
};

export const Dashboard: React.FC = () => {
  return <DashboardContent />;
};
