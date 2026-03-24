// Enquiry types
// Common Types

import type { Proposal } from '../../types';

export interface NewEnquiryFormProps {
  onCancel?: () => void;
  onSubmit?: (payload: any) => Promise<void> | void;
}

export type Tone = 'danger' | 'primary' | 'muted';

export type FollowUpChannel = 'Call' | 'WhatsApp' | 'Email' | 'Meeting' | 'Other';
export type EnquiryFollowUpStatus = 'PENDING' | 'DONE' | 'CANCELLED';

export interface EnquiryFollowUp {
  id: string;
  tenantId: string;
  enquiryId: string;
  scheduledAt: string;
  channel: FollowUpChannel | string;
  title?: string;
  notes?: string;
  assignedUserId?: string;
  status: EnquiryFollowUpStatus | string;
  doneAt?: string;
  createdByUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryActivityItem {
  id: string;
  type: string;
  message?: string;
  createdAt: string;
  actorUserId?: string;
  meta?: Record<string, unknown>;
}

export interface FollowUpFormData {
  scheduledAt: string;
  channel: FollowUpChannel;
  title?: string;
  assignedUserId?: string;
  notes?: string;
}

export interface AddFollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  enquiryId?: string;
  clientName?: string;
  users?: Array<{ id: string; name?: string; email?: string }>;
  onSave?: (payload: FollowUpFormData) => Promise<void> | void;
}

export type EnquiryStatus = 
  | 'New' 
  | 'Contacted' 
  | 'Follow-Up' 
  | 'Quoted' 
  | 'Quotation Sent' 
  | 'Negotiating' 
  | 'In Progress' 
  | 'Converted' 
  | 'Lost' 
  | 'Draft' 
  | 'Pending' 
  | 'Closed';

// Component Props
export interface Action {
  label: string;
  onSelect: () => void;
  tone?: Tone;
}

export interface ActionMenuProps {
  actions: Action[];
  align?: 'left' | 'right';
}


export interface UserReference {
  id?: string;
  name: string;
  avatar?: string;
}

export interface Enquiry {
  id: string;
  enquiryNumber?: string;
  title?: string;
  clientName: string;
  email?: string;
  phone?: string;
  status: EnquiryStatus;
  destination?: string;
  travelDate?: string;
  budget?: string;
  notes?: string;
  source?: string;
  createdDate?: string;
  updatedAt?: string;
  assignedTo?: string | UserReference;
  priority?: 'Low' | 'Medium' | 'High' | string;
  adults?: number;
  children?: number;
  travelDuration?: string;
  travelInterests?: string[];
  preferredHotels?: string[];
  specialRequirements?: string;
  /** High-level requirements like Hotel, Flight etc, used in list Requirement column */
  requirements?: string[];
  followUpDate?: string;
  lastContacted?: string;
  nextAction?: string;
  tags?: string[];
  assignedCount?: number;
  assignedUserIds?: string[];
  assignedUsers?: Array<{ userId: string; name?: string; email?: string }>;
  relatedEnquiries?: Array<{ id: string; title?: string; status?: string; createdAt?: string }>;
  activities?: EnquiryActivityItem[];
  lastActivityAt?: string;
  documents?: EnquiryDocument[];
  history?: EnquiryHistory[];
  proposals?: EnquiryProposal[];
  tasks?: EnquiryTask[];
  communications?: EnquiryCommunication[];
}

export interface EnquiryDocument {
  id: string;
  name: string;
  url: string;
  type: 'passport' | 'visa' | 'ticket' | 'itinerary' | 'other';
  uploadedAt: string;
  uploadedBy: string;
  size: number;
}

export interface EnquiryHistory {
  id: string;
  action: string;
  description: string;
  timestamp: string;
  user: string;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface EnquiryProposal {
  id: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Expired';
  createdAt: string;
  updatedAt: string;
  validUntil: string;
  items: ProposalItem[];
  notes?: string;
  terms?: string;
  sentAt?: string;
  sentBy?: string;
  acceptedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface ProposalItem {
  id: string;
  type: 'hotel' | 'flight' | 'activity' | 'transfer' | 'other';
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  date?: string;
  time?: string;
  notes?: string;
}

export interface EnquiryTask {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Deferred';
  priority: 'Low' | 'Medium' | 'High';
  assignedTo: string;
  createdAt: string;
  completedAt?: string;
  completedBy?: string;
  relatedTo?: {
    type: 'proposal' | 'document' | 'communication' | 'other';
    id: string;
    name: string;
  };
}

export interface EnquiryCommunication {
  id: string;
  type: 'email' | 'call' | 'meeting' | 'whatsapp' | 'other';
  direction: 'incoming' | 'outgoing';
  subject: string;
  content: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  sentAt: string;
  readAt?: string;
  attachments?: {
    name: string;
    url: string;
    type: string;
    size: number;
  }[];
  relatedTo?: {
    type: 'proposal' | 'task' | 'document' | 'other';
    id: string;
    name: string;
  };
}

// API Request/Response types
export interface CreateEnquiryRequest {
  clientName: string;
  email?: string;
  phone?: string;
  status?: string;
  destination?: string;
  travelDate?: string;
  budget?: string;
  notes?: string;
  source?: string;
  adults?: number;
  children?: number;
  travelDuration?: string;
  travelInterests?: string[];
  specialRequirements?: string;
}

export interface UpdateEnquiryRequest extends Partial<CreateEnquiryRequest> {
  id: string;
}

export interface EnquiryResponse {
  success: boolean;
  data: Enquiry | Enquiry[];
  message?: string;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface EnquiryFilterParams {
  status?: string;
  source?: string;
  assignedTo?: string;
  fromDate?: string;
  toDate?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface EnquiryStats {
  total: number;
  new: number;
  contacted: number;
  quoted: number;
  inProgress: number;
  converted: number;
  lost: number;
}

export interface EnquiryStatusUpdateRequest {
  id: string;
  status: string;
  notes?: string;
}

export interface EnquiryAssignmentRequest {
  enquiryId: string;
  assignedTo: string;
  notes?: string;
}

export interface EnquiryFollowUpRequest {
  enquiryId: string;
  followUpDate: string;
  notes: string;
  notifyUser: boolean;
}

export interface ClientData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  alternatePhone?: string;
  clientType?: string;
  preferredLanguage?: string;
  nationality?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressCountry?: string;
  addressPin?: string;
}

export interface AddEnquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialClientData?: ClientData;
  onCreated?: () => void;
}

export interface Agent {
  id: string;
  name: string;
}

export interface EnquiryListProps {
  onEnquiryClick: (enquiry: Enquiry) => void;
  onCreateClick: () => void;
}

export type EnquiryViewMode = 'list' | 'card' | 'kanban';

export type ActionModalType = 'none' | 'followup' | 'whatsapp' | 'email' | 'status';

export interface EnquiryListState {
  viewMode: EnquiryViewMode;
  selectedIds: string[];
  isFilterOpen: boolean;
  enquiries: Enquiry[];
  isLoading: boolean;
  users: { id: string; email: string }[];
  activeEnquiry: Enquiry | null;
  modalType: ActionModalType;
}

export interface EnquiryActionHandlers {
  handleAction: (action: string, enquiry: Enquiry) => void;
  handleStatusChange: (enquiry: Enquiry, newStatus: EnquiryStatus) => void;
  handleFollowUp: (enquiry: Enquiry, followUpDate: string, notes: string) => void;
  handleSendEmail: (enquiry: Enquiry, subject: string, content: string) => void;
  handleSendWhatsApp: (enquiry: Enquiry, message: string) => void;
  handleBulkAction: (action: string) => void;
  handleImport: (file: File) => void;
  handleExport: () => void;
}

export interface EnquiryKanbanViewProps {
  enquiries: Enquiry[];
  onEnquiryClick: (enquiry: Enquiry) => void;
  onAction: (action: string, enquiry: Enquiry) => void;
  onStatusChange?: (enquiryId: string, newStatus: EnquiryStatus) => void;
}

export interface EnquiryListViewProps {
  enquiries: Enquiry[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEnquiryClick: (enquiry: Enquiry) => void;
  onAction: (action: string, enquiry: Enquiry) => void;
}

export interface EditEnquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  enquiry: Enquiry;
}

export interface KanbanColumn {
  id: EnquiryStatus;
  label: string;
  color: string;
}


export interface EnquiryFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface EmailComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientName: string;
  clientEmail: string;
  enquiryId: string;
}

export interface EnquiryDetailProps {
  enquiry: Enquiry;
  onBack: () => void;
}

export interface StatusChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: string;
  onStatusChange?: (newStatus: string, notes?: string) => void;
}

export type StartFrom = 'blank' | 'template' | 'copy';

export interface ProposalEditorProps {
  proposal: Proposal;
  onClose: () => void;
  startFrom?: 'blank' | 'template' | 'copy';
  templateId?: string;
  copyId?: string;
}

export interface EnquiryCardProps {
  enquiry: Enquiry;
  onView?: (enquiry: Enquiry) => void;
  onEdit?: (enquiry: Enquiry) => void;
  onDelete?: (enquiry: Enquiry) => void;
}



export interface NewProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: { proposal: any; startFrom: StartFrom; templateId?: string; copyId?: string }) => void;
}


export interface SectionEditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}
