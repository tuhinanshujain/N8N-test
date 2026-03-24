import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Icons } from '../../Icons';
import { enquiryApi } from '../enquiry.api';
import type { EnquiryFollowUp, EnquiryFollowUpStatus, FollowUpFormData } from '../types';
import { AddFollowUpModal } from './AddFollowUpModal';

interface TasksTabProps {
  enquiryId?: string;
  clientName?: string;
  users?: Array<{ id: string; email?: string; name?: string }>;
}

const formatDateTime = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const getStatusBadge = (status: string) => {
  if (status === 'DONE') return 'bg-green-50 text-green-700 border-green-100';
  if (status === 'CANCELLED') return 'bg-red-50 text-red-700 border-red-100';
  return 'bg-yellow-50 text-yellow-700 border-yellow-100';
};

export const TasksTab: React.FC<TasksTabProps> = ({ enquiryId, clientName, users = [] }) => {
  const queryClient = useQueryClient();
  const [activeStatus, setActiveStatus] = useState<EnquiryFollowUpStatus>('PENDING');
  const [isAddOpen, setAddOpen] = useState(false);

  const queryKey = useMemo(
    () => ['enquiries', enquiryId, 'followups', activeStatus],
    [enquiryId, activeStatus]
  );

  const followUpsQuery = useQuery({
    queryKey,
    enabled: Boolean(enquiryId),
    queryFn: async () => {
      if (!enquiryId) return { items: [] as EnquiryFollowUp[] };
      return enquiryApi.getEnquiryFollowUps(enquiryId, activeStatus);
    },
  });

  const refresh = async () => {
    if (!enquiryId) return;
    await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'followups'] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'activity'] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', 'detail', enquiryId] });
  };

  const createMutation = useMutation({
    mutationFn: async (payload: FollowUpFormData) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.createEnquiryFollowUp(enquiryId, payload);
    },
    onSuccess: async () => {
      toast.success('Follow-up created');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to create follow-up');
    },
  });

  const completeMutation = useMutation({
    mutationFn: async (followupId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.completeEnquiryFollowUp(enquiryId, followupId);
    },
    onSuccess: async () => {
      toast.success('Follow-up marked done');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to complete follow-up');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (followupId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.cancelEnquiryFollowUp(enquiryId, followupId);
    },
    onSuccess: async () => {
      toast.success('Follow-up cancelled');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to cancel follow-up');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (followupId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.deleteEnquiryFollowUp(enquiryId, followupId);
    },
    onSuccess: async () => {
      toast.success('Follow-up deleted');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to delete follow-up');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: async ({ followupId, scheduledAt }: { followupId: string; scheduledAt: string }) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.updateEnquiryFollowUp(enquiryId, followupId, { scheduledAt });
    },
    onSuccess: async () => {
      toast.success('Follow-up rescheduled');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to reschedule follow-up');
    },
  });

  const handleReschedule = (item: EnquiryFollowUp) => {
    const defaultValue = item.scheduledAt ? new Date(item.scheduledAt).toISOString() : '';
    const nextValue = window.prompt('Enter new schedule in ISO format', defaultValue);
    if (!nextValue || !nextValue.trim()) {
      return;
    }
    const parsed = new Date(nextValue);
    if (Number.isNaN(parsed.getTime())) {
      toast.error('Invalid datetime format');
      return;
    }
    rescheduleMutation.mutate({ followupId: item.id, scheduledAt: parsed.toISOString() });
  };

  const items = followUpsQuery.data?.items || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <div className="flex items-center gap-2">
          {(['PENDING', 'DONE'] as EnquiryFollowUpStatus[]).map((value) => (
            <button
              key={value}
              onClick={() => setActiveStatus(value)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                activeStatus === value
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600"
        >
          <Icons.Plus size={16} /> Add Follow-Up
        </button>
      </div>

      <div className="space-y-3">
        {followUpsQuery.isLoading ? (
          <div className="text-sm text-gray-500">Loading follow-ups...</div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">
            No follow-ups in {activeStatus}.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.title || `${item.channel} follow-up`}</p>
                  <p className="text-xs text-gray-500 mt-1">{formatDateTime(item.scheduledAt)}</p>
                  <p className="text-xs text-gray-500 mt-1">Channel: {item.channel}</p>
                  {item.assignedUserId ? <p className="text-xs text-gray-500 mt-1">Assigned: {item.assignedUserId}</p> : null}
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(item.status)}`}>
                  {item.status}
                </span>
              </div>

              {item.notes ? <p className="text-sm text-gray-600 mt-3 whitespace-pre-wrap">{item.notes}</p> : null}

              <div className="flex flex-wrap gap-2 mt-4">
                {item.status === 'PENDING' ? (
                  <>
                    <button
                      onClick={() => completeMutation.mutate(item.id)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-green-50 text-green-700 border border-green-100"
                    >
                      Mark Done
                    </button>
                    <button
                      onClick={() => handleReschedule(item)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-100"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => cancelMutation.mutate(item.id)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-orange-50 text-orange-700 border border-orange-100"
                    >
                      Cancel
                    </button>
                  </>
                ) : null}
                <button
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-red-50 text-red-700 border border-red-100"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <AddFollowUpModal
        isOpen={isAddOpen}
        onClose={() => setAddOpen(false)}
        enquiryId={enquiryId}
        clientName={clientName}
        users={users}
        onSave={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
};
