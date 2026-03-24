import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { enquiryApi } from '../enquiry.api';
import type { EnquiryFormData } from '../../../services/enquiry.service';
import { toast } from 'react-hot-toast';
import { NewEnquiryFormProps } from "../types";
import type { Enquiry } from '../types';
import { EnquiryHeader } from './EnquiryHeader';
import { Header } from '../../Header';
// import { ChevronDownIcon } from '../../../..//@heroicons/react/24/outline';

type BudgetType = 'total' | 'perPerson';
type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
type UserLite = { id: string; email?: string; name?: string };

type FormState = {
  profileImage: string;
  businessMode: 'B2C' | 'B2B';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  alternatePhone: string;
  companyName: string;
  clientType: string;
  preferredLanguage: string;
  nationality: string;
  addressStreet: string;
  addressCity: string;
  addressState: string;
  addressCountry: string;
  addressPin: string;
  enquiryTitle: string;
  travelType: string;
  tripType: string;
  destinations: string[];
  travelStart: string;
  travelEnd: string;
  flexibleDates: boolean;
  nights: number;
  days: number;
  adults: number;
  children: number;
  infants: number;
  budget: string;
  currency: string;
  budgetType: BudgetType;
  preferredServices: string[];
  hotelStar: string;
  mealPlan: string;
  roomType: string;
  specialRequests: string;
  visaAssistance: boolean;
  leadSource: string;
  referralAgent: string;
  campaignName: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  marketingConsent: boolean;
  priority: Priority;
  assignedUserIds: string[];
  followUpDate: string;
  tags: string[];
  internalNotes: string;
};

const travelTypes = ['Leisure', 'Business', 'Honeymoon', 'Family', 'Adventure', 'Group', 'MICE'];
const tripTypes = ['Family', 'Honeymoon', 'Corporate', 'Friends', 'Solo', 'Group', 'Luxury'];
const destinationSuggestions = ['Bali', 'Dubai', 'Paris', 'London', 'Singapore', 'Maldives', 'Phuket', 'Bangkok', 'Rome', 'Barcelona', 'Baku'];

const serviceOptions = [
  { value: 'Flight', label: 'Flight', icon: '✈️' },
  { value: 'Hotel', label: 'Hotel', icon: '🏨' },
  { value: 'Transfer', label: 'Transfer', icon: '🚗' },
  { value: 'Sightseeing', label: 'Sightseeing', icon: '🎫' },
  { value: 'Visa Assistance', label: 'Visa', icon: '🛂' },
  { value: 'Insurance', label: 'Insurance', icon: '🛡️' },
  { value: 'Meals', label: 'Meals', icon: '🍽️' },
];

const tagSuggestions = ['VIP', 'Repeat Client', 'Hot Lead', 'Corporate', 'Family', 'Honeymoon', 'Business', 'Adventure'];
const languages = ['English', 'Hindi', 'Spanish', 'French', 'German', 'Arabic', 'Mandarin'];
const currencies = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'AUD', 'SGD'];
const clientTypes = ['Individual', 'Corporate', 'Travel Agent', 'Group'];
const priorities: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];
const leadSources = ['WhatsApp', 'Facebook', 'Website Form', 'Email', 'Phone Call', 'Referral', 'Walk-in', 'Campaign'];
const hotelStars = ['Any', '3-Star', '4-Star', '5-Star'];
const mealPlans = ['Breakfast Only', 'Half Board', 'Full Board', 'No Meals'];
const roomTypes = ['Single', 'Double', 'Twin', 'Suite', 'Family Room'];
const budgetPresets = [
  { label: '$1k-$3k', value: '3000' },
  { label: '$3k-$5k', value: '5000' },
  { label: '$5k+', value: '5000' },
];

export const NewEnquiryForm: React.FC<NewEnquiryFormProps> = ({ onCancel, onSubmit }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [users, setUsers] = useState<UserLite[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [destInput, setDestInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [openSections, setOpenSections] = useState({
    personal: true,
    travel: true,
    preferences: true,
    marketing: true,
    internal: true,
  });

  const [form, setForm] = useState<FormState>({
    profileImage: '',
    businessMode: 'B2C',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    alternatePhone: '',
    companyName: '',
    clientType: 'Individual',
    preferredLanguage: 'English',
    nationality: '',
    addressStreet: '',
    addressCity: '',
    addressState: '',
    addressCountry: '',
    addressPin: '',
    enquiryTitle: '',
    travelType: 'Leisure',
    tripType: 'Family',
    destinations: [],
    travelStart: '',
    travelEnd: '',
    flexibleDates: false,
    nights: 5,
    days: 6,
    adults: 2,
    children: 0,
    infants: 0,
    budget: '',
    currency: 'USD',
    budgetType: 'total',
    preferredServices: ['Flight', 'Hotel', 'Sightseeing'],
    hotelStar: 'Any',
    mealPlan: 'Breakfast Only',
    roomType: 'Double',
    specialRequests: '',
    visaAssistance: false,
    leadSource: 'WhatsApp',
    referralAgent: '',
    campaignName: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    marketingConsent: false,
    priority: 'Medium',
    assignedUserIds: [],
    followUpDate: '',
    tags: [],
    internalNotes: '',
  });

  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const res = await enquiryApi.getEnquiryUsers();
        const list = (res.data || []) as UserLite[];
        setUsers(list);
      } catch (err) {
        console.error('Failed to load users', err);
      } finally {
        setLoadingUsers(false);
      }
    };
    loadUsers();
  }, []);

  const priorityTone = useMemo(() => {
    switch (form.priority) {
      case 'Urgent':
        return 'bg-red-50 text-red-700 border-red-100';
      case 'High':
        return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'Medium':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  }, [form.priority]);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChange = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleProfileImage = (file?: File | null) => {
    if (!file) {
      setForm((prev) => ({ ...prev, profileImage: '' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setForm((prev) => ({ ...prev, profileImage: result }));
      } else {
        setForm((prev) => ({ ...prev, profileImage: '' }));
      }
    };
    reader.readAsDataURL(file);
  };

  const addDestination = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setForm((prev) => {
      if (prev.destinations.includes(cleaned)) return prev;
      return { ...prev, destinations: [...prev.destinations, cleaned] };
    });
    setDestInput('');
  };

  const removeDestination = (value: string) => {
    setForm((prev) => ({ ...prev, destinations: prev.destinations.filter((d) => d !== value) }));
  };

  const addTag = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setForm((prev) => {
      if (prev.tags.includes(cleaned)) return prev;
      return { ...prev, tags: [...prev.tags, cleaned] };
    });
    setTagInput('');
  };

  const removeTag = (value: string) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((d) => d !== value) }));
  };

  const toggleService = (value: string) => {
    setForm((prev) => {
      const exists = prev.preferredServices.includes(value);
      return {
        ...prev,
        preferredServices: exists
          ? prev.preferredServices.filter((s) => s !== value)
          : [...prev.preferredServices, value],
      };
    });
  };

  const handleDateChange = (field: 'travelStart' | 'travelEnd', value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (next.travelStart && next.travelEnd) {
        const start = new Date(next.travelStart);
        const end = new Date(next.travelEnd);
        const diff = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        if (diff >= 0) {
          next.nights = diff || 1;
          next.days = diff + 1 || 1;
        }
      }
      return next;
    });
  };

  const handleBudgetPreset = (value: string) => {
    setForm((prev) => ({ ...prev, budget: value }));
  };

  const validate = () => {
    if (!form.customerName.trim()) return 'Full Name is required';
    if (!form.customerEmail.trim()) return 'Email is required';
    if (!form.customerPhone.trim()) return 'Phone is required';
    if (!form.leadSource.trim()) return 'Lead Source is required';
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    const primaryDestination = form.destinations[0] || '';
    const payload: EnquiryFormData & Record<string, any> = {
      customerName: form.customerName.trim(),
      customerEmail: form.customerEmail.trim(),
      customerPhone: form.customerPhone.trim(),
      alternatePhone: form.alternatePhone.trim() || undefined,
      companyName: form.companyName.trim() || undefined,
      clientType: form.clientType,
      preferredLanguage: form.preferredLanguage,
      nationality: form.nationality.trim() || undefined,
      customerAddress: [form.addressStreet, form.addressCity, form.addressState, form.addressCountry, form.addressPin]
        .filter(Boolean)
        .join(', ') || undefined,
      title: form.enquiryTitle.trim() || (primaryDestination ? `${primaryDestination} trip` : 'New Enquiry'),
      travelType: form.travelType,
      tripType: form.tripType,
      destination: primaryDestination || undefined,
      preferredDestinations: form.destinations,
      travelDateStart: form.travelStart || undefined,
      travelDateEnd: form.travelEnd || undefined,
      flexibleDates: form.flexibleDates,
      duration: form.nights || undefined,
      durationDays: form.days || undefined,
      adultCount: form.adults,
      childCount: form.children,
      infantCount: form.infants,
      budget: form.budget ? Number(form.budget) : undefined,
      budgetCurrency: form.currency,
      budgetType: form.budgetType === 'total' ? 'Total Group' : 'Per Person',
      preferredServices: form.preferredServices,
      hotelStarRating: form.hotelStar,
      mealPlan: form.mealPlan,
      roomType: form.roomType,
      specialRequests: form.specialRequests || undefined,
      visaAssistance: form.visaAssistance,
      leadSource: form.leadSource,
      source: form.leadSource,
      referralAgent: form.referralAgent || undefined,
      campaignName: form.campaignName || undefined,
      utmSource: form.utmSource || undefined,
      utmMedium: form.utmMedium || undefined,
      utmCampaign: form.utmCampaign || undefined,
      marketingConsent: form.marketingConsent,
      priority: form.priority,
      tags: form.tags,
      assignedUserIds: form.assignedUserIds.length ? form.assignedUserIds : undefined,
      notes: form.internalNotes || undefined,
      followUpDate: form.followUpDate ? new Date(form.followUpDate).toISOString() : undefined,
    };

    setSubmitting(true);
    try {
      let created: any;
      if (onSubmit) {
        await onSubmit(payload);
      } else {
        created = await enquiryApi.createEnquiry(payload);
      }

      let newEnquiryForList: Enquiry | undefined;

      if (created?.id) {
        const createdAt = created?.createdAt || new Date().toISOString();
        const travelDate = payload.travelDateStart
          ? `${String(payload.travelDateStart).slice(0, 10)}${payload.duration ? ` • ${payload.duration}N/${(payload.durationDays || payload.duration + 1)}D` : ''}`
          : 'TBD';

        newEnquiryForList = {
          id: created.id,
          title: payload.title,
          clientName: payload.customerName || 'Unknown Client',
          phone: payload.customerPhone || '',
          email: payload.customerEmail || '',
          status: (created?.status || 'New') as Enquiry['status'],
          followUpDate: payload.followUpDate || 'TBD',
          createdDate: new Date(createdAt).toLocaleString('en-US', { hour12: true }),
          updatedAt: created?.updatedAt || createdAt,
          source: payload.source || payload.leadSource || 'Website',
          destination: payload.destination || 'TBD',
          budget: payload.budget ? String(payload.budget) : '$-',
          travelDate,
          requirements: payload.preferredServices,
          tags: payload.tags,
          notes: payload.notes,
          assignedUserIds: payload.assignedUserIds,
        };

        queryClient.setQueryData<Enquiry[]>(['enquiries', 'list'], (prev = []) => {
          if (prev.some((item) => item.id === newEnquiryForList!.id)) return prev;
          return [newEnquiryForList!, ...prev];
        });

        window.dispatchEvent(
          new CustomEvent("travnet:enquiry-created", { detail: newEnquiryForList })
        );
      }

      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'stats'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'list'] });
      toast.success(`Enquiry "${payload.customerName}" created successfully! 🚀`);
      navigate('/admin/enquiries', { state: { createdEnquiry: created?.id ? { id: created.id, ...newEnquiryForList } : undefined } });
    } catch (err: any) {
      console.error('Failed to create enquiry:', err);
      const message = String(err?.message || err?.response?.data?.error?.message || '').trim();
      if (message.toLowerCase().includes('session expired')) {
        toast.error('Session expired. Please login again.');
        return;
      }
      const fallbackMessage =
        err?.message || err?.response?.data?.message || 'Failed to create enquiry';
      toast.error(`Error: ${fallbackMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/80 ">
      <div className="block sm:hidden">
        <Header />
      </div>

      {/* <EnquiryHeader/> */}
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/90 backdrop-blur hidden sm:block">
        <div className="mx-auto flex   items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full">
            <div className="flex h-10 sm:h-12 w-10 sm:w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-orange-500 via-orange-400 to-amber-300 text-2xl text-white shadow-lg shadow-orange-200/70">
              ✨
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-500">
                New Travel Enquiry
              </div>
              <div className="text-xl sm:text-2xl font-bold text-slate-900">
                Fast, delightful capture experience
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onCancel}
              className="rounded-lg border border-orange-200 px-3 py-1.5 sm:py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-3 sm:px-4 pb-16 pt-4 sm:pt-6">
        <CollapsibleCard
          emoji="👤"
          title="Personal Information"
          description="Identify and contact the traveler"
          open={openSections.personal}
          onToggle={() => toggleSection('personal')}
        >
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-orange-50 ring-2 ring-orange-100">
              {form.profileImage ? (
                <img src={form.profileImage} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span className="text-xl">👤</span>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-orange-200 bg-white px-3 py-2 text-sm font-semibold text-orange-700 shadow-sm transition hover:border-orange-300 hover:bg-orange-50/60">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleProfileImage(e.target.files?.[0] || null)}
              />
              <span>Upload profile photo</span>
              <span className="text-xs text-orange-500">(JPG/PNG)</span>
            </label>
            {form.profileImage && (
              <button
                type="button"
                onClick={() => handleProfileImage(null)}
                className="text-xs font-semibold text-slate-500 hover:text-orange-700"
              >
                Clear
              </button>
            )}
            <div className="flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700 shadow-sm">
              <span>Enquiry Type:</span>
              {(['B2C', 'B2B'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleChange('businessMode', mode)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${form.businessMode === mode
                      ? 'bg-[#FF6A1A] text-white shadow-sm'
                      : 'bg-white text-orange-700 hover:bg-orange-100'
                    }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextInput
              label="Full Name *"
              placeholder="John Smith"
              value={form.customerName}
              onChange={(v) => handleChange('customerName', v)}
            />
            <TextInput
              label="Email *"
              type="email"
              placeholder="you@company.com"
              value={form.customerEmail}
              onChange={(v) => handleChange('customerEmail', v)}
            />
            <TextInput
              label="Phone *"
              placeholder="+91 9876543210"
              value={form.customerPhone}
              onChange={(v) => handleChange('customerPhone', v)}
            />
            <TextInput
              label="Alternate Phone"
              placeholder="+91 90000 00000"
              value={form.alternatePhone}
              onChange={(v) => handleChange('alternatePhone', v)}
            />
            <TextInput
              label="Company Name"
              placeholder="ABC Corp"
              value={form.companyName}
              onChange={(v) => handleChange('companyName', v)}
            />
            <SelectField
              label="Client Type"
              value={form.clientType}
              onChange={(v) => handleChange('clientType', v)}
              options={clientTypes}
            />
            <SelectField
              label="Preferred Language"
              value={form.preferredLanguage}
              onChange={(v) => handleChange('preferredLanguage', v)}
              options={languages}
            />
            <TextInput
              label="Nationality"
              placeholder="Indian"
              value={form.nationality}
              onChange={(v) => handleChange('nationality', v)}
            />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextInput
              label="Street"
              placeholder="123 Park Street"
              value={form.addressStreet}
              onChange={(v) => handleChange('addressStreet', v)}
            />
            <TextInput
              label="City"
              placeholder="Mumbai"
              value={form.addressCity}
              onChange={(v) => handleChange('addressCity', v)}
            />
            <TextInput
              label="State"
              placeholder="Maharashtra"
              value={form.addressState}
              onChange={(v) => handleChange('addressState', v)}
            />
            <TextInput
              label="Country"
              placeholder="India"
              value={form.addressCountry}
              onChange={(v) => handleChange('addressCountry', v)}
            />
            <TextInput
              label="PIN / ZIP"
              placeholder="400001"
              value={form.addressPin}
              onChange={(v) => handleChange('addressPin', v)}
            />
          </div>
        </CollapsibleCard>

        <CollapsibleCard
          emoji="✈️"
          title="Travel Information"
          description="Trip basics to start planning"
          open={openSections.travel}
          onToggle={() => toggleSection('travel')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <SelectField
              label="Travel Type"
              value={form.travelType}
              onChange={(v) => handleChange('travelType', v)}
              options={travelTypes}
            />
            <SelectField
              label="Trip Type"
              value={form.tripType}
              onChange={(v) => handleChange('tripType', v)}
              options={tripTypes}
            />
          </div>
          <div className="mt-4 space-y-4 sm:space-y-6">
            <PillInput
              label="Preferred Destinations"
              placeholder="Type a city and press Enter"
              value={form.destinations}
              inputValue={destInput}
              onInputChange={setDestInput}
              onAdd={addDestination}
              onRemove={removeDestination}
              suggestions={destinationSuggestions}
              badgeMap={{ Bali: '🏝️', Dubai: '🕌', Paris: '🗼', Singapore: '🌆', Maldives: '🏖️' }}
            />
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <TextInput
              label="Enquiry Title"
              placeholder="e.g., Summer Family Vacation to Europe"
              value={form.enquiryTitle}
              onChange={(v) => handleChange('enquiryTitle', v)}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6">
              <DateRangeField
                label="Start Date"
                value={form.travelStart}
                onChange={(v) => handleDateChange('travelStart', v)}
              />
              <DateRangeField
                label="End Date"
                value={form.travelEnd}
                onChange={(v) => handleDateChange('travelEnd', v)}
              />
              <TogglePill
                label="Flexible Dates (+/- 3 days)"
                checked={form.flexibleDates}
                onChange={(v) => handleChange('flexibleDates', v)}
              />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Duration</div>
                <div className="text-xs text-slate-500">Quick adjust</div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <NumberStepper
                  label="Nights"
                  value={form.nights}
                  onChange={(v) => handleChange('nights', v)}
                  min={1}
                />
                <NumberStepper
                  label="Days"
                  value={form.days}
                  onChange={(v) => handleChange('days', v)}
                  min={1}
                />
              </div>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Travelers</div>
                <div className="text-xs text-slate-500">Use steppers</div>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
                <NumberStepper
                  label="Adults (12+)"
                  value={form.adults}
                  onChange={(v) => handleChange('adults', v)}
                  min={1}
                />
                <NumberStepper
                  label="Children (2-11)"
                  value={form.children}
                  onChange={(v) => handleChange('children', v)}
                  min={0}
                />
                <NumberStepper
                  label="Infants (0-2)"
                  value={form.infants}
                  onChange={(v) => handleChange('infants', v)}
                  min={0}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-slate-900">Budget</div>
                <div className="text-xs text-slate-500">Total or per person</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['total', 'perPerson'] as BudgetType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() => handleChange('budgetType', type)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${form.budgetType === type
                        ? 'bg-[#FF6A1A] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-200'
                      }`}
                  >
                    {type === 'total' ? 'Total Budget' : 'Per Person'}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 sm:gap-6">
              <TextInput
                label="Amount"
                type="number"
                placeholder="5000"
                value={form.budget}
                onChange={(v) => handleChange('budget', v)}
              />
              <SelectField
                label="Currency"
                value={form.currency}
                onChange={(v) => handleChange('currency', v)}
                options={currencies}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {budgetPresets.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => handleBudgetPreset(preset.value)}
                  className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-100"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <input
                type="range"
                min={500}
                max={20000}
                step={500}
                value={form.budget ? Number(form.budget) : 0}
                onChange={(e) => handleChange('budget', e.target.value)}
                className="range w-full accent-[#FF6A1A]"
              />
              <div className="mt-1 text-xs text-slate-500">Drag to rough range for faster entry</div>
            </div>
          </div>
        </CollapsibleCard>
        <CollapsibleCard
          emoji="🌟"
          title="Preferences & Special Requests"
          description="Personalize the trip and upsell smartly"
          open={openSections.preferences}
          onToggle={() => toggleSection('preferences')}
        >
          <ServiceGrid
            options={serviceOptions}
            selected={form.preferredServices}
            onToggle={toggleService}
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <SelectField
              label="Hotel Star Rating"
              value={form.hotelStar}
              onChange={(v) => handleChange('hotelStar', v)}
              options={hotelStars}
            />
            <SelectField
              label="Meal Plan Preference"
              value={form.mealPlan}
              onChange={(v) => handleChange('mealPlan', v)}
              options={mealPlans}
            />
            <SelectField
              label="Room Type Preference"
              value={form.roomType}
              onChange={(v) => handleChange('roomType', v)}
              options={roomTypes}
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <TogglePill
              label="Visa Assistance Needed"
              checked={form.visaAssistance}
              onChange={(v) => handleChange('visaAssistance', v)}
              badge="🛂"
            />
          </div>
          <div className="mt-4">
            <label className="text-sm font-semibold text-slate-800">Special Requests</label>
            <textarea
              value={form.specialRequests}
              onChange={(e) => handleChange('specialRequests', e.target.value)}
              placeholder="Vegetarian meals, wheelchair access, late check-in..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-100"
              rows={3}
            />
          </div>
        </CollapsibleCard>

        <CollapsibleCard
          emoji="📣"
          title="Lead Source & Marketing"
          description="Track where the lead came from"
          open={openSections.marketing}
          onToggle={() => toggleSection('marketing')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <SelectField
              label="Lead Source *"
              value={form.leadSource}
              onChange={(v) => handleChange('leadSource', v)}
              options={leadSources}
            />
            <TextInput
              label="Referral Agent"
              placeholder="Agent name or ID"
              value={form.referralAgent}
              onChange={(v) => handleChange('referralAgent', v)}
            />
            <TextInput
              label="Campaign Name / ID"
              placeholder="Summer Launch 24"
              value={form.campaignName}
              onChange={(v) => handleChange('campaignName', v)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              <TextInput
                label="UTM Source"
                value={form.utmSource}
                onChange={(v) => handleChange('utmSource', v)}
              />
              <TextInput
                label="UTM Medium"
                value={form.utmMedium}
                onChange={(v) => handleChange('utmMedium', v)}
              />
              <TextInput
                label="UTM Campaign"
                value={form.utmCampaign}
                onChange={(v) => handleChange('utmCampaign', v)}
              />
            </div>
          </div>
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={form.marketingConsent}
              onChange={(e) => handleChange('marketingConsent', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A] focus:ring-[#FF6A1A]"
            />
            I agree to receive marketing communications
          </label>
        </CollapsibleCard>

        <CollapsibleCard
          emoji="🗂️"
          title="Internal Notes & Assignment"
          description="Route and track the enquiry internally"
          open={openSections.internal}
          onToggle={() => toggleSection('internal')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <div className="text-xs font-semibold text-slate-600">Priority</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {priorities.map((p) => (
                  <button
                    key={p}
                    onClick={() => handleChange('priority', p)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${form.priority === p
                        ? 'bg-[#FF6A1A] text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-200'
                      }`}
                  >
                    {p === 'Low' && '🟢'}{p === 'Medium' && '🟡'}{p === 'High' && '🟠'}{p === 'Urgent' && '🔴'} {p}
                  </button>
                ))}
              </div>
            </div>
            <MultiSelectField
              label={loadingUsers ? 'Assigned To (loading...)' : 'Assigned To'}
              values={form.assignedUserIds}
              onChange={(values) => handleChange('assignedUserIds', values)}
              options={users.map((u) => ({ label: u.email || u.name || 'User', value: u.id }))}
            />
            <DateRangeField
              label="Follow-Up Date"
              value={form.followUpDate}
              onChange={(v) => handleChange('followUpDate', v)}
              type="datetime-local"
            />
            <PillInput
              label="Tags"
              placeholder="Add tag and press Enter"
              value={form.tags}
              inputValue={tagInput}
              onInputChange={setTagInput}
              onAdd={addTag}
              onRemove={removeTag}
              suggestions={tagSuggestions}
              badgeMap={{ VIP: '🌟', 'Repeat Client': '🔁', 'Hot Lead': '🔥' }}
            />
          </div>
          <div className="mt-4">
            <label className="text-sm font-semibold text-slate-800">Internal Notes</label>
            <textarea
              value={form.internalNotes}
              onChange={(e) => handleChange('internalNotes', e.target.value)}
              placeholder="Client prefers evening flights..."
              className={`mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-100 ${priorityTone}`}
              rows={3}
            />
          </div>
        </CollapsibleCard>

        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-200 hover:text-orange-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 via-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:from-orange-600 hover:to-orange-700 disabled:opacity-60"
          >
            {submitting ? 'Creating...' : 'Create Enquiry ✨'}
          </button>
        </div>
      </div>
    </div>
  );
};
interface CollapsibleCardProps {
  emoji: string;
  title: string;
  description?: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsibleCard: React.FC<CollapsibleCardProps> = ({ emoji, title, description, open, onToggle, children }) => (
  <div className="rounded-lg sm:rounded-xl border border-slate-200 bg-white shadow-sm">
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between p-3 sm:p-4 text-left focus:outline-none"
    >
      <div className="flex items-start sm:items-center space-x-2 sm:space-x-3">
        <span className="text-xl sm:text-2xl mt-0.5 sm:mt-0">{emoji}</span>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
        </div>
      </div>
      {/* <ChevronDownIcon 
        className={`h-4 w-4 sm:h-5 sm:w-5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} 
      /> */}
    </button>
    {open && <div className="border-t border-slate-200 p-3 sm:p-4">{children}</div>}
  </div>
);

interface TogglePillProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  badge?: string;
}

const TogglePill: React.FC<TogglePillProps> = ({ label, checked, onChange, badge }) => (
  <label className="flex items-center space-x-2 cursor-pointer w-full sm:w-auto">
    <div className="flex-shrink-0">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => onChange(!checked)}
          className="sr-only"
        />
        <div
          className={`block w-10 h-5 sm:h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-slate-200'
            }`}
        ></div>
        <div
          className={`absolute left-0.5 top-0.5 sm:left-1 sm:top-1 bg-white w-4 h-4 rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'
            }`}
        ></div>
      </div>
    </div>
    <span className="text-sm text-slate-700 flex-1 sm:flex-none">{label}</span>
    {badge && (
      <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        {badge}
      </span>
    )}
  </label>
);

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}

const TextInput: React.FC<TextInputProps> = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div className="space-y-1 w-full">
    <label className="block text-sm font-medium text-slate-700">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="mt-1 block w-full rounded-md border border-slate-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm sm:text-base"
    />
  </div>
);

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<string | { label: string; value: string }>;
}

const SelectField: React.FC<SelectFieldProps> = ({ label, value, onChange, options }) => (
  <div className="space-y-1 w-full">
    <label className="block text-sm font-medium text-slate-700">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 block w-full rounded-md border border-slate-300 py-2 pl-3 pr-8 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm sm:text-base"
    >
      <option value="">Select {label.toLowerCase()}</option>
      {options.map((option) => {
        const optionValue = typeof option === 'string' ? option : option.value;
        const optionLabel = typeof option === 'string' ? option : option.label;
        return (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        );
      })}
    </select>
  </div>
);

interface MultiSelectFieldProps {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  options: Array<{ label: string; value: string }>;
}

const MultiSelectField: React.FC<MultiSelectFieldProps> = ({ label, values, onChange, options }) => {
  const [open, setOpen] = useState(false);

  const toggleValue = (value: string) => {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
      return;
    }
    onChange([...values, value]);
  };

  return (
    <div className="space-y-1 w-full">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <button
          type="button"
          className="mt-1 block w-full rounded-md border border-slate-300 py-2 px-3 text-sm text-left bg-white focus:ring-1 focus:ring-blue-500"
          onClick={() => setOpen((prev) => !prev)}
        >
          {values.length
            ? `${values.length} user${values.length > 1 ? 's' : ''} selected`
            : 'Select assignees'}
        </button>
        {open && (
          <div className="absolute z-20 mt-2 w-full rounded-md border border-slate-200 bg-white shadow-lg max-h-48 overflow-auto">
            {options.length ? (
              options.map((option) => (
                <label key={option.value} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={values.includes(option.value)}
                    onChange={() => toggleValue(option.value)}
                    className="rounded border-slate-300 text-[#FF6A1A] focus:ring-[#FF6A1A]"
                  />
                  <span>{option.label}</span>
                </label>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-slate-500">No users available</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface NumberStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}

const NumberStepper: React.FC<NumberStepperProps> = ({ label, value, onChange, min = 0 }) => (
  <div className="space-y-1 w-full">
    <div className="text-xs font-medium text-slate-700">{label}</div>
    <div className="mt-1 flex rounded-md shadow-sm w-full">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        className="inline-flex items-center justify-center w-10 rounded-l-md border border-r-0 border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        -
      </button>
      <div className="flex-1 border-t border-b border-slate-300 bg-white px-2 py-2 text-center text-sm font-medium flex items-center justify-center">
        {value}
      </div>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="inline-flex items-center justify-center w-10 rounded-r-md border border-l-0 border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        +
      </button>
    </div>
  </div>
);

interface PillInputProps {
  label: string;
  placeholder?: string;
  value: string[];
  inputValue: string;
  onInputChange: (value: string) => void;
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
  suggestions?: string[];
  badgeMap?: Record<string, string>;
}

const PillInput: React.FC<PillInputProps> = ({
  label,
  placeholder,
  value,
  inputValue,
  onInputChange,
  onAdd,
  onRemove,
  suggestions = [],
  badgeMap = {},
}) => {
  const filtered = suggestions.filter(
    (s) => s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s),
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue.trim()) {
      e.preventDefault();
      onAdd(inputValue.trim());
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      // Remove last item on backspace when input is empty
      onRemove(value[value.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex min-h-[42px] flex-wrap items-center gap-2 rounded-lg border border-slate-300 p-2 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 sm:min-h-auto">
        {value.map((item) => (
          <span
            key={item}
            className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800"
          >
            {badgeMap[item] && <span className="mr-1">{badgeMap[item]}</span>}
            <span className="max-w-[120px] truncate sm:max-w-none">{item}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(item);
              }}
              className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:bg-blue-500 focus:text-white focus:outline-none"
            >
              <span className="sr-only">Remove {item}</span>
              <svg className="h-2 w-2" stroke="currentColor" fill="none" viewBox="0 0 8 8">
                <path strokeLinecap="round" strokeWidth="1.5" d="M1 1l6 6m0-6L1 7" />
              </svg>
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 border-0 p-0 text-sm text-slate-900 placeholder-slate-400 focus:ring-0 min-w-[80px]"
        />
      </div>
      {suggestions.length > 0 && inputValue && (
        <div className="mt-1 flex flex-wrap gap-1">
          {suggestions
            .filter((s) => s.toLowerCase().includes(inputValue.toLowerCase()) && !value.includes(s))
            .slice(0, 3) // Limit suggestions on mobile
            .map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onAdd(suggestion)}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {badgeMap[suggestion] && <span className="mr-1">{badgeMap[suggestion]}</span>}
                <span className="max-w-[100px] truncate sm:max-w-none">{suggestion}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

interface ServiceGridProps {
  options: { value: string; label: string; icon?: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}

const ServiceGrid: React.FC<ServiceGridProps> = ({ options, selected, onToggle }) => (
  <div className="space-y-2">
    <div className="text-sm font-medium text-slate-700">Preferred Services</div>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onToggle(option.value)}
            className={`flex items-center justify-center sm:justify-start space-x-1 sm:space-x-2 rounded-lg border p-2 sm:px-3 sm:py-2 text-center sm:text-left text-xs sm:text-sm transition-colors ${isSelected
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
          >
            {option.icon && <span className="text-base sm:text-lg">{option.icon}</span>}
            <span>{option.label}</span>
            {isSelected && (
              <svg className="ml-auto h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

interface DateRangeFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}

const DateRangeField: React.FC<DateRangeFieldProps> = ({ label, value, onChange, type = 'date' }) => (
  <label className="block text-sm font-semibold text-slate-800">
    {label}
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-100"
    />
  </label>
);
