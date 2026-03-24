import React, { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { ActionMenu } from '@travnet/ui';
import { Icons } from '../../Icons';
import { enquiryApi, type EnquiryProposal } from '../enquiry.api';

interface ProposalsTabProps {
  enquiryId: string;
  clientName?: string;
  primaryEmail?: string;
}

const statusClass = (status: string) => {
  if (status === 'SENT') return 'border-blue-100 text-blue-700 bg-blue-50';
  if (status === 'DRAFT') return 'border-gray-200 text-gray-600 bg-gray-50';
  if (status === 'ACCEPTED') return 'border-green-100 text-green-700 bg-green-50';
  if (status === 'DECLINED') return 'border-red-100 text-red-700 bg-red-50';
  if (status === 'CANCELLED') return 'border-orange-100 text-orange-700 bg-orange-50';
  return 'border-gray-200 text-gray-600 bg-gray-50';
};

const formatDate = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const formatAmount = (proposal: EnquiryProposal) => {
  const currency = proposal.currency || 'INR';
  const amount = Number(proposal.totalAmount ?? 0);
  return `${currency} ${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
};

export const ProposalsTab: React.FC<ProposalsTabProps> = ({ enquiryId }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const proposalsQuery = useQuery({
    queryKey: ['enquiries', enquiryId, 'proposals'],
    enabled: Boolean(enquiryId),
    queryFn: async () => {
      if (!enquiryId) {
        return { items: [] as EnquiryProposal[] };
      }
      return enquiryApi.getEnquiryProposals(enquiryId);
    },
  });

  const refresh = async () => {
    if (!enquiryId) return;
    await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'proposals'] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'activity'] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', 'detail', enquiryId] });
  };

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.createEnquiryProposal(enquiryId, {
        title: `Quotation ${new Date().toLocaleDateString()}`,
        currency: 'INR',
      });
    },
    onSuccess: async (proposal) => {
      toast.success('Quotation created');
      await refresh();
      navigate(`/admin/enquiries/${encodeURIComponent(enquiryId)}/proposals/${encodeURIComponent(proposal.id)}/edit`);
    },
    onError: () => {
      toast.error('Failed to create quotation');
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (proposalId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.sendEnquiryProposal(enquiryId, proposalId);
    },
    onSuccess: async () => {
      toast.success('Quotation sent');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to send quotation');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ proposalId, status }: { proposalId: string; status: string }) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.updateEnquiryProposal(enquiryId, proposalId, { status });
    },
    onSuccess: async () => {
      toast.success('Quotation updated');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to update quotation');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (proposalId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.deleteEnquiryProposal(enquiryId, proposalId);
    },
    onSuccess: async () => {
      toast.success('Quotation deleted');
      await refresh();
    },
    onError: () => {
      toast.error('Failed to delete quotation');
    },
  });

  const proposals = useMemo(() => proposalsQuery.data?.items || [], [proposalsQuery.data]);
  const isBusy =
    createMutation.isPending ||
    sendMutation.isPending ||
    updateStatusMutation.isPending ||
    deleteMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Quotations for this Enquiry</h3>
        <button
          onClick={() => createMutation.mutate()}
          disabled={isBusy}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 shadow-sm transition-colors disabled:opacity-60"
        >
          <Icons.Plus size={16} /> Create New Quotation
        </button>
      </div>

      {proposalsQuery.isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-sm text-gray-500">Loading quotations...</div>
      ) : proposals.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-sm text-gray-500">
          No quotations yet. Create one to start proposal sharing.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {proposals.map((proposal) => {
            const actions = [
              {
                label: 'Edit quotation',
                onSelect: () =>
                  navigate(
                    `/admin/enquiries/${encodeURIComponent(enquiryId)}/proposals/${encodeURIComponent(proposal.id)}/edit`
                  ),
                tone: 'primary' as const,
              },
              ...(proposal.status === 'DRAFT'
                ? [{ label: 'Send quotation', onSelect: () => sendMutation.mutate(proposal.id) }]
                : []),
              ...(proposal.status === 'SENT'
                ? [
                    {
                      label: 'Mark as Accepted',
                      onSelect: () => updateStatusMutation.mutate({ proposalId: proposal.id, status: 'ACCEPTED' }),
                    },
                    {
                      label: 'Mark as Declined',
                      onSelect: () => updateStatusMutation.mutate({ proposalId: proposal.id, status: 'DECLINED' }),
                    },
                  ]
                : []),
              ...(proposal.status === 'DRAFT' || proposal.status === 'SENT'
                ? [{ label: 'Delete quotation', onSelect: () => deleteMutation.mutate(proposal.id), tone: 'danger' as const }]
                : []),
            ];

            return (
              <div
                key={proposal.id}
                className="bg-white rounded-2xl border border-[#E7E7E7] shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4 gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-lg font-semibold text-gray-900 line-clamp-1" title={proposal.title}>
                      {proposal.title}
                    </p>
                    <p className="text-sm text-gray-500">Quotation #{proposal.id}</p>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase rounded-full border ${statusClass(
                        proposal.status
                      )}`}
                    >
                      {proposal.status}
                    </span>
                  </div>
                  <ActionMenu actions={actions} />
                </div>

                <div className="space-y-1 text-sm text-gray-700 mb-4">
                  <p className="font-semibold">Value: {formatAmount(proposal)}</p>
                  <p className="text-xs text-gray-400">Sent: {formatDate(proposal.sentAt)}</p>
                  <p className="text-xs text-gray-400">Created: {formatDate(proposal.createdAt)}</p>
                </div>

                <div className="flex items-center justify-end mt-auto gap-2">
                  {proposal.status === 'DRAFT' ? (
                    <button
                      onClick={() => sendMutation.mutate(proposal.id)}
                      disabled={isBusy}
                      className="flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-600 border border-primary-100 rounded-md text-xs font-medium hover:bg-primary-100 disabled:opacity-60"
                    >
                      <Icons.Send size={14} /> Send
                    </button>
                  ) : null}
                  <button
                    onClick={() =>
                      navigate(`/admin/enquiries/${encodeURIComponent(enquiryId)}/proposals/${encodeURIComponent(proposal.id)}/edit`)
                    }
                    className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded-md text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Icons.Edit size={14} /> Edit Quotation
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
