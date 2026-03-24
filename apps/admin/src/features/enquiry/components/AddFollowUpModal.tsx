import React, { useEffect, useMemo, useState } from 'react';
import { Icons } from '../../Icons';
import type { AddFollowUpModalProps, FollowUpChannel } from '../types';

const toDateTimeLocal = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
};

export const AddFollowUpModal: React.FC<AddFollowUpModalProps> = ({
  isOpen,
  onClose,
  enquiryId,
  clientName,
  onSave,
  users = [],
}) => {
  const initialSchedule = useMemo(() => {
    const value = new Date();
    value.setMinutes(value.getMinutes() + 30);
    return toDateTimeLocal(value);
  }, [isOpen]);

  const [scheduledAt, setScheduledAt] = useState(initialSchedule);
  const [channel, setChannel] = useState<FollowUpChannel>('Call');
  const [title, setTitle] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    setScheduledAt(initialSchedule);
    setChannel('Call');
    setTitle('');
    setAssignedUserId('');
    setNotes('');
  }, [initialSchedule, isOpen]);

  if (!isOpen) return null;

  const save = async () => {
    if (!scheduledAt || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      await onSave?.({
        scheduledAt: new Date(scheduledAt).toISOString(),
        channel,
        title: title.trim() || undefined,
        assignedUserId: assignedUserId || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl animate-in fade-in slide-in-from-right duration-200">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-start bg-gray-50 sticky top-0 z-10">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Add Follow-Up</h3>
            <p className="text-xs text-gray-500 mt-0.5">Create and assign a follow-up linked to this enquiry.</p>
            {(enquiryId || clientName) && (
              <p className="text-xs text-gray-600 mt-1">
                {enquiryId && <span className="font-semibold text-gray-800">{enquiryId}</span>}
                {enquiryId && clientName ? ' | ' : ''}
                {clientName}
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors" disabled={isSaving}>
            <Icons.Close size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Schedule</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">Channel</label>
              <select
                value={channel}
                onChange={(event) => setChannel(event.target.value as FollowUpChannel)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
              >
                {['Call', 'WhatsApp', 'Email', 'Meeting', 'Other'].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">Assigned User</label>
              <select
                value={assignedUserId}
                onChange={(event) => setAssignedUserId(event.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email || user.id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-2 block">Title</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Optional short title"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Details / Notes</label>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={5}
              maxLength={1000}
              placeholder="Add context, commitments, or next steps..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
            />
            <div className="text-right text-xs text-gray-500 mt-1">{notes.length} / 1000</div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={isSaving || !scheduledAt}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 shadow-sm transition-colors disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save Follow-Up'}
          </button>
        </div>
      </div>
    </div>
  );
};
