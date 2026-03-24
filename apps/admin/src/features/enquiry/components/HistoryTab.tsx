import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Icons } from '../../Icons';
import { enquiryApi } from '../enquiry.api';
import type { EnquiryActivityItem } from '../types';

interface HistoryTabProps {
  enquiryId?: string;
  users?: Array<{ id: string; email?: string; name?: string }>;
}

const eventBadgeClass = (type: string) => {
  if (type === 'STATUS_CHANGED') return 'bg-blue-50 text-blue-700 border-blue-100';
  if (type.startsWith('FOLLOWUP_')) return 'bg-yellow-50 text-yellow-700 border-yellow-100';
  if (type === 'ASSIGNEES_UPDATED') return 'bg-purple-50 text-purple-700 border-purple-100';
  if (type === 'NOTE_ADDED') return 'bg-green-50 text-green-700 border-green-100';
  if (type === 'PRIORITY_CHANGED') return 'bg-red-50 text-red-700 border-red-100';
  if (type.startsWith('PROPOSAL_')) return 'bg-indigo-50 text-indigo-700 border-indigo-100';
  if (type.startsWith('DOCUMENT_')) return 'bg-orange-50 text-orange-700 border-orange-100';
  return 'bg-gray-50 text-gray-700 border-gray-200';
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const formatMeta = (meta?: Record<string, unknown>) => {
  if (!meta) return null;
  const entries = Object.entries(meta).filter(([, value]) => {
    return value !== null && value !== undefined && value !== '';
  });
  if (!entries.length) return null;

  return (
    <div className="mt-2 text-xs text-gray-500 space-y-1">
      {entries.map(([key, value]) => {
        if (Array.isArray(value)) {
          return (
            <p key={key}>
              <span className="font-semibold text-gray-600">{key}:</span> {value.join(', ')}
            </p>
          );
        }
        if (typeof value === 'object') {
          return null;
        }
        return (
          <p key={key}>
            <span className="font-semibold text-gray-600">{key}:</span> {String(value)}
          </p>
        );
      })}
    </div>
  );
};

export const HistoryTab: React.FC<HistoryTabProps> = ({ enquiryId, users = [] }) => {
  const [note, setNote] = useState('');
  const queryClient = useQueryClient();

  const userMap = useMemo(() => {
    const map = new Map<string, string>();
    users.forEach((user) => {
      map.set(user.id, user.name || user.email || user.id);
    });
    return map;
  }, [users]);

  const activityQuery = useQuery({
    queryKey: ['enquiries', enquiryId, 'activity'],
    enabled: Boolean(enquiryId),
    queryFn: async () => {
      if (!enquiryId) return { items: [] as EnquiryActivityItem[] };
      return enquiryApi.getEnquiryActivity(enquiryId);
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: async (value: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.addEnquiryNote(enquiryId, value);
    },
    onSuccess: async () => {
      setNote('');
      toast.success('Note added');
      if (!enquiryId) return;
      await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'activity'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'detail', enquiryId] });
    },
    onError: () => {
      toast.error('Failed to add note');
    },
  });

  const items = activityQuery.data?.items || [];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4">
        <h3 className="text-sm font-bold text-gray-900 mb-2">Add Note</h3>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="Add an internal note..."
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none"
        />
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-gray-500">{note.length} / 1000</span>
          <button
            onClick={() => addNoteMutation.mutate(note.trim())}
            disabled={!note.trim() || addNoteMutation.isPending}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60"
          >
            {addNoteMutation.isPending ? 'Saving...' : 'Add Note'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Activity Timeline</h3>
        </div>

        <div className="space-y-3">
          {activityQuery.isLoading ? (
            <div className="text-sm text-gray-500">Loading activity...</div>
          ) : items.length === 0 ? (
            <div className="text-sm text-gray-500">No activity yet.</div>
          ) : (
            items.map((item) => {
              const actor = item.actorUserId ? userMap.get(item.actorUserId) || item.actorUserId : 'System';
              const meta = (item.meta as Record<string, unknown> | undefined) || undefined;

              return (
                <div key={item.id} className="bg-gray-50 rounded-xl border border-gray-100 px-4 py-3 flex items-start gap-3">
                  <span className="p-2 bg-white rounded-full border border-gray-200 text-primary-600 shadow-sm mt-0.5">
                    <Icons.Clock size={16} />
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{item.message || item.type}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(item.createdAt)} - {actor}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${eventBadgeClass(item.type)}`}>
                        {item.type}
                      </span>
                    </div>
                    {formatMeta(meta)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
