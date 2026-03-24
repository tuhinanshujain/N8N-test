import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Icons } from '../../Icons';

import type { Enquiry, EnquiryActivityItem, FollowUpFormData } from '../types';
import { enquiryApi } from '../enquiry.api';

import { Button , Card} from '@travnet/ui';


import { Breadcrumb } from '../../Breadcrumb';

import { ProposalsTab } from '../components/ProposalsTab';
import { DocumentsTab } from '../components/DocumentsTab';
import { CommunicationTab } from '../components/CommunicationTab';
import { TasksTab } from '../components/TasksTab';
import { HistoryTab } from '../components/HistoryTab';
import { AddFollowUpModal } from '../components/AddFollowUpModal';
import { WhatsAppDrawer } from '../components/WhatsAppDrawer';
import { EmailComposeModal } from '../components/EmailComposeModal';
import { AddEnquiryDrawer } from '../components/AddEnquiryDrawer';
import { EditEnquiryDrawer } from '../components/EditEnquiryDrawer';
import { SectionEditDrawer } from '../components/SectionEditDrawer';

interface EnquiryDetailProps {
  enquiry: EnquiryDetailModel;
  onBack: () => void;
}

type EnquiryPax = {
  adults: number;
  children: number;
  infants: number;
};

type EnquiryDetailModel = Enquiry & {
  pax?: EnquiryPax;
  adults?: number;
  children?: number;
  infants?: number;

  profileImage?: string;
  clientType?: string;
  preferredLanguage?: string;
  nationality?: string;

  travelType?: string;
  tripType?: string;
  budgetCurrency?: string;
  budgetType?: string;
  preferredDestinations?: string[];
  preferredServices?: string[];
  requirements?: string[];

  hotelStarRating?: string;
  roomType?: string;
  mealPlan?: string;
  specialRequests?: string;
  visaAssistance?: boolean;

  leadSource?: string;
  referralAgent?: string;
  campaignName?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  internalNotes?: string;

  travelDateStart?: string;
  travelDateEnd?: string;
  flexibleDates?: boolean;
  nights?: number;
  days?: number;

  companyName?: string;
  alternatePhone?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressCountry?: string;
  addressPin?: string;

  marketingConsent?: boolean;
};

type TravelFormState = {
  travelType: string;
  tripType: string;
  preferredDestinations: string;
  travelDateStart: string;
  travelDateEnd: string;
  flexibleDates: boolean;
  nights: string;
  days: string;
  adults: string;
  children: string;
  infants: string;
  budget: string;
  budgetCurrency: string;
  budgetType: string;
};

export const EnquiryDetail: React.FC<EnquiryDetailProps> = ({ enquiry: initialEnquiry, onBack }) => {
  const { enquiryId } = useParams<{ enquiryId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [enquiry, setEnquiry] = useState<EnquiryDetailModel | null>(initialEnquiry as EnquiryDetailModel | null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isFollowUpModalOpen, setFollowUpModalOpen] = useState(false);
  const [isWhatsAppDrawerOpen, setWhatsAppDrawerOpen] = useState(false);
  const [isEmailModalOpen, setEmailModalOpen] = useState(false);
  const [isAddEnquiryDrawerOpen, setAddEnquiryDrawerOpen] = useState(false);
  const [isEditEnquiryDrawerOpen, setEditEnquiryDrawerOpen] = useState(false);
  const [isEditPersonalOpen, setEditPersonalOpen] = useState(false);
  const [isEditTravelOpen, setEditTravelOpen] = useState(false);
  const [isEditPreferencesOpen, setEditPreferencesOpen] = useState(false);
  const [isEditMarketingOpen, setEditMarketingOpen] = useState(false);
  const [isEditInternalOpen, setEditInternalOpen] = useState(false);
  const [isAssignUsersOpen, setAssignUsersOpen] = useState(false);
  const [selectedAssignedUserIds, setSelectedAssignedUserIds] = useState<string[]>([]);

  const normalizeEnquiryDetail = (source: EnquiryDetailModel | null): EnquiryDetailModel | null => {
    if (!source) {
      return source;
    }
    const adultCount = (source as any).adultCount;
    const childCount = (source as any).childCount;
    const infantCount = (source as any).infantCount;
    const adults = source.adults ?? (Number.isFinite(adultCount) ? Number(adultCount) : undefined);
    const children = source.children ?? (Number.isFinite(childCount) ? Number(childCount) : undefined);
    const infants = source.infants ?? (Number.isFinite(infantCount) ? Number(infantCount) : undefined);
    const pax = source.pax ?? {
      adults: adults ?? 0,
      children: children ?? 0,
      infants: infants ?? 0,
    };
    return {
      ...source,
      adults,
      children,
      infants,
      pax,
    };
  };

  const mergeTravelFields = (
    current: EnquiryDetailModel | null,
    incoming: EnquiryDetailModel | null
  ): EnquiryDetailModel | null => {
    if (!incoming) {
      return current;
    }
    if (!current) {
      return incoming;
    }
    const next = { ...current, ...incoming };
    const keepIfMissing = <K extends keyof EnquiryDetailModel>(key: K) => {
      const value = incoming[key];
      if (value === undefined || value === null || value === '') {
        (next as any)[key] = current[key];
      }
    };
    keepIfMissing('travelType');
    keepIfMissing('tripType');
    keepIfMissing('travelDateStart');
    keepIfMissing('travelDateEnd');
    keepIfMissing('budget');
    keepIfMissing('budgetCurrency');
    keepIfMissing('destination');
    keepIfMissing('preferredDestinations');
    keepIfMissing('flexibleDates');
    keepIfMissing('nights');
    keepIfMissing('days');
    keepIfMissing('adults');
    keepIfMissing('children');
    keepIfMissing('infants');
    keepIfMissing('pax');
    return next;
  };

  function buildTravelForm(source: EnquiryDetailModel | null): TravelFormState {
    const pax = source?.pax || {
      adults: source?.adults ?? 2,
      children: source?.children ?? 0,
      infants: (source as any)?.infants ?? 0,
    };
    return {
      travelType: source?.travelType || 'Leisure',
      tripType: source?.tripType || 'Family',
      preferredDestinations: source?.preferredDestinations?.length
        ? source.preferredDestinations.join(', ')
        : source?.destination || '',
      travelDateStart: source?.travelDateStart || source?.travelDate || '',
      travelDateEnd: source?.travelDateEnd || '',
      flexibleDates: Boolean(source?.flexibleDates),
      nights: source?.nights !== undefined && source?.nights !== null ? String(source.nights) : '',
      days: source?.days !== undefined && source?.days !== null ? String(source.days) : '',
      adults: pax.adults !== undefined && pax.adults !== null ? String(pax.adults) : '',
      children: pax.children !== undefined && pax.children !== null ? String(pax.children) : '',
      infants: pax.infants !== undefined && pax.infants !== null ? String(pax.infants) : '',
      budget: source?.budget !== undefined && source?.budget !== null ? String(source.budget) : '',
      budgetCurrency: source?.budgetCurrency || 'INR',
      budgetType: source?.budgetType || 'Total',
    };
  }

  const [travelForm, setTravelForm] = useState<TravelFormState>(() => buildTravelForm(normalizeEnquiryDetail(enquiry)));

  const { data: apiEnquiry, isLoading: isQueryLoading } = useQuery({
    queryKey: ['enquiries', 'detail', enquiryId],
    enabled: !!enquiryId,
    refetchOnMount: 'always',
    queryFn: async () => {
      if (!enquiryId) return null;
      try {
        const res = await enquiryApi.getEnquiryById(enquiryId);

        return res as any;
      } catch {
        return null;
      }
    },
    staleTime: 0,
  });

  const { data: usersResponse } = useQuery({
    queryKey: ['enquiries', 'users'],
    queryFn: async () => enquiryApi.getEnquiryUsers(),
    staleTime: 1000 * 60 * 5,
  });

  const { data: activityResponse } = useQuery({
    queryKey: ['enquiries', enquiryId, 'activity'],
    enabled: !!enquiryId,
    queryFn: async () => {
      if (!enquiryId) {
        return { items: [] as EnquiryActivityItem[] };
      }
      return enquiryApi.getEnquiryActivity(enquiryId);
    },
    staleTime: 1000 * 15,
  });

  const refreshEnquiryViews = async (targetEnquiryId: string) => {
    await queryClient.invalidateQueries({ queryKey: ['enquiries', 'detail', targetEnquiryId] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', targetEnquiryId, 'followups'] });
    await queryClient.invalidateQueries({ queryKey: ['enquiries', targetEnquiryId, 'activity'] });
  };

  const createFollowUpMutation = useMutation({
    mutationFn: async (payload: FollowUpFormData) => {
      if (!enquiryId) {
        throw new Error('Missing enquiry id');
      }
      return enquiryApi.createEnquiryFollowUp(enquiryId, payload);
    },
    onSuccess: async () => {
      if (!enquiryId) {
        return;
      }
      toast.success('Follow-up created');
      await refreshEnquiryViews(enquiryId);
    },
    onError: () => {
      toast.error('Failed to create follow-up');
    },
  });

  const updateAssigneesMutation = useMutation({
    mutationFn: async (assignedUserIds: string[]) => {
      if (!enquiryId) {
        throw new Error('Missing enquiry id');
      }
      return enquiryApi.updateEnquiryAssignees(enquiryId, assignedUserIds);
    },
    onSuccess: async (updated) => {
      if (!enquiryId) {
        return;
      }
      setEnquiry(updated as EnquiryDetailModel);
      toast.success('Assignees updated');
      await refreshEnquiryViews(enquiryId);
      setAssignUsersOpen(false);
    },
    onError: () => {
      toast.error('Failed to update assignees');
    },
  });

  const updateTravelMutation = useMutation({
    mutationFn: async (payload: {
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
    }) => {
      if (!enquiryId) {
        throw new Error('Missing enquiry id');
      }
      return enquiryApi.updateEnquiryTravel(enquiryId, payload);
    },
    onSuccess: async (updated) => {
      if (!updated || !enquiryId) {
        return;
      }
      const normalizedUpdated = normalizeEnquiryDetail(updated as EnquiryDetailModel);
      setEnquiry((current) => {
        if (!current) {
          return normalizedUpdated;
        }
        const merged = mergeTravelFields(current, normalizedUpdated);
        return normalizeEnquiryDetail({
          ...(merged || current),
          budgetType: current.budgetType,
        } as EnquiryDetailModel);
      });
      if (enquiryId) {
        const cached = queryClient.getQueryData<EnquiryDetailModel>(['enquiries', 'detail', enquiryId]) || null;
        const merged = mergeTravelFields(normalizeEnquiryDetail(cached), normalizedUpdated);
        queryClient.setQueryData(['enquiries', 'detail', enquiryId], merged || normalizedUpdated);
      }
      await refreshEnquiryViews(enquiryId);
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'list'] });
      toast.success('Travel information updated');
      setEditTravelOpen(false);
    },
    onError: () => {
      toast.error('Failed to update travel information');
    },
  });

  useEffect(() => {
    if (apiEnquiry) {
      const next = normalizeEnquiryDetail(apiEnquiry as EnquiryDetailModel);
      setEnquiry((current) => mergeTravelFields(normalizeEnquiryDetail(current as EnquiryDetailModel), next));
      const initialAssignees =
        next?.assignedUserIds ||
        next?.assignedUsers?.map((entry) => entry.userId) ||
        [];
      setSelectedAssignedUserIds(initialAssignees);
      return;
    }

    if (!enquiry && initialEnquiry && (!enquiryId || initialEnquiry.id === enquiryId)) {
      const next = normalizeEnquiryDetail(initialEnquiry as EnquiryDetailModel);
      setEnquiry(next);
      const initialAssignees =
        next?.assignedUserIds ||
        next?.assignedUsers?.map((entry) => entry.userId) ||
        [];
      setSelectedAssignedUserIds(initialAssignees);
    }
  }, [apiEnquiry, enquiryId, initialEnquiry]);

  useEffect(() => {
    if (!isEditTravelOpen) {
      return;
    }
    setTravelForm(buildTravelForm(enquiry));
  }, [enquiry, isEditTravelOpen]);

  if (!enquiry) {
    if (isQueryLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading enquiry details...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center h-full">
        <Card unstyled className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-10 text-center max-w-md">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Enquiry not found</h2>
          <p className="text-gray-600 mb-4">The enquiry you are looking for does not exist or could not be loaded.</p>
          <Button variant="outline" size="md" onClick={onBack}>
            Back to Enquiries
          </Button>
        </Card>
      </div>
    );
  }

  const safeEnquiry: Partial<EnquiryDetailModel> = enquiry || {};
  const activeEnquiryId = safeEnquiry.id || enquiryId || '';

  const pax: EnquiryPax = enquiry.pax ?? {
    adults: enquiry.adults ?? 2,
    children: enquiry.children ?? 0,
    infants: (enquiry as any).infants ?? 0,
  };

  const displayEnquiry: EnquiryDetailModel = {
    ...safeEnquiry,
    id: enquiry.id,
    clientName: enquiry.clientName,
    status: enquiry.status,
    profileImage: enquiry.profileImage || '',
    clientType: enquiry.clientType || 'Individual',
    preferredLanguage: enquiry.preferredLanguage || 'English',
    nationality: enquiry.nationality || 'India',
    travelType: enquiry.travelType,
    tripType: enquiry.tripType,
    budget: enquiry.budget,
    budgetCurrency: enquiry.budgetCurrency || 'INR',
    budgetType: enquiry.budgetType || 'Total',
    preferredDestinations: enquiry.preferredDestinations && enquiry.preferredDestinations.length
      ? enquiry.preferredDestinations
      : enquiry.destination
        ? [enquiry.destination]
        : [],
    preferredServices: enquiry.preferredServices && enquiry.preferredServices.length
      ? enquiry.preferredServices
      : (enquiry.requirements && enquiry.requirements.length ? enquiry.requirements : ['Hotel', 'Flight']),
    hotelStarRating: enquiry.hotelStarRating || '4-Star',
    roomType: enquiry.roomType || 'Double',
    mealPlan: enquiry.mealPlan || 'Breakfast Only',
    specialRequests: enquiry.specialRequests || 'Client prefers 4-star hotels near the beach. Vegetarian meals on flights.',
    visaAssistance: enquiry.visaAssistance ?? false,
    tags: enquiry.tags && enquiry.tags.length ? enquiry.tags : ['High Value', 'Website'],
    leadSource: enquiry.leadSource || enquiry.source,
    referralAgent: enquiry.referralAgent || '',
    campaignName: enquiry.campaignName || '',
    utmSource: enquiry.utmSource || '',
    utmMedium: enquiry.utmMedium || '',
    utmCampaign: enquiry.utmCampaign || '',
    internalNotes: enquiry.internalNotes || enquiry.notes || '',
    pax,
    nights: enquiry.nights,
    days: enquiry.days,
  };

  const assignedToName =
    typeof displayEnquiry.assignedTo === 'string'
      ? displayEnquiry.assignedTo
      : displayEnquiry.assignedTo?.name || 'Unassigned';

  const assignedToInitials = assignedToName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('');

  const formatDisplayDate = (value?: string) => {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}-${month}-${year}`;
  };

  const cleanedTravelDate =
    displayEnquiry.travelDate && displayEnquiry.travelDate.includes('•') ? undefined : displayEnquiry.travelDate;
  const travelDateStart = displayEnquiry.travelDateStart || cleanedTravelDate;
  const travelDateEnd = displayEnquiry.travelDateEnd;
  const travelWindow = travelDateStart && travelDateEnd
    ? `${formatDisplayDate(travelDateStart)} to ${formatDisplayDate(travelDateEnd)}`
    : formatDisplayDate(travelDateStart);
  const derivedDuration = (() => {
    if (!travelDateStart || !travelDateEnd) return undefined;
    const start = new Date(travelDateStart);
    const end = new Date(travelDateEnd);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return undefined;
    const diffMs = end.getTime() - start.getTime();
    const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
    if (!Number.isFinite(nights) || nights <= 0) return undefined;
    return { nights, days: nights + 1 };
  })();
  const clientTypeOptions = ['Individual', 'Corporate', 'Travel Agent', 'Group'];
  const languageOptions = ['English', 'Hindi', 'Spanish'];
  const travelTypeOptions = ['Leisure', 'Business', 'Honeymoon', 'Family', 'Adventure', 'Group', 'MICE'];
  const tripTypeOptions = ['Leisure', 'Business', 'Honeymoon', 'Family', 'Adventure', 'Group', 'MICE'];
  const hotelStarOptions = ['Any', '3-Star', '4-Star', '5-Star'];
  const mealPlanOptions = ['Breakfast Only', 'Half Board', 'Full Board', 'No Meals'];
  const roomTypeOptions = ['Single', 'Double', 'Twin', 'Suite', 'Family Room'];
  const serviceOptions = ['Flight', 'Hotel', 'Transfer', 'Sightseeing', 'Visa Assistance', 'Insurance', 'Meals'];
  const leadSourceOptions = ['WhatsApp', 'Facebook', 'Website Form', 'Email', 'Phone Call', 'Referral', 'Walk-in', 'Campaign'];
  const statusOptions = ['New', 'Follow-Up', 'Quotation Sent', 'Pending', 'Closed', 'Lost', 'In Progress', 'Draft'];
  const priorityOptions = ['Low', 'Medium', 'High', 'Urgent'];
  const agentOptions = ['Alex Morgan', 'Sarah Jenkins', 'Mike Ross'];
  const formatBudget = (value?: string, currency?: string) => {
    if (!value) return '-';
    const trimmed = value.toString().trim();
    if (trimmed.includes('\u20B9')) return trimmed;
    if (currency && currency !== 'INR') return `${currency} ${trimmed}`;
    const cleaned = trimmed.replace(/^INR\s*/i, '').replace(/\s*INR$/i, '').trim();
    return cleaned ? `\u20B9${cleaned}` : trimmed;
  };
  const enquiryUsers = usersResponse?.data || [];
  const activityItems = (activityResponse?.items || displayEnquiry.activities || []) as EnquiryActivityItem[];
  const recentActivityItems = activityItems.slice(0, 8);
  const nextFollowUpLabel = displayEnquiry.followUpDate || '-';

  const toggleAssignee = (userId: string) => {
    setSelectedAssignedUserIds((current) =>
      current.includes(userId) ? current.filter((value) => value !== userId) : [...current, userId]
    );
  };

  const handleSaveAssignees = async () => {
    await updateAssigneesMutation.mutateAsync(selectedAssignedUserIds);
  };

  const activityIcon = (type: string) => {
    if (type === 'STATUS_CHANGED') return <Icons.Flag size={14} className="text-blue-600" />;
    if (type.startsWith('FOLLOWUP_')) return <Icons.Clock size={14} className="text-yellow-600" />;
    if (type === 'NOTE_ADDED') return <Icons.Edit size={14} className="text-green-600" />;
    if (type === 'ASSIGNEES_UPDATED') return <Icons.Users size={14} className="text-purple-600" />;
    if (type === 'PRIORITY_CHANGED') return <Icons.Flag size={14} className="text-red-600" />;
    if (type.startsWith('PROPOSAL_')) return <Icons.FileText size={14} className="text-indigo-600" />;
    if (type.startsWith('DOCUMENT_')) return <Icons.File size={14} className="text-orange-600" />;
    return <Icons.Clock size={14} className="text-gray-500" />;
  };
  const getActorName = (actorUserId?: string) => {
    if (!actorUserId) {
      return 'System';
    }
    const found = enquiryUsers.find((entry) => entry.id === actorUserId);
    return found?.name || found?.email || actorUserId;
  };
  const formatActivityDate = (value?: string) => {
    if (!value) {
      return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return date.toLocaleString();
  };

  const handleSaveTravel = () => {
    if (!enquiry) {
      return;
    }

    const toOptionalNumber = (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return undefined;
      const num = Number(trimmed);
      return Number.isFinite(num) ? num : undefined;
    };
    const toOptionalCurrencyNumber = (value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return undefined;
      const cleaned = trimmed.replace(/[, ]+/g, '').replace(/[^\d.-]/g, '');
      if (!cleaned) return undefined;
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : undefined;
    };

    const preferredDestinations = travelForm.preferredDestinations
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
    const adults = toOptionalNumber(travelForm.adults) ?? 0;
    const children = toOptionalNumber(travelForm.children) ?? 0;
    const infants = toOptionalNumber(travelForm.infants) ?? 0;
    const nights = toOptionalNumber(travelForm.nights);
    const days = toOptionalNumber(travelForm.days);
    const travelDateStart = travelForm.travelDateStart || undefined;
    const travelDateEnd = travelForm.travelDateEnd || undefined;
    const budgetRaw = travelForm.budget.trim();
    const travelType = travelForm.travelType || undefined;
    const tripType = travelForm.tripType || undefined;

    const destination = preferredDestinations.join(', ');
    const budgetValue = toOptionalCurrencyNumber(budgetRaw);

    const updated: EnquiryDetailModel = {
      ...enquiry,
      travelType,
      tripType,
      preferredDestinations,
      destination: destination || enquiry.destination,
      travelDateStart,
      travelDateEnd,
      flexibleDates: travelForm.flexibleDates,
      nights,
      days,
      pax: {
        adults,
        children,
        infants,
      },
      adults,
      children,
      infants,
      budget: budgetValue !== undefined ? String(budgetValue) : (budgetRaw || enquiry.budget),
      budgetCurrency: travelForm.budgetCurrency || enquiry.budgetCurrency,
      budgetType: travelForm.budgetType || enquiry.budgetType,
      travelDate: travelDateStart || enquiry.travelDate,
    };

    setEnquiry(updated);
    updateTravelMutation.mutate({
      travelType,
      tripType,
      destination: destination || undefined,
      travelDateStart,
      travelDateEnd,
      flexibleDates: travelForm.flexibleDates,
      nights: nights ?? undefined,
      days: days ?? undefined,
      adultCount: adults,
      childCount: children,
      infantCount: infants,
      budget: budgetValue,
      budgetCurrency: travelForm.budgetCurrency || undefined,
    });
  };

  const relatedEnquiries = (() => {
    const fromApi = Array.isArray(displayEnquiry.relatedEnquiries) ? displayEnquiry.relatedEnquiries : [];
    const normalized = fromApi
      .filter((item) => item?.id)
      .map((item) => ({
        id: item.id,
        status: item.status || (item.id === enquiry.id ? enquiry.status : 'New'),
        title: item.title,
      }));

    if (!normalized.find((item) => item.id === enquiry.id)) {
      normalized.unshift({
        id: enquiry.id,
        status: enquiry.status,
        title: displayEnquiry.title,
      });
    }

    return normalized;
  })();
  const currentAssignedUserIds =
    displayEnquiry.assignedUserIds ||
    displayEnquiry.assignedUsers?.map((entry) => entry.userId) ||
    [];

  const handleSwitchEnquiry = (nextEnquiryId: string) => {
    if (!nextEnquiryId || nextEnquiryId === enquiry.id) {
      return;
    }
    navigate(`/admin/enquiries/${encodeURIComponent(nextEnquiryId)}`);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-gradient-to-br from-[#] via-[#] to-[#] overflow-hidden">  
      {/* Modals & Drawers */}
      <AddFollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => setFollowUpModalOpen(false)}
        enquiryId={displayEnquiry.id}
        clientName={displayEnquiry.clientName}
        users={enquiryUsers}
        onSave={async (payload) => {
          await createFollowUpMutation.mutateAsync(payload);
        }}
      />

      {isAssignUsersOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 shadow-xl">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900">Assign Users</h3>
              <button onClick={() => setAssignUsersOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Icons.Close size={18} />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[55vh] overflow-y-auto">
              {enquiryUsers.length === 0 ? (
                <p className="text-sm text-gray-500">No assignable users found.</p>
              ) : (
                enquiryUsers.map((user) => (
                  <label
                    key={user.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2 hover:bg-gray-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user.name || user.email || user.id}</p>
                      <p className="text-xs text-gray-500">{user.email || user.id}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedAssignedUserIds.includes(user.id)}
                      onChange={() => toggleAssignee(user.id)}
                      className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                  </label>
                ))
              )}
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setAssignUsersOpen(false)}
                className="px-3 py-2 text-sm font-semibold border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAssignees}
                disabled={updateAssigneesMutation.isPending}
                className="px-3 py-2 text-sm font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-60"
              >
                {updateAssigneesMutation.isPending ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <WhatsAppDrawer
        isOpen={isWhatsAppDrawerOpen}
        onClose={() => setWhatsAppDrawerOpen(false)}
        clientName={displayEnquiry.clientName}
        phone={displayEnquiry.phone}
      />

      <EmailComposeModal
        isOpen={isEmailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        clientName={displayEnquiry.clientName}
        clientEmail={displayEnquiry.email}
        enquiryId={displayEnquiry.id}
      />

      <AddEnquiryDrawer
        isOpen={isAddEnquiryDrawerOpen}
        onClose={() => setAddEnquiryDrawerOpen(false)}
        initialClientData={{
          name: displayEnquiry.clientName,
          email: displayEnquiry.email,
          phone: displayEnquiry.phone,
          company: displayEnquiry.companyName,
          alternatePhone: displayEnquiry.alternatePhone,
          clientType: displayEnquiry.clientType,
          preferredLanguage: displayEnquiry.preferredLanguage,
          nationality: displayEnquiry.nationality,
          addressStreet: displayEnquiry.addressStreet,
          addressCity: displayEnquiry.addressCity,
          addressState: displayEnquiry.addressState,
          addressCountry: displayEnquiry.addressCountry,
          addressPin: displayEnquiry.addressPin
        }}
        initialEnquiryData={undefined}
      />

      <EditEnquiryDrawer
        isOpen={isEditEnquiryDrawerOpen}
        onClose={() => setEditEnquiryDrawerOpen(false)}
        enquiry={displayEnquiry}
      />

      <SectionEditDrawer
        isOpen={isEditPersonalOpen}
        onClose={() => setEditPersonalOpen(false)}
        title="Edit Personal Information"
        subtitle={displayEnquiry.id}
      >
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Customer Profile</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Full Name</label>
              <input defaultValue={displayEnquiry.clientName} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
              <input defaultValue={displayEnquiry.email} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone</label>
              <input defaultValue={displayEnquiry.phone} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Alternate Phone</label>
              <input defaultValue={displayEnquiry.alternatePhone || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Company Name</label>
              <input defaultValue={displayEnquiry.companyName || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Client Type</label>
              <select defaultValue={displayEnquiry.clientType} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {clientTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Preferred Language</label>
              <select defaultValue={displayEnquiry.preferredLanguage} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {languageOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nationality</label>
              <input defaultValue={displayEnquiry.nationality || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Street</label>
              <input defaultValue={displayEnquiry.addressStreet || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">City</label>
              <input defaultValue={displayEnquiry.addressCity || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">State</label>
              <input defaultValue={displayEnquiry.addressState || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Country</label>
              <input defaultValue={displayEnquiry.addressCountry || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">PIN</label>
              <input defaultValue={displayEnquiry.addressPin || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Profile Image URL</label>
              <input defaultValue={displayEnquiry.profileImage || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
          </div>
        </div>
      </SectionEditDrawer>

      <SectionEditDrawer
        isOpen={isEditTravelOpen}
        onClose={() => setEditTravelOpen(false)}
        onSave={handleSaveTravel}
        isSaving={updateTravelMutation.isPending}
        title="Edit Travel Information"
        subtitle={displayEnquiry.id}
      >
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Trip Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Travel Type</label>
              <select
                value={travelForm.travelType}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, travelType: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
              >
                {travelTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Trip Type</label>
              <select
                value={travelForm.tripType}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, tripType: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
              >
                {tripTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Preferred Destinations</label>
              <input
                value={travelForm.preferredDestinations}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, preferredDestinations: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
                placeholder="Bali, Dubai"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Start Date</label>
              <input
                type="date"
                value={travelForm.travelDateStart}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, travelDateStart: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">End Date</label>
              <input
                type="date"
                value={travelForm.travelDateEnd}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, travelDateEnd: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <label className="col-span-2 flex items-center gap-2 text-xs text-gray-600">
              <input
                type="checkbox"
                checked={travelForm.flexibleDates}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, flexibleDates: event.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-primary-500"
              />
              Flexible Dates (+/- 3 days)
            </label>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Nights</label>
              <input
                type="number"
                value={travelForm.nights}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, nights: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Days</label>
              <input
                type="number"
                value={travelForm.days}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, days: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] text-gray-500 mb-1">Adults</label>
              <input
                type="number"
                value={travelForm.adults}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, adults: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-1">Children</label>
              <input
                type="number"
                value={travelForm.children}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, children: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-500 mb-1">Infants</label>
              <input
                type="number"
                value={travelForm.infants}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, infants: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Budget Amount</label>
              <input
                value={travelForm.budget}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, budget: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Budget Currency</label>
              <select
                value={travelForm.budgetCurrency}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, budgetCurrency: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
              >
                {['INR', 'USD', 'AED', 'EUR'].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Budget Type</label>
              <select
                value={travelForm.budgetType}
                onChange={(event) => setTravelForm((prev) => ({ ...prev, budgetType: event.target.value }))}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white"
              >
                {['Total', 'Per Person'].map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </SectionEditDrawer>

      <SectionEditDrawer
        isOpen={isEditPreferencesOpen}
        onClose={() => setEditPreferencesOpen(false)}
        title="Edit Preferences & Special Requests"
        subtitle={displayEnquiry.id}
      >
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Preferences</h3>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Preferred Services</label>
            <div className="grid grid-cols-2 gap-2">
              {serviceOptions.map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    defaultChecked={(displayEnquiry.preferredServices || []).includes(opt)}
                    className="h-4 w-4 rounded border-gray-300 text-primary-500"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Hotel Star Rating</label>
              <select defaultValue={displayEnquiry.hotelStarRating} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {hotelStarOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Meal Plan</label>
              <select defaultValue={displayEnquiry.mealPlan} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {mealPlanOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Room Type</label>
              <select defaultValue={displayEnquiry.roomType} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {roomTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700 mt-5">
              <input type="checkbox" defaultChecked={displayEnquiry.visaAssistance} className="h-4 w-4 rounded border-gray-300 text-primary-500" />
              Visa Assistance Needed
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Special Requests</label>
            <textarea
              defaultValue={displayEnquiry.specialRequests || ''}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      </SectionEditDrawer>

      <SectionEditDrawer
        isOpen={isEditMarketingOpen}
        onClose={() => setEditMarketingOpen(false)}
        title="Edit Lead Source & Marketing"
        subtitle={displayEnquiry.id}
      >
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Lead Source</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Lead Source</label>
              <select defaultValue={displayEnquiry.leadSource || displayEnquiry.source} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {leadSourceOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Referral Agent</label>
              <input defaultValue={displayEnquiry.referralAgent || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Campaign Name / ID</label>
              <input defaultValue={displayEnquiry.campaignName || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700 mt-5">
              <input type="checkbox" defaultChecked={displayEnquiry.marketingConsent} className="h-4 w-4 rounded border-gray-300 text-primary-500" />
              Marketing Consent
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">UTM Parameters</label>
            <div className="grid grid-cols-3 gap-3">
              <input defaultValue={displayEnquiry.utmSource || ''} placeholder="Source" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
              <input defaultValue={displayEnquiry.utmMedium || ''} placeholder="Medium" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
              <input defaultValue={displayEnquiry.utmCampaign || ''} placeholder="Campaign" className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
          </div>
        </div>
      </SectionEditDrawer>

      <SectionEditDrawer
        isOpen={isEditInternalOpen}
        onClose={() => setEditInternalOpen(false)}
        title="Edit Internal Tracking & Assignment"
        subtitle={displayEnquiry.id}
      >
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-2">Assignment & Notes</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Status</label>
              <select defaultValue={displayEnquiry.status} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {statusOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Priority</label>
              <select defaultValue={displayEnquiry.priority || 'Medium'} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {priorityOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Assigned To</label>
              <select defaultValue={assignedToName} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white">
                {agentOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Follow-up Date</label>
              <input type="datetime-local" defaultValue={displayEnquiry.followUpDate || ''} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Tags (comma separated)</label>
            <input defaultValue={(displayEnquiry.tags || []).join(', ')} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Internal Notes</label>
            <textarea defaultValue={displayEnquiry.internalNotes || ''} rows={3} className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg" />
          </div>
        </div>
      </SectionEditDrawer>

      {/* LEFT COLUMN: Client Snapshot (Fixed) - Hidden on mobile, shown on lg+ */}
      <aside className="hidden lg:flex lg:w-[280px] xl:w-[300px] bg-transparent flex-col h-full p-4">
        <div className="bg-white/95 backdrop-blur border border-gray-200 rounded-2xl shadow-md flex-1 overflow-y-auto w-full">
          <div className="p-6 text-center border-b border-gray-100 bg-gradient-to-b from-orange-50/80 to-white rounded-t-2xl">
            <div className="w-16 h-16 bg-orange-100 text-primary-600 rounded-full mx-auto flex items-center justify-center text-xl font-bold mb-3 shadow-sm overflow-hidden">
              {enquiry.profileImage ? (
                <img src={enquiry.profileImage} alt={enquiry.clientName} className="h-full w-full object-cover" />
              ) : (
                enquiry.clientName.split(' ').map(n => n[0]).join('')
              )}
            </div>
            <h2 className="text-lg font-bold text-gray-900 leading-tight">{enquiry.clientName}</h2>
            {enquiry.companyName && <p className="text-sm text-gray-500 mt-1">{enquiry.companyName}</p>}

            <div className="mt-5 grid grid-cols-3 gap-2">
              <button
                onClick={() => setWhatsAppDrawerOpen(true)}
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-green-200 text-gray-600 hover:text-green-600 hover:bg-green-50 transition-all flex justify-center"
                title="WhatsApp"
              >
                <Icons.WhatsApp size={16} />
              </button>
              <button
                onClick={() => setEmailModalOpen(true)}
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-blue-200 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all flex justify-center"
                title="Email"
              >
                <Icons.Email size={16} />
              </button>
              <button
                onClick={() => setActiveTab('Tasks')}
                className="p-2 rounded-lg bg-white border border-gray-200 hover:border-purple-200 text-gray-600 hover:text-purple-600 hover:bg-purple-50 transition-all flex justify-center"
                title="Tasks"
              >
                <Icons.Task size={16} />
              </button>
            </div>
          </div>

          <div className="p-5 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact Info</h3>
                <button
                  onClick={() => setEditPersonalOpen(true)}
                  className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors"
                >
                  <Icons.Edit size={14} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Icons.Phone size={14} className="text-gray-400" />
                  <span>{enquiry.phone}</span>
                </div>
                {enquiry.alternatePhone && (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Icons.Phone size={14} className="text-gray-400" />
                    <span>{enquiry.alternatePhone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Icons.Email size={14} className="text-gray-400" />
                  <span className="break-all">{enquiry.email}</span>
                </div>
                {(enquiry.addressStreet || enquiry.addressCity || enquiry.addressCountry) && (
                  <div className="flex items-start gap-3 text-sm text-gray-700">
                    <Icons.Home size={14} className="text-gray-400 mt-0.5" />
                    <span className="break-words">
                      {[enquiry.addressStreet, enquiry.addressCity, enquiry.addressState, enquiry.addressCountry, enquiry.addressPin].filter(Boolean).join(', ')}
                    </span>
                  </div>
                )}
                {enquiry.nationality && (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Icons.Flag size={14} className="text-gray-400" />
                    <span>{enquiry.nationality}</span>
                  </div>
                )}
                {enquiry.preferredLanguage && (
                  <div className="flex items-center gap-3 text-sm text-gray-700">
                    <Icons.Globe size={14} className="text-gray-400" />
                    <span>{enquiry.preferredLanguage}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Primary Trip</h3>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-3">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase mb-0.5">Destination</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                    <Icons.Map size={14} className="text-primary-500" />
                    {enquiry.destination}
                  </div>
                </div>
                {enquiry.preferredDestinations?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {enquiry.preferredDestinations.map((d) => (
                      <span key={d} className="px-2 py-1 rounded-full bg-white border border-gray-200 text-xs text-gray-700">{d}</span>
                    ))}
                  </div>
                ) : null}
                <div>
                  <p className="text-[10px] text-gray-500 uppercase mb-0.5">Dates</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                    <Icons.Calendar size={14} className="text-primary-500" />
                    {enquiry.travelDate}
                  </div>
                  {enquiry.flexibleDates && (
                    <p className="text-[11px] text-gray-500 mt-1 flex items-center gap-1"><Icons.CheckCircle size={12} className="text-primary-500" /> Flexible dates</p>
                  )}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase">Pax</p>
                    <p className="text-xs font-semibold">{displayEnquiry.pax.adults}A, {displayEnquiry.pax.children}C</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase">Budget</p>
                    <p className="text-xs font-semibold">{formatBudget(enquiry.budget, enquiry.budgetCurrency)} {enquiry.budgetCurrency ? `(${enquiry.budgetCurrency})` : ''}</p>
                    {enquiry.budgetType && <p className="text-[11px] text-gray-500">{enquiry.budgetType}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Simple Progress */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-gray-600">Enquiry Progress</span>
                <span className="text-primary-600 font-bold">40%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 w-[40%] rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE VIEW: Visible on xs, sm, md (below 1024px) */}
      <aside className="block lg:hidden px-4 mb-6 mt-3">
        <div className="bg-white/95 backdrop-blur border border-gray-200 rounded-2xl shadow-md overflow-hidden transition-all duration-300">
          {/* Top Section with Gradient Header */}
          <div className="p-4 bg-gradient-to-b from-orange-50/80 to-white border-b border-gray-100">
            <div className="flex gap-4">
              {/* Profile */}
              <div className="shrink-0">
                <div className="flex w-14 h-14 bg-orange-100 text-primary-600 rounded-full items-center justify-center font-bold text-lg shadow-sm border border-white overflow-hidden">
                  {enquiry.profileImage ? (
                    <img
                      src={enquiry.profileImage}
                      alt={enquiry.clientName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    enquiry.clientName.split(' ').map(n => n[0]).join('')
                  )}
                </div>
              </div>

              {/* Client Basic Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-gray-900 leading-tight truncate">
                  {enquiry.clientName}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {enquiry.companyName || "Direct Enquiry"}
                </p>

                {/* Action Buttons */}
                <div className="mt-3 flex items-center gap-2">
                  {[
                    { icon: <Icons.WhatsApp size={16} />, action: () => setWhatsAppDrawerOpen(true), color: "hover:border-green-200 hover:text-green-600 hover:bg-green-50" },
                    { icon: <Icons.Email size={16} />, action: () => setEmailModalOpen(true), color: "hover:border-blue-200 hover:text-blue-600 hover:bg-blue-50" },
                    {
                      icon: <Icons.Users size={16} />,
                      action: () => {
                        setSelectedAssignedUserIds(currentAssignedUserIds);
                        setAssignUsersOpen(true);
                      },
                      color: "hover:border-orange-200 hover:text-primary-700 hover:bg-orange-50"
                    },
                    { icon: <Icons.Task size={16} />, action: () => setActiveTab('Tasks'), color: "hover:border-purple-200 hover:text-purple-600 hover:bg-purple-50" }
                  ].map((btn, idx) => (
                    <button
                      key={idx}
                      onClick={btn.action}
                      className={`w-9 h-9 flex items-center justify-center bg-white border border-gray-200 text-gray-600 rounded-lg transition-all active:scale-90 ${btn.color}`}
                    >
                      {btn.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Details Body - Now triggers 2-columns at 640px (sm) */}
          <div className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {/* Primary Trip Section */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-2 border-b border-gray-200/60 pb-1">Primary Trip</p>
                <div className="flex flex-row sm:flex-col sm:items-start justify-between items-center gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-gray-900">
                    <Icons.Map size={12} className="text-primary-500 shrink-0" />
                    <span className="truncate">{enquiry.destination}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-medium text-gray-900">
                    <Icons.Calendar size={12} className="text-primary-500 shrink-0" />
                    <span className="truncate">{enquiry.travelDate}</span>
                  </div>
                </div>
              </div>

              {/* Contact Section */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-2 border-b border-gray-200/60 pb-1">Contact Details</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-medium text-gray-900">
                    <Icons.Phone size={12} className="text-gray-400 shrink-0" />
                    <span>{enquiry.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-medium text-gray-900">
                    <Icons.Email size={12} className="text-gray-400 shrink-0" />
                    <span className="truncate break-all">{enquiry.email}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="pt-2 border-t border-gray-100">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Enquiry Progress</span>
                <span className="text-xs font-bold text-primary-600">40%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 w-[40%] rounded-full transition-all duration-700"></div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT COLUMN: Workspace - Full width on mobile, shrinks on lg+*/}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#F7F7F7] relative z-0">
        {/* Header Area - Responsive padding */}
        <div className="bg-white/95 backdrop-blur border-b border-gray-200 lg:border lg:rounded-2xl rounded-xl mx-5 lg:mx-4 mt-0 lg:mt-4 px-3 sm:px-6 md:px-4 lg:px-6 xl:px-8 py-2 sm:py-3 md:py-4 lg:py-5 shrink-0 shadow-sm">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 mb-1.5 sm:mb-2 md:mb-3 overflow-x-auto scrollbar-hide -mx-1 px-1">
            <button
              onClick={onBack}
              className="p-1 rounded-md text-gray-500 hover:bg-gray-100 hover:text-primary-600 shrink-0"
              type="button"
              aria-label="Back to enquiries"
            >
              <Icons.Back size={14} className="md:w-4 md:h-4" />
            </button>
            <Breadcrumb />
          </div>

          {/* Title & Actions - Stack on mobile, row on larger screens */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-3 md:mb-4 lg:mb-6 gap-1.5 sm:gap-2 md:gap-3">
            <div className="flex-1 min-w-0 w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 md:gap-3">
                <h1 className="text-sm sm:text-base md:text-xl lg:text-2xl font-bold text-gray-900 break-words sm:truncate leading-tight">
                  <span className="hidden sm:inline">Enquiry {displayEnquiry.enquiryNumber && !displayEnquiry.enquiryNumber.match(/^c[a-z0-9]{24}$/) ? displayEnquiry.enquiryNumber : `ENQ-${String(Math.abs(displayEnquiry.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 9000 + 1001).padStart(4, '0')}`} - </span>
                  <span className="sm:hidden">{displayEnquiry.enquiryNumber && !displayEnquiry.enquiryNumber.match(/^c[a-z0-9]{24}$/) ? displayEnquiry.enquiryNumber : `ENQ-${String(Math.abs(displayEnquiry.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 9000 + 1001).padStart(4, '0')}`} - </span>
                  {displayEnquiry.title || displayEnquiry.destination || 'Enquiry'}
                </h1>
                <span className={`inline-flex px-1.5 sm:px-2 md:px-3 py-0.5 rounded-full text-[9px] sm:text-[10px] md:text-xs font-bold border shrink-0 ${enquiry.status === 'In Progress' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                  'bg-gray-50 text-gray-600 border-gray-200'
                  }`}>
                  {enquiry.status}
                </span>
              </div>
            </div>
            {/* Action Buttons - Responsive with icons only on mobile */}
            <div className="grid grid-cols-2 min-[450px]:grid-cols-3 sm:flex flex-wrap gap-1.5 sm:gap-1.5 md:gap-2 justify-start sm:justify-end w-full sm:w-auto">
              <button
                onClick={() => setFollowUpModalOpen(true)}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-primary-500 text-white rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold shadow-sm hover:bg-primary-600 transition-colors whitespace-nowrap"
                title="Add Task / Follow-up"
              >
                <Icons.Task size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">Add Task</span>
              </button>

              <button
                onClick={() => setActiveTab('Documents')}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-white border border-gray-200 text-gray-700 rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors whitespace-nowrap"
                title="Add Document"
              >
                <Icons.FileText size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">Document</span>
              </button>

              <button
                onClick={() => setWhatsAppDrawerOpen(true)}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-white border border-gray-200 text-gray-700 rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors whitespace-nowrap"
                title="Send WhatsApp"
              >
                <Icons.WhatsApp size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">WhatsApp</span>
              </button>

              <button
                onClick={() => setEmailModalOpen(true)}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-white border border-gray-200 text-gray-700 rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors whitespace-nowrap"
                title="Send Email"
              >
                <Icons.Email size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">Email</span>
              </button>

              <button
                onClick={() => {
                  setSelectedAssignedUserIds(currentAssignedUserIds);
                  setAssignUsersOpen(true);
                }}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-white border border-gray-200 text-gray-700 rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold hover:border-orange-200 hover:text-primary-700 transition-colors whitespace-nowrap"
                title="Assign Users"
              >
                <Icons.Users size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">Assign</span>
              </button>

              <button
                onClick={() => setActiveTab('History')}
                className="inline-flex items-center justify-center gap-3 sm:gap-1 md:gap-2 px-2 sm:px-2 md:px-3 py-2 sm:py-1.5 md:py-2 bg-white border border-red-200 text-red-600 rounded-md sm:rounded-lg text-[10px] min-[400px]:text-[11px] sm:text-[10px] md:text-xs lg:text-sm font-semibold hover:bg-red-50 transition-colors whitespace-nowrap"
                title="Close Enquiry"
              >
                <Icons.Close size={12} className="shrink-0 sm:w-[12px] sm:h-[12px] md:w-[14px] md:h-[14px]" />
                <span className="inline">Close</span>
              </button>
            </div>
          </div>

          {/* Enquiry Switcher Bar - Horizontal scroll on mobile */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-4 mb-2 sm:mb-3 md:mb-4 lg:mb-6 border-b border-gray-100 pb-1.5 sm:pb-2 overflow-x-auto whitespace-nowrap scrollbar-hide -mx-1 sm:-mx-2 px-1 sm:px-2">
            <span className="text-[9px] sm:text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mr-0.5 sm:mr-1 md:mr-2 shrink-0">Switch:</span>
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 lg:gap-3">
              {relatedEnquiries.map(e => (
                <button
                  key={e.id}
                  onClick={() => handleSwitchEnquiry(e.id)}
                  className={`text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium px-1 sm:px-1.5 md:px-2 lg:px-3 py-0.5 sm:py-1 rounded-md transition-all shrink-0 ${activeEnquiryId === e.id
                    ? 'bg-orange-50 text-primary-700 border border-orange-100 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {e.id}
                </button>
              ))}
              <button
                onClick={() => setAddEnquiryDrawerOpen(true)}
                className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-medium text-primary-600 hover:text-primary-700 px-1 sm:px-1.5 md:px-2 lg:px-3 py-0.5 sm:py-1 transition-colors bg-orange-50/50 rounded hover:bg-orange-100 shrink-0"
                title="New Enquiry"
              >
                <Icons.Plus size={8} className="sm:w-[10px] sm:h-[10px] md:w-[12px] md:h-[12px] hidden sm:block" /> New
              </button>
            </div>
          </div>

          {/* Main Tabs - Vertical stack on mobile, horizontal on larger screens */}
          <div className="flex flex-row items-center gap-2 sm:gap-4 lg:gap-6 overflow-x-auto whitespace-nowrap scrollbar-hide -mx-1 sm:-mx-2 px-1 sm:px-2">
            {['Overview', 'Proposals', 'Documents', 'Comms', 'Tasks', 'History'].map(tab => {
              const fullTabName = tab === 'Comms' ? 'Communication' : tab === 'Proposals' ? 'Proposals & Itineraries' : tab;
              const isActive = activeTab === fullTabName;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(fullTabName)}
                  className={`py-2 md:py-3 px-3 md:px-4 text-[11px] sm:text-xs lg:text-sm font-medium transition-all relative flex items-center shrink-0 ${isActive
                    ? 'text-primary-600 bg-primary-50 sm:bg-transparent rounded-md sm:rounded-none'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-md sm:rounded-none'
                    }`}
                >
                  {tab}
                  {isActive && (
                    <span className="hidden sm:block absolute bottom-0 left-0 w-full h-0.5 bg-primary-500 rounded-t-full"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Area - Responsive padding */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 h-full">
              {/* Left Column (2/3) - Data Cards - Full width on mobile, 2/3 on lg+ */}
              <div className="lg:col-span-2 space-y-6">
                {/* Travel Information */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Travel Information</h3>
                    <button
                      onClick={() => setEditTravelOpen(true)}
                      className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors"
                    >
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Travel Type</label>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        <Icons.Plane size={16} className="text-gray-400" /> {displayEnquiry.travelType || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Trip Type</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.tripType || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Budget</label>
                      <div className="font-medium text-gray-900 text-lg">{formatBudget(displayEnquiry.budget, displayEnquiry.budgetCurrency)}</div>
                      <p className="text-[11px] text-gray-500 mt-1">
                        {displayEnquiry.budgetCurrency || 'INR'} {displayEnquiry.budgetType ? `- ${displayEnquiry.budgetType}` : ''}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Passengers</label>
                      <div className="font-medium text-gray-900">
                        {displayEnquiry.pax.adults} Adults, {displayEnquiry.pax.children} Children{displayEnquiry.pax.infants ? `, ${displayEnquiry.pax.infants} Infants` : ''}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Preferred Destinations</label>
                      <div className="flex gap-2 flex-wrap">
                        {(displayEnquiry.preferredDestinations && displayEnquiry.preferredDestinations.length
                          ? displayEnquiry.preferredDestinations
                          : [displayEnquiry.destination || 'TBD']).map((d) => (
                            <span key={d} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100">{d}</span>
                          ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Travel Dates</label>
                      <div className="font-medium text-gray-900">
                        {travelWindow}
                        {displayEnquiry.flexibleDates && <span className="ml-2 text-xs text-gray-500">(Flexible)</span>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Duration</label>
                      <div className="font-medium text-gray-900">
                        {displayEnquiry.nights
                          ? `${displayEnquiry.nights} Nights`
                          : derivedDuration
                            ? `${derivedDuration.nights} Nights`
                            : '-'}
                        {displayEnquiry.days
                          ? ` / ${displayEnquiry.days} Days`
                          : derivedDuration?.days
                            ? ` / ${derivedDuration.days} Days`
                            : ''}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preferences & Special Requests */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Preferences & Special Requests</h3>
                    <button
                      onClick={() => setEditPreferencesOpen(true)}
                      className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors"
                    >
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Preferred Services</label>
                      <div className="flex flex-wrap gap-2">
                        {(displayEnquiry.preferredServices && displayEnquiry.preferredServices.length ? displayEnquiry.preferredServices : displayEnquiry.requirements).map(req => (
                          <span key={req} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium border border-gray-200 flex items-center gap-1">
                            {req === 'Flight' && <Icons.Plane size={12} />}
                            {req === 'Hotel' && <Icons.Hotel size={12} />}
                            {req}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Hotel Star Rating</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.hotelStarRating || 'Any'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Meal Plan</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.mealPlan || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Room Type</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.roomType || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Visa Assistance</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.visaAssistance ? 'Required' : 'Not Required'}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Special Requests</label>
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed">
                        {displayEnquiry.specialRequests || 'No special requests noted.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lead Source & Marketing */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Lead Source & Marketing</h3>
                    <button
                      onClick={() => setEditMarketingOpen(true)}
                      className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors"
                    >
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Lead Source</label>
                      <div className="font-medium text-gray-900 flex items-center gap-2">
                        {(displayEnquiry.leadSource || displayEnquiry.source) === 'WhatsApp'
                          ? <Icons.WhatsApp size={16} className="text-green-500" />
                          : <Icons.Globe size={16} className="text-blue-500" />}
                        {displayEnquiry.leadSource || displayEnquiry.source || '-'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Referral Agent</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.referralAgent || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Campaign Name / ID</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.campaignName || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Marketing Consent</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.marketingConsent ? 'Yes' : 'No'}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">UTM Parameters</label>
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Source</p>
                          <p className="font-medium text-gray-900">{displayEnquiry.utmSource || '-'}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Medium</p>
                          <p className="font-medium text-gray-900">{displayEnquiry.utmMedium || '-'}</p>
                        </div>
                        <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                          <p className="text-[10px] uppercase text-gray-500">Campaign</p>
                          <p className="font-medium text-gray-900">{displayEnquiry.utmCampaign || '-'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Internal Tracking & Assignment */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-base font-bold text-gray-900">Internal Tracking & Assignment</h3>
                    <button
                      onClick={() => setEditInternalOpen(true)}
                      className="text-primary-600 hover:bg-orange-50 p-1.5 rounded-md transition-colors"
                    >
                      <Icons.Edit size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Status</label>
                      <div className="font-medium text-gray-900 bg-gray-50 px-3 py-1.5 rounded-lg inline-block border border-gray-100">{displayEnquiry.status}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Priority</label>
                      <div className="font-medium text-orange-600 flex items-center gap-1">
                        <Icons.Flag size={14} fill="currentColor" /> {displayEnquiry.priority || 'Medium'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Assigned To</label>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold">
                          {assignedToInitials}
                        </div>
                        <span className="font-medium text-gray-900">{assignedToName}</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Created</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.createdDate}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Follow-up Date</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.followUpDate || '-'}</div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Client Type</label>
                      <div className="font-medium text-gray-900">{displayEnquiry.clientType || 'Individual'}</div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Internal Notes</label>
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed">
                        {displayEnquiry.internalNotes || 'No internal notes added yet.'}
                      </p>
                    </div>
                    {displayEnquiry.tags?.length ? (
                      <div className="col-span-2">
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Tags</label>
                        <div className="flex flex-wrap gap-2">
                          {displayEnquiry.tags.map((t) => (
                            <span key={t} className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-100 text-xs font-semibold">{t}</span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Right Column (1/3) - Timeline - Full width on mobile, 1/3 on lg+ */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-base font-bold text-gray-900">Activity & Timeline</h3>
                    <button
                      onClick={() => setFollowUpModalOpen(true)}
                      className="text-xs font-bold text-primary-600 hover:text-white hover:bg-primary-600 border border-primary-200 bg-orange-50 px-3 py-1.5 rounded-lg transition-all"
                    >
                      + Add Follow-up
                    </button>
                  </div>

                  {/* Next Action Card */}
                  <div className="mb-8 p-4 bg-orange-50 rounded-xl border border-orange-100 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white rounded-full text-orange-500 shadow-sm shrink-0">
                        <Icons.Clock size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-orange-800 uppercase mb-1">Next Action</p>
                        <p className="text-sm font-bold text-gray-900">{nextFollowUpLabel}</p>
                        <p className="text-sm text-gray-600 mt-1">Upcoming pending follow-up schedule.</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2">
                    <div className="space-y-6 sm:space-y-8 relative before:absolute before:left-[15px] sm:before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                      {recentActivityItems.length === 0 ? (
                        <div className="text-sm text-gray-500 pl-10">No activity yet.</div>
                      ) : (
                        recentActivityItems.map((item) => (
                          <div key={item.id} className="relative pl-10 sm:pl-10">
                            <div className="absolute left-0 top-0 w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-white border-2 border-gray-100 rounded-full z-10 shadow-sm">
                              {activityIcon(item.type)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{item.message || item.type}</p>
                              <p className="text-xs text-gray-400 mb-2">
                                {formatActivityDate(item.createdAt)} - by {getActorName(item.actorUserId)}
                              </p>
                              {item.meta?.note ? (
                                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">
                                  {String(item.meta.note)}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Proposals & Itineraries' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <ProposalsTab
                enquiryId={enquiry.id}
                clientName={(enquiry as any).client?.name}
                primaryEmail={(enquiry as any).client?.email}
              />
            </div>
          )}
          {activeTab === 'Documents' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <DocumentsTab enquiryId={displayEnquiry.id} />
            </div>
          )}
          {activeTab === 'Communication' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <CommunicationTab />
            </div>
          )}
          {activeTab === 'Tasks' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <TasksTab
                enquiryId={displayEnquiry.id}
                clientName={displayEnquiry.clientName}
                users={enquiryUsers}
              />
            </div>
          )}
          {activeTab === 'History' && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-6">
              <HistoryTab enquiryId={displayEnquiry.id} users={enquiryUsers} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
