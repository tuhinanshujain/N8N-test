import React, { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Icons } from '../../Icons';
import { enquiryApi, type EnquiryDocument } from '../enquiry.api';

interface DocumentsTabProps {
  enquiryId?: string;
}

const formatSize = (bytes?: number) => {
  const value = Number(bytes || 0);
  if (!value) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(value) / Math.log(1024)), sizes.length - 1);
  return `${(value / Math.pow(1024, index)).toFixed(1)} ${sizes[index]}`;
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

export const DocumentsTab: React.FC<DocumentsTabProps> = ({ enquiryId }) => {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [activeDoc, setActiveDoc] = useState<EnquiryDocument | null>(null);
  const [uploadCategory, setUploadCategory] = useState('GENERAL');
  const [localDocuments, setLocalDocuments] = useState<EnquiryDocument[]>([
    {
      id: 'DOC-LOCAL-1',
      category: 'PASSPORT',
      fileName: 'Passport_Farhan.pdf',
      contentType: 'application/pdf',
      sizeBytes: 2400000,
      objectKey: 'local/passport_fallback.pdf',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'DOC-LOCAL-2',
      category: 'VISA',
      fileName: 'Visa_Application.docx',
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: 1100000,
      objectKey: 'local/visa_fallback.docx',
      createdAt: new Date().toISOString(),
    },
  ]);
  const queryClient = useQueryClient();

  const documentsQuery = useQuery({
    queryKey: ['enquiries', enquiryId, 'documents'],
    enabled: Boolean(enquiryId),
    queryFn: async () => {
      if (!enquiryId) {
        return { items: [] as EnquiryDocument[] };
      }
      return enquiryApi.getEnquiryDocuments(enquiryId);
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!enquiryId) {
        throw new Error('Missing enquiry id');
      }

      const presign = await enquiryApi.presignEnquiryDocumentUpload(enquiryId, {
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        category: uploadCategory,
      });

      await enquiryApi.uploadFileToPresignedUrl(file, presign);

      return enquiryApi.finalizeEnquiryDocumentUpload(enquiryId, {
        objectKey: presign.objectKey,
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        category: uploadCategory,
      });
    },
    onSuccess: async () => {
      toast.success('Document uploaded');
      await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'documents'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'activity'] });
    },
    onError: () => {
      toast.error('Failed to upload document');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.deleteEnquiryDocument(enquiryId, documentId);
    },
    onSuccess: async () => {
      toast.success('Document deleted');
      await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'documents'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', enquiryId, 'activity'] });
      setActiveDoc(null);
    },
    onError: () => {
      toast.error('Failed to delete document');
    },
  });

  const viewMutation = useMutation({
    mutationFn: async (documentId: string) => {
      if (!enquiryId) throw new Error('Missing enquiry id');
      return enquiryApi.getEnquiryDocumentViewUrl(enquiryId, documentId);
    },
    onSuccess: (data) => {
      if (data?.url) {
        window.open(data.url, '_blank', 'noopener,noreferrer');
      }
    },
    onError: () => {
      toast.error('Failed to open document');
    },
  });

  const handleUploadClick = () => uploadInputRef.current?.click();

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!enquiryId) {
      const localDoc: EnquiryDocument = {
        id: `DOC-LOCAL-${Date.now()}`,
        category: uploadCategory,
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        objectKey: `local/${Date.now()}-${file.name}`,
        createdAt: new Date().toISOString(),
      };
      setLocalDocuments((current) => [localDoc, ...current]);
      toast.success('Document added');
      event.target.value = '';
      return;
    }
    await uploadMutation.mutateAsync(file);
    event.target.value = '';
  };

  const documents = enquiryId ? documentsQuery.data?.items || [] : localDocuments;

  const handleLocalDownload = (doc: EnquiryDocument) => {
    const blob = new Blob([`Placeholder content for ${doc.fileName}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = doc.fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLocalDelete = (documentId: string) => {
    setLocalDocuments((current) => current.filter((item) => item.id !== documentId));
    if (activeDoc?.id === documentId) {
      setActiveDoc(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h3 className="text-lg font-bold text-gray-900">Documents</h3>
        <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2">
          <select
            value={uploadCategory}
            onChange={(event) => setUploadCategory(event.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
          >
            <option value="GENERAL">General</option>
            <option value="ID_PROOF">ID Proof</option>
            <option value="PASSPORT">Passport</option>
            <option value="VISA">Visa</option>
            <option value="PAYMENT">Payment</option>
            <option value="OTHER">Other</option>
          </select>
          <input
            ref={uploadInputRef}
            type="file"
            className="hidden"
            onChange={handleUpload}
            disabled={uploadMutation.isPending}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
          />
          <button
            onClick={handleUploadClick}
            disabled={uploadMutation.isPending}
            className="flex items-center justify-center gap-2 w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-60"
          >
            <Icons.Plus size={16} />
            <span className="whitespace-nowrap">{uploadMutation.isPending ? 'Uploading...' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="hidden sm:table-header-group">
              <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-4 sm:px-6 py-3 w-10">#</th>
                <th className="px-4 sm:px-6 py-3">Document</th>
                <th className="px-4 sm:px-6 py-3">Category</th>
                <th className="px-4 sm:px-6 py-3">Date</th>
                <th className="px-4 sm:px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {enquiryId && documentsQuery.isLoading ? (
                <tr>
                  <td className="px-4 sm:px-6 py-6 text-sm text-gray-500" colSpan={5}>
                    Loading documents...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td className="px-4 sm:px-6 py-6 text-sm text-gray-500" colSpan={5}>
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                documents.map((doc, index) => {
                  const ext = (doc.fileName.split('.').pop() || '').toUpperCase() || 'FILE';
                  return (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="hidden sm:table-cell px-4 sm:px-6 py-3 text-xs text-gray-400">{index + 1}</td>
                      <td className="px-4 sm:px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`p-1.5 sm:p-2 rounded-lg ${ext === 'PDF' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                            <Icons.File size={18} />
                          </div>
                          <div className="min-w-0">
                            <button
                              onClick={() => setActiveDoc(doc)}
                              className="text-sm font-semibold text-gray-900 hover:text-primary-600 transition-colors text-left w-full truncate block"
                            >
                              {doc.fileName}
                            </button>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>{ext}</span>
                              <span className="hidden sm:inline">.</span>
                              <span>{formatSize(doc.sizeBytes)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell px-4 sm:px-6 py-3 text-sm text-gray-700">{doc.category}</td>
                      <td className="hidden sm:table-cell px-4 sm:px-6 py-3 text-sm text-gray-500 whitespace-nowrap">
                        {formatDate(doc.createdAt)}
                      </td>
                      <td className="px-4 sm:px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-1 sm:gap-2">
                          <button
                            onClick={() => (enquiryId ? viewMutation.mutate(doc.id) : handleLocalDownload(doc))}
                            className="p-1.5 text-gray-400 hover:text-primary-500 rounded-md transition-colors"
                            aria-label="View"
                            disabled={Boolean(enquiryId && viewMutation.isPending)}
                          >
                            <Icons.Download size={16} />
                          </button>
                          <button
                            onClick={() => (enquiryId ? deleteMutation.mutate(doc.id) : handleLocalDelete(doc.id))}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-md transition-colors"
                            aria-label="Delete"
                            disabled={Boolean(enquiryId && deleteMutation.isPending)}
                          >
                            <Icons.Delete size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeDoc ? (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setActiveDoc(null)} />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
            <div className="w-full max-w-2xl rounded-xl sm:rounded-2xl bg-white shadow-xl sm:shadow-2xl border border-gray-100 overflow-hidden max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-500 uppercase">Document</p>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 truncate">{activeDoc.fileName}</h3>
                  <p className="text-xs text-gray-500 truncate">
                    {activeDoc.category} . {formatSize(activeDoc.sizeBytes)}
                  </p>
                </div>
                <button
                  onClick={() => setActiveDoc(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 -mr-1"
                  aria-label="Close preview"
                >
                  <Icons.Close size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                <div className="rounded-lg sm:rounded-xl border border-gray-100 bg-gray-50 p-4 sm:p-6 text-sm text-gray-600">
                  Uploaded on {formatDate(activeDoc.createdAt)}. Use download to open the actual file.
                </div>
              </div>
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-100 flex flex-col sm:flex-row justify-end gap-2">
                <button
                  onClick={() => setActiveDoc(null)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 w-full sm:w-auto"
                >
                  Close
                </button>
                <button
                  onClick={() => (enquiryId ? viewMutation.mutate(activeDoc.id) : handleLocalDownload(activeDoc))}
                  className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 w-full sm:w-auto"
                >
                  Download Document
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
