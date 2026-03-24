import type { TravelKitPayload, TravelKitWorkerResult } from '../operations.types';

const simulateLatency = (min = 200, max = 600) => Math.floor(Math.random() * (max - min + 1)) + min;

self.onmessage = (event: MessageEvent<TravelKitPayload>) => {
  const payload = event.data;
  if (!payload) return;

  const startTime = performance.now();
  const includedItems = payload.items.filter((item) => item.included);
  const missingItems = includedItems.filter((item) => item.missing).map((item) => item.title);
  const totalPages = includedItems.length + (payload.addTips ? 1 : 0);

  const estimatedSizeMb = Number((totalPages * (payload.includePricing ? 0.35 : 0.25)).toFixed(2));
  const generationTimeMs = Math.round(performance.now() - startTime + simulateLatency());

  const result: TravelKitWorkerResult = {
    totalPages,
    includedCount: includedItems.length,
    missingItems,
    estimatedSizeMb: Math.max(0.5, estimatedSizeMb),
    generationTimeMs,
  };

  postMessage(result);
};
