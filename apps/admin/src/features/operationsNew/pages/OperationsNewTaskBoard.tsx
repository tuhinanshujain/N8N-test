import React, { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Filter, MoreHorizontal, Search, Users, Wand2 } from "lucide-react";
import clsx from "clsx";
import { useMutation } from "@tanstack/react-query";
import OperationsLayout from "../components/OperationsLayout";
import { Button, Input, Select } from "../components/OpsPrimitives";
import { getOpsTaskBoardPrefs, saveOpsTaskBoardPrefs } from "../operations.storage";
import { useOperationsTaskBoard } from "../operations.queries";
import type { KanbanStatus, OpsAgent, OpsTask, OpsTaskBoardWorkerResult, UrgencyLevel } from "../operations.types";

type RowComponentProps<T> = {
  index: number;
  style: CSSProperties;
} & T;

type SimpleListProps<T> = {
  rowCount: number;
  rowHeight: number;
  rowComponent: React.ComponentType<RowComponentProps<T>>;
  rowProps: T;
  style?: CSSProperties;
};

const List = <T,>({ rowCount, rowHeight, rowComponent: RowComponent, rowProps, style }: SimpleListProps<T>) => {
  const mergedStyle: CSSProperties = {
    overflowY: "auto",
    ...style,
  };

  return (
    <div style={mergedStyle}>
      {Array.from({ length: rowCount }).map((_, index) => (
        <RowComponent key={index} index={index} style={{ height: rowHeight }} {...rowProps} />
      ))}
    </div>
  );
};

const TASK_ROW_HEIGHT = 214;

const createStatusGroups = (): Record<KanbanStatus, string[]> => ({
  Unassigned: [],
  Processing: [],
  Blocked: [],
  "Voucher Pending": [],
  Ready: [],
});

const STATUS_COLUMNS: {
  id: string;
  title: string;
  subtitle: string;
  status: KanbanStatus;
  accent: string;
  dot: string;
}[] = [
  {
    id: "unassigned",
    title: "Unassigned / Inbox",
    subtitle: "New files from Sales",
    status: "Unassigned",
    accent: "border-slate-300",
    dot: "bg-slate-400",
  },
  {
    id: "processing",
    title: "Processing / Booking",
    subtitle: "Files currently being worked on",
    status: "Processing",
    accent: "border-blue-300",
    dot: "bg-blue-500",
  },
  {
    id: "blocked",
    title: "Supplier Issues / Blocked",
    subtitle: "Vendor delays or payment stuck",
    status: "Blocked",
    accent: "border-red-300",
    dot: "bg-red-500",
  },
  {
    id: "voucher",
    title: "Voucher Pending",
    subtitle: "Bookings done, waiting upload",
    status: "Voucher Pending",
    accent: "border-orange-300",
    dot: "bg-orange-500",
  },
  {
    id: "ready",
    title: "Ready for Dispatch",
    subtitle: "All done, ready to send",
    status: "Ready",
    accent: "border-green-300",
    dot: "bg-green-500",
  },
];

const AVATAR_COLORS = ["bg-indigo-100 text-indigo-700", "bg-amber-100 text-amber-700", "bg-emerald-100 text-emerald-700", "bg-sky-100 text-sky-700", "bg-rose-100 text-rose-700"];

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const daysUntil = (dateStr: string) => {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const Pill = ({ color, label }: { color: string; label: string }) => (
  <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", color)}>
    {label}
  </span>
);


const AvatarCircle = ({ name, avatar, colorIndex = 0 }: { name: string; avatar?: string; colorIndex?: number }) => (
  <div
    className={clsx(
      "flex h-8 w-8 items-center justify-center rounded-full border border-white text-xs font-semibold shadow-sm",
      AVATAR_COLORS[colorIndex % AVATAR_COLORS.length]
    )}
    title={name}
  >
    {avatar || name.slice(0, 2)}
  </div>
);

const ProgressBar = ({ value }: { value: number }) => (
  <div className="h-2 w-full rounded-full bg-slate-100">
    <div
      className="h-2 rounded-full transition-all"
      style={{
        width: `${Math.min(100, Math.max(0, value))}%`,
        backgroundColor: value >= 85 ? "#22C55E" : value >= 50 ? "#3B82F6" : "#F97316",
      }}
    />
  </div>
);

const ColumnEmpty = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/70 px-3 py-6 text-center text-sm text-slate-500">
    <Users className="mb-2 h-5 w-5 text-slate-400" />
    {label}
  </div>
);

const TaskCard = ({
  task,
  assignee,
  onAssignClick,
  isAssigning,
  onAssign,
  onDragStart,
  onDragEnd,
  team,
}: {
  task: OpsTask;
  assignee?: OpsAgent | undefined;
  onAssignClick: () => void;
  isAssigning: boolean;
  onAssign: (assigneeId: string | null) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  team: OpsAgent[];
}) => {
  const days = daysUntil(task.travelDate);
  const urgencyPill =
    task.urgency === "High"
      ? "bg-red-50 text-red-600 border border-red-200"
      : task.urgency === "Low"
      ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
      : "bg-blue-50 text-blue-700 border border-blue-100";

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      className={clsx(
        "group relative rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
        task.urgency === "High" && "border-l-4 border-l-red-500 pl-2.5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">{task.bookingRef}</div>
          <div className="text-xs text-slate-500">{task.destination}</div>
        </div>
        <Pill color={urgencyPill} label={task.urgency === "High" ? "Urgent" : task.urgency} />
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="text-sm font-medium text-slate-900">{task.client}</div>
        <div className={clsx("text-xs font-medium", days <= 7 ? "text-red-600" : "text-slate-600")}>
          Travel: {formatDate(task.travelDate)} {days <= 7 ? `(in ${days} days)` : ""}
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>Fulfillment</span>
            <span className="font-semibold text-slate-600">{task.progress}%</span>
          </div>
          <ProgressBar value={task.progress} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            className={clsx(
              "flex h-9 w-9 items-center justify-center rounded-full border",
              task.assigneeId ? "border-slate-200" : "border-dashed border-slate-300"
            )}
            onClick={onAssignClick}
            title={assignee ? `Assigned to ${assignee.name}` : "Assign to agent"}
          >
            {assignee ? (
              <AvatarCircle name={assignee.name} avatar={assignee.avatar} colorIndex={parseInt(assignee.id.slice(-1), 10)} />
            ) : (
              <span className="text-lg font-bold text-slate-400">+</span>
            )}
          </Button>

          {isAssigning && (
            <div className="absolute left-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Assign to</div>
              <div className="space-y-1">
                <AssignRow label="Unassigned" detail="Send back to inbox" onClick={() => onAssign(null)} highlight={!task.assigneeId} />
                {team.map((member, index) => (
                  <AssignRow
                    key={member.id}
                    label={member.name}
                    detail={`${member.activeTasks} active`}
                    onClick={() => onAssign(member.id)}
                    avatar={<AvatarCircle name={member.name} avatar={member.avatar} colorIndex={index} />}
                    highlight={task.assigneeId === member.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Pill color="bg-slate-100 text-slate-700" label={task.status} />
          <Button variant="ghost" size="icon" className="text-slate-500">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const AssignRow = ({
  label,
  detail,
  onClick,
  avatar,
  highlight,
}: {
  label: string;
  detail?: string;
  onClick: () => void;
  avatar?: React.ReactNode;
  highlight?: boolean;
}) => (
  <button
    onClick={onClick}
    className={clsx(
      "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors",
      highlight ? "bg-slate-100 text-slate-900" : "hover:bg-slate-50 text-slate-700"
    )}
  >
    {avatar || <div className="h-8 w-8 rounded-full border border-dashed border-slate-300 text-center text-lg text-slate-400">+</div>}
    <div>
      <div className="font-medium">{label}</div>
      {detail && <div className="text-xs text-slate-500">{detail}</div>}
    </div>
  </button>
);

type TaskRowData = {
  tasks: OpsTask[];
  team: OpsAgent[];
  assigningTaskId: string | null;
  setAssigningTaskId: React.Dispatch<React.SetStateAction<string | null>>;
  onAssign: (taskId: string, assigneeId: string | null) => void;
  setDraggingId: React.Dispatch<React.SetStateAction<string | null>>;
};

const TaskRow = ({ index, style, tasks, team, assigningTaskId, setAssigningTaskId, onAssign, setDraggingId }: RowComponentProps<TaskRowData>) => {
  const task = tasks[index];
  if (!task) return null;

  const rowStyle = {
    ...style,
    width: "100%",
  } as CSSProperties;
  const assignee = team.find((member) => member.id === task.assigneeId);

  return (
    <div style={rowStyle} className="pb-3">
      <TaskCard
        task={task}
        assignee={assignee}
        isAssigning={assigningTaskId === task.id}
        onAssignClick={() => setAssigningTaskId(assigningTaskId === task.id ? null : task.id)}
        onAssign={(assigneeId) => onAssign(task.id, assigneeId)}
        onDragStart={(id) => setDraggingId(id)}
        onDragEnd={() => setDraggingId(null)}
        team={team}
      />
    </div>
  );
};

export default function OpsTaskAllocationBoard() {
  const { data: taskData } = useOperationsTaskBoard();
  const [viewMode, setViewMode] = useState<"status" | "agent">("status");
  const [search, setSearch] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState<"all" | UrgencyLevel>("all");
  const [tasks, setTasks] = useState<OpsTask[]>([]);
  const [statusGroups, setStatusGroups] = useState<Record<KanbanStatus, string[]>>(createStatusGroups);
  const [agentGroups, setAgentGroups] = useState<Record<string, string[]>>({ unassigned: [] });
  const [workerFailed, setWorkerFailed] = useState(false);
  const tasksRef = useRef<OpsTask[]>([]);
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const [assigningTaskId, setAssigningTaskId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const team = taskData?.team ?? [];

  const addMutation = useMutation({
    mutationFn: async (updateTasks: (current: OpsTask[]) => OpsTask[]) => updateTasks(tasksRef.current),
    onSuccess: (nextTasks) => {
      setTasks(nextTasks);
    },
  });

  const computeSyncGroups = (source: OpsTask[]) => {
    const query = search.trim().toLowerCase();
    const nextStatusGroups = createStatusGroups();
    const nextAgentGroups: Record<string, string[]> = { unassigned: [] };

    for (const task of source) {
      if (query) {
        const matchesSearch =
          task.bookingRef.toLowerCase().includes(query) ||
          task.client.toLowerCase().includes(query) ||
          task.destination.toLowerCase().includes(query);
        if (!matchesSearch) continue;
      }

      if (urgencyFilter !== "all" && task.urgency !== urgencyFilter) continue;

      nextStatusGroups[task.status].push(task.id);

      if (task.assigneeId) {
        if (!nextAgentGroups[task.assigneeId]) {
          nextAgentGroups[task.assigneeId] = [];
        }
        nextAgentGroups[task.assigneeId].push(task.id);
      } else {
        nextAgentGroups.unassigned.push(task.id);
      }
    }

    setStatusGroups(nextStatusGroups);
    setAgentGroups(nextAgentGroups);
  };

  useEffect(() => {
    if (taskData?.tasks) {
      setTasks(taskData.tasks);
    }
  }, [taskData]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    const worker = new Worker(new URL("../workers/operationsTaskBoard.worker.ts", import.meta.url), { type: "module" });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<OpsTaskBoardWorkerResult>) => {
      if (event.data.requestId !== requestIdRef.current) return;
      setStatusGroups(event.data.statusGroups);
      setAgentGroups(event.data.agentGroups);
    };

    worker.onerror = () => {
      setWorkerFailed(true);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const nextRequestId = requestIdRef.current + 1;
    requestIdRef.current = nextRequestId;

    if (workerFailed || !workerRef.current) {
      computeSyncGroups(tasks);
      return;
    }

    workerRef.current.postMessage({
      requestId: nextRequestId,
      tasks,
      search,
      urgencyFilter,
    });
  }, [tasks, search, urgencyFilter, workerFailed]);

  useEffect(() => {
    let isMounted = true;
    getOpsTaskBoardPrefs().then((saved) => {
      if (!saved || !isMounted) return;
      setViewMode((saved.viewMode as "status" | "agent") || "status");
      setSearch(saved.search || "");
      setUrgencyFilter((saved.urgencyFilter as UrgencyLevel | "all") || "all");
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    saveOpsTaskBoardPrefs({ viewMode, search, urgencyFilter });
  }, [viewMode, search, urgencyFilter]);

  const agentColumns = useMemo(
    () => [
      {
        id: "unassigned",
        title: "Unassigned",
        subtitle: "Inbox",
        accent: "border-slate-300",
        dot: "bg-slate-400",
      },
      ...team.map((member, index) => ({
        id: member.id,
        title: member.name,
        subtitle: `${member.activeTasks} active`,
        accent: "border-emerald-300",
        dot: AVATAR_COLORS[index % AVATAR_COLORS.length]?.replace("bg-", "bg-").split(" ")[0] || "bg-emerald-500",
      })),
    ],
    [team]
  );

  const taskMap = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);

  const columnsToRender = viewMode === "status" ? STATUS_COLUMNS : agentColumns;

  const onAssign = (taskId: string, assigneeId: string | null) => {
    addMutation.mutate((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assigneeId,
              status: assigneeId ? (t.status === "Unassigned" ? "Processing" : t.status) : "Unassigned",
            }
          : t
      )
    );
    setAssigningTaskId(null);
  };

  const autoAssign = () => {
    if (!team.length) return;
    let index = 0;
    addMutation.mutate((prev) =>
      prev.map((task) => {
        if (task.assigneeId) return task;
        const member = team[index % team.length];
        index += 1;
        return { ...task, assigneeId: member.id, status: task.status === "Unassigned" ? "Processing" : task.status };
      })
    );
  };

  const handleDrop = (columnId: string, event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain") || draggingId;
    if (!taskId) return;

    addMutation.mutate((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;

        if (viewMode === "status") {
          const column = STATUS_COLUMNS.find((c) => c.id === columnId);
          return column ? { ...task, status: column.status } : task;
        }

        if (columnId === "unassigned") {
          return { ...task, assigneeId: null, status: "Unassigned" };
        }

        return { ...task, assigneeId: columnId };
      })
    );
    setDraggingId(null);
  };

  const renderColumn = (column: (typeof STATUS_COLUMNS)[number] | (typeof agentColumns)[number]) => {
    const columnTaskIds =
      viewMode === "status"
        ? statusGroups[(column as (typeof STATUS_COLUMNS)[number]).status] || []
        : agentGroups[column.id] || [];
    const columnTasks = columnTaskIds.map((taskId) => taskMap.get(taskId)).filter(Boolean) as OpsTask[];

    const showAutoAssign = viewMode === "status" && column.id === "unassigned";

    return (
      <div
        key={column.id}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => handleDrop(column.id, e)}
        className={clsx(
          "flex w-80 shrink-0 flex-col rounded-2xl border-2 border-dashed bg-slate-100/80 p-3 backdrop-blur",
          "transition-colors",
          "hover:border-slate-300",
          (column as any).accent
        )}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className={clsx("h-2.5 w-2.5 rounded-full", (column as any).dot)} />
              <div className="text-sm font-semibold text-slate-900">{(column as any).title}</div>
            </div>
            <div className="text-xs text-slate-500">{(column as any).subtitle}</div>
          </div>
          <div className="flex items-center gap-1">
            {showAutoAssign && (
              <Button variant="ghost" size="sm" onClick={autoAssign} className="text-xs text-slate-700 hover:text-slate-900">
                <Wand2 className="mr-1 h-4 w-4" />
                Auto-Assign
              </Button>
            )}
            <Pill color="bg-white text-slate-700 border border-slate-200" label={`${columnTasks.length}`} />
          </div>
        </div>

        <div className="flex flex-1 flex-col">
          {columnTasks.length === 0 ? (
            <ColumnEmpty label="No tasks in this lane" />
          ) : (
            <List
              rowCount={columnTasks.length}
              rowHeight={TASK_ROW_HEIGHT}
              rowComponent={TaskRow}
              rowProps={{ tasks: columnTasks, team, assigningTaskId, setAssigningTaskId, onAssign, setDraggingId }}
              overscanCount={4}
              style={{ height: Math.min(560, Math.max(TASK_ROW_HEIGHT, columnTasks.length * TASK_ROW_HEIGHT)) }}
            />
          )}
        </div>
      </div>
    );
  };

  return (
<OperationsLayout>
  <div className="w-full max-w-[1920px] mx-auto py-6 pt-0 space-y-6">
 
    {/* ================= SEARCH + FILTER ================= */}
   <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
    <div className="flex flex-col sm:flex-row flex-1 items-stretch sm:items-center gap-3"> 
  {/* Search */}
  <div className="relative w-full max-w-none sm:max-w-md">
    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    <Input
      placeholder="Search Task..."
      className="pl-9 w-full"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </div>

  {/* Filter */}
  <div className="flex items-center gap-2 w-full sm:w-auto"> 
    <Select
      className="w-full sm:w-auto"
      value={urgencyFilter}
      onChange={(e) => setUrgencyFilter(e.target.value as UrgencyLevel | "all")}
    >
      <option value="all">Filter by Urgency</option>
      <option value="High">High urgency</option>
      <option value="Normal">Normal</option>
      <option value="Low">Low</option>
    </Select>
  </div>

  <div className="flex w-full md:w-auto items-center bg-white border border-gray-200 rounded-lg p-1">
    <button
      onClick={() => setViewMode("status")}
      className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
        viewMode === "status" ? "bg-primary-500 text-white" : "text-gray-500 hover:bg-gray-50"
      }`}
    >
      By Status
    </button>

    <button
      onClick={() => setViewMode("agent")}
      className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
        viewMode === "agent" ? "bg-primary-500 text-white" : "text-gray-500 hover:bg-gray-50"
      }`}
    >
      By Agent
    </button>
  </div>
</div> 
    </div> 

    {/* ================= KANBAN BOARD ================= */}
<div className="rounded-3xl border border-slate-200 bg-slate-50 shadow-sm">
  <div
    className="
      overflow-y-auto overflow-x-hidden
      min-[400px]:overflow-x-auto min-[400px]:overflow-y-hidden
      pb-4 touch-pan-x
    "
  >
    <div
      className="
        flex flex-col
        min-[400px]:flex-row
        min-w-full min-[400px]:min-w-max
        gap-4 p-4
      "
    >
      {columnsToRender.map((col) => renderColumn(col))}
    </div>
  </div>
</div>


  </div>
</OperationsLayout> 
  );
}

const ToggleChip = ({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) => (
  <button
    onClick={onClick}
    className={clsx(
      "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
      active ? "bg-slate-900 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
    )}
  >
    {label}
  </button>
);
