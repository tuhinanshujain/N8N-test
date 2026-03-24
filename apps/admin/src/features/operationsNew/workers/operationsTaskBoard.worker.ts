import type { KanbanStatus, OpsTaskBoardWorkerRequest, OpsTaskBoardWorkerResult } from "../operations.types";

const createStatusGroups = (): Record<KanbanStatus, string[]> => ({
  Unassigned: [],
  Processing: [],
  Blocked: [],
  "Voucher Pending": [],
  Ready: [],
});

self.onmessage = (event: MessageEvent<OpsTaskBoardWorkerRequest>) => {
  const payload = event.data;
  if (!payload) return;

  const query = payload.search.trim().toLowerCase();
  const statusGroups = createStatusGroups();
  const agentGroups: Record<string, string[]> = { unassigned: [] };
  const filteredIds: string[] = [];

  for (const task of payload.tasks) {
    if (query) {
      const matchesQuery =
        task.bookingRef.toLowerCase().includes(query) ||
        task.client.toLowerCase().includes(query) ||
        task.destination.toLowerCase().includes(query);
      if (!matchesQuery) continue;
    }

    if (payload.urgencyFilter !== "all" && task.urgency !== payload.urgencyFilter) {
      continue;
    }

    filteredIds.push(task.id);
    statusGroups[task.status].push(task.id);

    if (task.assigneeId) {
      if (!agentGroups[task.assigneeId]) {
        agentGroups[task.assigneeId] = [];
      }
      agentGroups[task.assigneeId].push(task.id);
    } else {
      agentGroups.unassigned.push(task.id);
    }
  }

  const result: OpsTaskBoardWorkerResult = {
    requestId: payload.requestId,
    filteredIds,
    statusGroups,
    agentGroups,
  };

  postMessage(result);
};
