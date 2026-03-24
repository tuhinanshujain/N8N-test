/// <reference lib="webworker" />

type ExportRequest = {
  type: 'export';
  payload: {
    data: Record<string, unknown>;
    format: 'json' | 'csv';
  };
};

type ImportRequest = {
  type: 'import';
  payload: {
    text: string;
  };
};

type WorkerRequest = ExportRequest | ImportRequest;

const toCsv = (data: Record<string, unknown>) => {
  const entries = Object.entries(data);
  const header = 'key,value';
  const rows = entries.map(([key, value]) => `${JSON.stringify(key)},${JSON.stringify(value)}`);
  return [header, ...rows].join('\n');
};

self.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const message = event.data;

  if (message.type === 'export') {
    const { data, format } = message.payload;
    const content = format === 'csv' ? toCsv(data) : JSON.stringify(data, null, 2);
    self.postMessage({
      ok: true,
      result: {
        content,
        mimeType: format === 'csv' ? 'text/csv' : 'application/json',
        filename: `settings-export.${format}`,
      },
    });
    return;
  }

  if (message.type === 'import') {
    try {
      const parsed = JSON.parse(message.payload.text);
      self.postMessage({ ok: true, result: parsed });
    } catch (error) {
      self.postMessage({ ok: false, error: (error as Error).message });
    }
  }
});
