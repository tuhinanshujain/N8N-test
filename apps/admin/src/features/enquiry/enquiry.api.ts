import { adminApi } from '../../api/adminApi';
import type { EnquiryFormData } from '../../services/enquiry.service';
import type { EnquiryActivityItem, EnquiryFollowUp, EnquiryFollowUpStatus } from './types';

export type EnquiryListResponse = {
  data?: any[];
  items?: any[];
  meta?: any;
  total?: number;
};

export type EnquiryUsersResponse = {
  data?: Array<{ id: string; email: string; name?: string }>;
};

export type EnquiryProposalItemInput = {
  sortOrder?: number;
  type: string;
  title: string;
  description?: string;
  quantity?: number;
  unitPrice?: number;
  taxPercent?: number;
  meta?: Record<string, unknown>;
};

export type EnquiryProposal = {
  id: string;
  title: string;
  status: string;
  currency?: string;
  totalAmount?: number;
  notes?: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
  items?: Array<{
    id: string;
    type: string;
    title: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    taxPercent?: number;
    total: number;
  }>;
};

export type EnquiryDocument = {
  id: string;
  category: string;
  fileName: string;
  contentType?: string;
  sizeBytes?: number;
  objectKey: string;
  uploadedByUserId?: string;
  createdAt: string;
};

export const enquiryApi = {
  async getAllEnquiries(params?: Record<string, any>) {
    return await adminApi.restGet<EnquiryListResponse>("/enquiries", params);
  },

  async getEnquiryById(id: string) {
    const data = await adminApi.query<{ enquiry: any }>(
      "Enquiry",
      { id },
      () => adminApi.restGet<any>(`/enquiries/${encodeURIComponent(id)}`)
    );
    return data.enquiry ?? (data as any);
  },

  async getEnquiryStats() {
    const data = await adminApi.query<{ enquiryStats: { total: number; breakdown: Record<string, number> } }>(
      "EnquiryStats",
      undefined,
      () => adminApi.restGet<{ total: number; breakdown: Record<string, number> }>("/enquiries/stats/summary")
    );
    return data.enquiryStats ?? (data as any);
  },

  async createEnquiry(data: EnquiryFormData) {
    try {
      return await adminApi.restPost<any>("/enquiries", data);
    } catch (restError) {
      const response = await adminApi.mutate<{ createEnquiry: any }>(
        "CreateEnquiry",
        { input: data },
        () => Promise.reject(restError)
      );
      return response.createEnquiry ?? (response as any);
    }
  },

  async updateEnquiryStatus(id: string, status: string, note?: string) {
    const response = await adminApi.mutate<{ updateEnquiryStatus: any }>(
      "UpdateEnquiryStatus",
      {
        id,
        status,
        note,
      },
      () => adminApi.restPatch<any>(`/enquiries/${encodeURIComponent(id)}/status`, { status, note })
    );
    return response.updateEnquiryStatus ?? response;
  },

  async getEnquiryUsers() {
    const data = await adminApi.query<{ enquiryUsers: EnquiryUsersResponse }>("EnquiryUsers");
    return data.enquiryUsers ?? (data as any);
  },

  async getEnquiryActivity(id: string) {
    return adminApi.restGet<{ items: EnquiryActivityItem[] }>(`/enquiries/${encodeURIComponent(id)}/activity`);
  },

  async getEnquiryFollowUps(id: string, status?: EnquiryFollowUpStatus) {
    return adminApi.restGet<{ items: EnquiryFollowUp[] }>(`/enquiries/${encodeURIComponent(id)}/followups`, {
      status,
    });
  },

  async createEnquiryFollowUp(
    id: string,
    payload: {
      scheduledAt: string;
      channel?: string;
      title?: string;
      notes?: string;
      assignedUserId?: string;
    }
  ) {
    return adminApi.restPost<EnquiryFollowUp>(`/enquiries/${encodeURIComponent(id)}/followups`, payload);
  },

  async updateEnquiryFollowUp(
    id: string,
    followupId: string,
    payload: {
      scheduledAt?: string;
      channel?: string;
      title?: string;
      notes?: string;
      assignedUserId?: string | null;
    }
  ) {
    return adminApi.restPatch<EnquiryFollowUp>(
      `/enquiries/${encodeURIComponent(id)}/followups/${encodeURIComponent(followupId)}`,
      payload
    );
  },

  async completeEnquiryFollowUp(id: string, followupId: string) {
    return adminApi.restPatch<EnquiryFollowUp>(
      `/enquiries/${encodeURIComponent(id)}/followups/${encodeURIComponent(followupId)}/complete`
    );
  },

  async cancelEnquiryFollowUp(id: string, followupId: string) {
    return adminApi.restPatch<EnquiryFollowUp>(
      `/enquiries/${encodeURIComponent(id)}/followups/${encodeURIComponent(followupId)}/cancel`
    );
  },

  async deleteEnquiryFollowUp(id: string, followupId: string) {
    return adminApi.restDelete<{ success: boolean; item?: EnquiryFollowUp }>(
      `/enquiries/${encodeURIComponent(id)}/followups/${encodeURIComponent(followupId)}`
    );
  },

  async updateEnquiryAssignees(id: string, assignedUserIds: string[]) {
    return adminApi.restPatch<any>(`/enquiries/${encodeURIComponent(id)}/assignees`, { assignedUserIds });
  },

  async addEnquiryNote(id: string, note: string) {
    return adminApi.restPost<EnquiryActivityItem>(`/enquiries/${encodeURIComponent(id)}/notes`, { note });
  },

  async updateEnquiryPriority(id: string, priority: string) {
    return adminApi.restPatch<any>(`/enquiries/${encodeURIComponent(id)}/priority`, { priority });
  },

  async updateEnquiryTravel(
    id: string,
    payload: {
      travelType?: string;
      tripType?: string;
      destination?: string;
      travelDateStart?: string;
      travelDateEnd?: string;
      flexibleDates?: boolean;
      nights?: number;
      days?: number;
      adultCount?: number;
      childCount?: number;
      infantCount?: number;
      budget?: number;
      budgetCurrency?: string;
    }
  ) {
    return adminApi.restPatch<any>(`/enquiries/${encodeURIComponent(id)}/travel`, payload);
  },

  async getEnquiryProposals(id: string) {
    return adminApi.restGet<{ items: EnquiryProposal[] }>(`/enquiries/${encodeURIComponent(id)}/proposals`);
  },

  async getEnquiryProposal(id: string, proposalId: string) {
    return adminApi.restGet<EnquiryProposal>(
      `/enquiries/${encodeURIComponent(id)}/proposals/${encodeURIComponent(proposalId)}`
    );
  },

  async createEnquiryProposal(
    id: string,
    payload: {
      title?: string;
      currency?: string;
      notes?: string;
      items?: EnquiryProposalItemInput[];
    }
  ) {
    return adminApi.restPost<EnquiryProposal>(`/enquiries/${encodeURIComponent(id)}/proposals`, payload);
  },

  async updateEnquiryProposal(
    id: string,
    proposalId: string,
    payload: {
      title?: string;
      currency?: string;
      notes?: string;
      status?: string;
    }
  ) {
    return adminApi.restPatch<EnquiryProposal>(
      `/enquiries/${encodeURIComponent(id)}/proposals/${encodeURIComponent(proposalId)}`,
      payload
    );
  },

  async replaceEnquiryProposalItems(id: string, proposalId: string, items: EnquiryProposalItemInput[]) {
    return adminApi.restPut<EnquiryProposal>(
      `/enquiries/${encodeURIComponent(id)}/proposals/${encodeURIComponent(proposalId)}/items`,
      { items }
    );
  },

  async sendEnquiryProposal(id: string, proposalId: string, expiresInDays?: number) {
    return adminApi.restPost<{
      proposalId: string;
      status: string;
      sentAt?: string;
      shareUrl?: string | null;
      token?: string;
      tokenPreview?: string;
      expiresAt?: string | null;
    }>(`/enquiries/${encodeURIComponent(id)}/proposals/${encodeURIComponent(proposalId)}/send`, {
      expiresInDays,
    });
  },

  async deleteEnquiryProposal(id: string, proposalId: string) {
    return adminApi.restDelete<{ success: boolean; item?: EnquiryProposal }>(
      `/enquiries/${encodeURIComponent(id)}/proposals/${encodeURIComponent(proposalId)}`
    );
  },

  async getEnquiryDocuments(id: string) {
    return adminApi.restGet<{ items: EnquiryDocument[] }>(`/enquiries/${encodeURIComponent(id)}/documents`);
  },

  async presignEnquiryDocumentUpload(
    id: string,
    payload: {
      fileName: string;
      contentType?: string;
      sizeBytes?: number;
      category?: string;
    }
  ) {
    return adminApi.restPost<{
      objectKey: string;
      uploadUrl: string;
      url?: string;
      expiresIn: number;
      headers?: Record<string, string>;
      category?: string;
      sizeBytes?: number;
    }>(`/enquiries/${encodeURIComponent(id)}/documents/presign`, payload);
  },

  async uploadFileToPresignedUrl(
    file: File,
    presign: { uploadUrl?: string; url?: string; headers?: Record<string, string> }
  ) {
    const targetUrl = presign.uploadUrl || presign.url;
    if (!targetUrl) {
      throw new Error('Missing upload URL');
    }

    const response = await fetch(targetUrl, {
      method: 'PUT',
      headers: {
        ...(presign.headers ?? {}),
        'Content-Type': file.type || presign.headers?.['Content-Type'] || 'application/octet-stream',
      },
      body: file,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }
  },

  async finalizeEnquiryDocumentUpload(
    id: string,
    payload: {
      objectKey: string;
      fileName: string;
      contentType?: string;
      sizeBytes: number;
      category?: string;
    }
  ) {
    return adminApi.restPost<EnquiryDocument>(`/enquiries/${encodeURIComponent(id)}/documents`, payload);
  },

  async getEnquiryDocumentViewUrl(id: string, docId: string) {
    return adminApi.restGet<{ url: string; expiresIn?: number }>(
      `/enquiries/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}/view`
    );
  },

  async deleteEnquiryDocument(id: string, docId: string) {
    return adminApi.restDelete<{ success: boolean }>(
      `/enquiries/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}`
    );
  },
};
