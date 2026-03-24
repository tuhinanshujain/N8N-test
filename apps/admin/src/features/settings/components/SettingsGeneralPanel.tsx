import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Button } from '@travnet/ui';
import SettingsForm from './settings-form';
import { settingsApi } from '../settings.api';
import type { SystemSettings } from '../settings.types';

type WorkerResponse =
  | { ok: true; result: { content?: string; mimeType?: string; filename?: string } }
  | { ok: false; error?: string };

const createWorker = () =>
  new Worker(new URL('../workers/settingsImportExport.worker.ts', import.meta.url), {
    type: 'module',
  });

const downloadFile = (content: string, mimeType: string, filename: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const SettingsGeneralPanel: React.FC = React.memo(() => {
  const queryClient = useQueryClient();
  const workerRef = useRef<Worker | null>(null);
  const [draft, setDraft] = useState<SystemSettings | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'system'],
    queryFn: () => settingsApi.getSystemSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (data) {
      setDraft(data);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (next: SystemSettings) => settingsApi.saveSystemSettings(next),
    onSuccess: (saved) => {
      queryClient.setQueryData(['settings', 'system'], saved);
      toast.success('Settings saved');
    },
    onError: () => toast.error('Unable to save settings'),
  });

  const resetMutation = useMutation({
    mutationFn: () => settingsApi.resetSystemSettings(),
    onSuccess: (reset) => {
      queryClient.setQueryData(['settings', 'system'], reset);
      setDraft(reset);
      toast.success('Settings reset');
    },
    onError: () => toast.error('Unable to reset settings'),
  });

  const runWorker = useCallback(
    (message: unknown) =>
      new Promise<WorkerResponse>((resolve) => {
        if (!workerRef.current) {
          workerRef.current = createWorker();
        }
        const worker = workerRef.current;
        const handler = (event: MessageEvent<WorkerResponse>) => {
          resolve(event.data);
          worker.removeEventListener('message', handler);
        };
        worker.addEventListener('message', handler);
        worker.postMessage(message);
      }),
    []
  );

  const handleExport = async (format: 'json' | 'csv') => {
    if (!draft) return;
    const response = await runWorker({ type: 'export', payload: { data: draft, format } });
    if (!response.ok || !response.result?.content) {
      toast.error('Export failed');
      return;
    }
    downloadFile(
      response.result.content,
      response.result.mimeType || 'application/octet-stream',
      response.result.filename || `settings-export.${format}`
    );
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    const response = await runWorker({ type: 'import', payload: { text } });
    if (!response.ok) {
      toast.error(response.error || 'Import failed');
      return;
    }
    if (typeof response.result !== 'object' || !response.result) {
      toast.error('Invalid import data');
      return;
    }
    const incoming = response.result as Partial<SystemSettings>;
    const next: SystemSettings = {
      ...(draft || data),
      ...incoming,
    } as SystemSettings;
    setDraft(next);
    toast.success('Settings imported');
  };

  useEffect(() => () => workerRef.current?.terminate(), []);

  const canRender = useMemo(() => !!draft, [draft]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">General Settings</h3>
        <div className="flex items-center gap-2">
          <Button
            unstyled
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            onClick={() => handleExport('json')}
            disabled={!draft}
          >
            Export JSON
          </Button>
          <Button
            unstyled
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            onClick={() => handleExport('csv')}
            disabled={!draft}
          >
            Export CSV
          </Button>
          <label className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 cursor-pointer">
            Import
            <input
              className="hidden"
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  handleImport(file);
                }
                event.currentTarget.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {isLoading && (
        <div className="text-sm text-gray-500">Loading settings...</div>
      )}

      {canRender && draft && (
        <SettingsForm
          settings={draft}
          onChange={setDraft}
          onSave={() => saveMutation.mutate(draft)}
          onReset={() => resetMutation.mutate()}
          loading={saveMutation.isPending}
        />
      )}
    </div>
  );
});

SettingsGeneralPanel.displayName = 'SettingsGeneralPanel';

export default SettingsGeneralPanel;
