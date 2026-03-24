import React, { useEffect, useState } from "react";
import {
  OperationsBooking,
  OpsNote,
  OpsActivity,
  OpsActivityType,
  mockGetOpsNotesAndActivities,
  mockAddOpsNote,
  mockUpdateOpsActivity
} from "../../mockOperationsData";

interface OpsNotesTabProps {
  booking: OperationsBooking;
  currentUserName?: string;
  currentUserRole?: string;
  onActivityUpdated?: () => Promise<void> | void;
}

type ActivityFilter = "all" | "system" | "ops_only" | "finance" | "services";

const activityTypeMeta: Record<
  OpsActivityType,
  { emoji: string; label: string; borderClass: string }
> = {
  note_added: { emoji: "📝", label: "Note", borderClass: "border-l-2 border-l-blue-400" },
  service_booked: { emoji: "✅", label: "Service booked", borderClass: "border-l-2 border-l-emerald-400" },
  voucher_uploaded: { emoji: "🎫", label: "Voucher", borderClass: "border-l-2 border-l-violet-400" },
  invoice_created: { emoji: "🧾", label: "Invoice", borderClass: "border-l-2 border-l-slate-500" },
  payment_recorded: { emoji: "💳", label: "Payment", borderClass: "border-l-2 border-l-emerald-500" },
  status_changed: { emoji: "✅", label: "Status change", borderClass: "border-l-2 border-l-amber-500" },
  system: { emoji: "⚙️", label: "System", borderClass: "border-l-2 border-l-slate-400" }
};

export const OpsNotesTab: React.FC<OpsNotesTabProps> = ({
  booking,
  currentUserName = "Ops user",
  currentUserRole = "Operations",
  onActivityUpdated
}) => {
  const [notes, setNotes] = useState<OpsNote[]>([]);
  const [activities, setActivities] = useState<OpsActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [savingPinId, setSavingPinId] = useState<string | null>(null);

  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const { notes, activities } = await mockGetOpsNotesAndActivities(booking.id);
      if (!mounted) return;
      setNotes(notes);
      setActivities(activities);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [booking.id]);

  async function refreshData() {
    const { notes, activities } = await mockGetOpsNotesAndActivities(booking.id);
    setNotes(notes);
    setActivities(activities);
  }

  async function handleAddNote() {
    if (!noteText.trim()) return;
    setNoteSaving(true);
    try {
      await mockAddOpsNote({
        bookingId: booking.id,
        authorName: currentUserName,
        authorRole: currentUserRole,
        text: noteText.trim().slice(0, 500)
      });
      await refreshData();
      setNoteText("");
    } finally {
      setNoteSaving(false);
    }
  }

  const sortedActivities = activities
    .slice()
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const pinnedActivities = sortedActivities.filter((a) => a.pinned);
  const regularActivities = sortedActivities.filter((a) => !a.pinned);

  const filteredActivities = regularActivities.filter((activity) => {
    if (activityFilter === "system" && activity.type !== "system") return false;
    if (activityFilter === "services") {
      if (!["service_booked", "voucher_uploaded"].includes(activity.type)) return false;
    }
    if (activityFilter === "finance") {
      if (!["invoice_created", "payment_recorded"].includes(activity.type)) return false;
    }
    if (activityFilter === "ops_only" && activity.type === "system") return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !activity.summary.toLowerCase().includes(q) &&
        !(activity.details || "").toLowerCase().includes(q) &&
        !activity.actorName.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  async function handleTogglePin(activity: OpsActivity) {
    setSavingPinId(activity.id);
    try {
      await mockUpdateOpsActivity(booking.id, activity.id, { pinned: !activity.pinned });
      await refreshData();
      await onActivityUpdated?.();
    } finally {
      setSavingPinId(null);
    }
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-2">
          <span className="text-base">📋</span>
          <div>
            <h2 className="text-xs font-semibold">Notes & activity</h2>
            <p className="text-[11px] text-muted-foreground">
              Internal notes and system activity for this booking.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="md:col-span-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2">
          <p className="text-xs font-medium">Internal notes</p>
          <p className="text-[11px] text-muted-foreground">
            Notes are visible only to the team. Clients do not see this section.
          </p>
          <textarea
            rows={4}
            className="text-xs mt-1 w-full border border-slate-200 rounded-lg p-2 bg-white"
            placeholder="Add a quick note for other ops or sales team members..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            maxLength={500}
          />
          <div className="flex items-center justify-between mt-1">
            <p className="text-[10px] text-gray-500">{noteText.length}/500</p>
            <button
              className="px-3 py-1.5 text-xs font-semibold bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60"
              onClick={handleAddNote}
              disabled={noteSaving || !noteText.trim()}
            >
              {noteSaving ? "Saving..." : "Add note"}
            </button>
          </div>
        </section>

        <section className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium">Recent notes</p>
            <span className="text-[11px] text-gray-500">
              {notes.length} note{notes.length !== 1 ? "s" : ""}
            </span>
          </div>
          {loading ? (
            <p className="text-[11px] text-gray-500">Loading notes...</p>
          ) : notes.length === 0 ? (
            <p className="text-[11px] text-gray-500">No notes yet. Add context for your team.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-auto">
              {notes.slice(0, 5).map((note) => (
                <NoteItem key={note.id} note={note} />
              ))}
            </div>
          )}
        </section>
      </div>

      {pinnedActivities.length > 0 && (
        <section className="mb-3 rounded-2xl border border-slate-200 bg-white px-3 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-sm">⭐</span>
              <h3 className="text-xs font-semibold">Pinned notes</h3>
            </div>
            <p className="text-[10px] text-muted-foreground">Important notes you want visible at a glance.</p>
          </div>
          <div className="space-y-1.5">
            {pinnedActivities.map((activity) => {
              const meta = activityTypeMeta[activity.type] || activityTypeMeta.system;
              const created = new Date(activity.timestamp).toLocaleString(undefined, {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
              });
              return (
                <div
                  key={activity.id}
                  className={`rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2 flex items-start gap-2 text-xs ${meta.borderClass}`}
                >
                  <div className="mt-[2px] text-sm">{meta.emoji}</div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium truncate">{meta.label}</p>
                      <button
                        type="button"
                        onClick={() => handleTogglePin(activity)}
                        className="text-[10px] text-amber-700 hover:underline inline-flex items-center gap-1"
                        disabled={savingPinId === activity.id}
                      >
                        <span>⭐</span>
                        <span>Unpin</span>
                      </button>
                    </div>
                    <p className="text-[11px]">{activity.summary || activity.details || ""}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {activity.actorName} · {created}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-3 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium">Activity log</p>
            <span className="text-[11px] text-gray-500">
              Chronological feed of services, vouchers, invoices, payments and notes.
            </span>
          </div>
          <div className="flex items-center gap-2">
            {[
              { id: "all", label: "All" },
              { id: "ops_only", label: "Ops only" },
              { id: "services", label: "Services" },
              { id: "finance", label: "Finance" },
              { id: "system", label: "System" }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivityFilter(item.id as ActivityFilter)}
                className={`px-2 py-1 rounded-full text-[11px] border ${
                  activityFilter === item.id
                    ? "bg-orange-50 border-orange-400 text-orange-700"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <p className="text-[11px] text-gray-500">Latest actions for: {booking.title}</p>
          <div className="relative">
            <input
              className="h-8 text-xs pl-7 pr-2 border border-slate-200 rounded-lg"
              placeholder="Search by user, action, keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="absolute left-2 top-1.5 text-[11px] text-slate-400">🔍</span>
          </div>
        </div>

        <div className="border border-slate-200 rounded-xl max-h-80 overflow-auto">
          {loading ? (
            <p className="text-[11px] text-gray-500 px-3 py-2">Loading activity...</p>
          ) : filteredActivities.length === 0 ? (
            <p className="text-[11px] text-gray-500 px-3 py-2">
              No activities match the selected filters for this booking.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {filteredActivities.map((activity) => (
                <ActivityItem
                  key={activity.id}
                  activity={activity}
                  onTogglePin={() => handleTogglePin(activity)}
                  pinSaving={savingPinId === activity.id}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

interface NoteItemProps {
  note: OpsNote;
}

function NoteItem({ note }: NoteItemProps) {
  const date = new Date(note.timestamp);
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1.5 text-xs">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1">
          <span className="font-medium">{note.authorName}</span>
          {note.authorRole && <span className="text-[10px] text-gray-500">· {note.authorRole}</span>}
        </div>
        <span className="text-[10px] text-gray-500">
          {date.toLocaleString(undefined, {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
          })}
        </span>
      </div>
      <p className="text-[11px] leading-snug whitespace-pre-wrap">{note.text}</p>
    </div>
  );
}

interface ActivityItemProps {
  activity: OpsActivity;
  onTogglePin: () => void;
  pinSaving: boolean;
}

function ActivityItem({ activity, onTogglePin, pinSaving }: ActivityItemProps) {
  const dt = new Date(activity.timestamp);
  const meta = activityTypeMeta[activity.type] || activityTypeMeta.system;

  return (
    <div
      className={`px-3 py-2 flex items-start gap-3 text-xs rounded-lg border border-slate-200 bg-white ${meta.borderClass}`}
    >
      <div className="mt-[2px] h-6 w-6 flex items-center justify-center rounded-full bg-slate-100">
        <span className="text-[13px]">{meta.emoji}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            <span className="font-medium truncate">{activity.actorName}</span>
            {activity.actorRole && <span className="text-[10px] text-gray-500">· {activity.actorRole}</span>}
            <span className="ml-2 px-2 py-[1px] rounded-full bg-slate-50 text-[10px] text-slate-600 border border-slate-200">
              {meta.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePin}
              className="text-[10px] text-slate-500 hover:text-amber-700 inline-flex items-center gap-1"
              disabled={pinSaving}
            >
              <span>{activity.pinned ? "⭐" : "☆"}</span>
              <span>{activity.pinned ? "Pinned" : "Pin"}</span>
            </button>
            <span className="text-[10px] text-gray-500 shrink-0">
              {dt.toLocaleString(undefined, {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
              })}
            </span>
          </div>
        </div>
        <p className="mt-0.5 text-[11px] leading-snug">{activity.summary}</p>
        {activity.details && <p className="mt-0.5 text-[10px] text-gray-500 whitespace-pre-wrap">{activity.details}</p>}
      </div>
    </div>
  );
}
