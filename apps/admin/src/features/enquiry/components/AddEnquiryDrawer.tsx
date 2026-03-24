import React, { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../../Icons';
import { enquiryApi } from '../enquiry.api';
import { toast } from 'react-hot-toast';
import { AddEnquiryDrawerProps } from '../types';
import type { Enquiry } from '../types';

type UserLite = { id: string; email?: string; name?: string };

const TRAVEL_TYPES = ['Leisure', 'Business', 'Honeymoon', 'Family', 'Adventure', 'Group', 'MICE'];
const TRIP_TYPES = ['Family', 'Honeymoon', 'Corporate', 'Friends', 'Solo', 'Group', 'Luxury'];
const LEAD_SOURCES = ['WhatsApp', 'Facebook', 'Website Form', 'Email', 'Phone Call', 'Referral', 'Walk-in', 'Campaign'];
const HOTEL_STARS = ['Any', '3-Star', '4-Star', '5-Star'];
const MEAL_PLANS = ['Breakfast Only', 'Half Board', 'Full Board', 'No Meals'];
const ROOM_TYPES = ['Single', 'Double', 'Twin', 'Suite', 'Family Room'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'AUD', 'SGD'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const BUDGET_TYPES = [
  { value: 'total', label: 'Total Budget' },
  { value: 'perPerson', label: 'Per Person' },
];

const SERVICE_OPTIONS = ['Flight', 'Hotel', 'Transfer', 'Sightseeing', 'Visa Assistance', 'Insurance', 'Meals'];

const parseList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const AddEnquiryDrawer: React.FC<AddEnquiryDrawerProps> = ({
  isOpen,
  onClose,
  initialClientData,
  initialEnquiryData,
  onCreated,
}) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const initialMode: 'B2C' | 'B2B' =
    initialClientData?.clientType === 'Corporate' || initialClientData?.clientType === 'Travel Agent' || initialClientData?.company
      ? 'B2B'
      : 'B2C';
  const [mode] = useState<'B2C' | 'B2B'>(initialMode);
  const [users, setUsers] = useState<UserLite[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    customerName: initialEnquiryData?.clientName || initialClientData?.name || '',
    customerEmail: initialEnquiryData?.email || initialClientData?.email || '',
    customerPhone: initialEnquiryData?.phone || initialClientData?.phone || '',
    alternatePhone: initialEnquiryData?.alternatePhone || initialClientData?.alternatePhone || '',
    companyName: initialEnquiryData?.companyName || initialClientData?.company || '',
    clientType: initialEnquiryData?.clientType || initialClientData?.clientType || 'Individual',
    preferredLanguage: initialEnquiryData?.preferredLanguage || initialClientData?.preferredLanguage || 'English',
    nationality: initialEnquiryData?.nationality || initialClientData?.nationality || '',
    addressStreet: initialEnquiryData?.addressStreet || initialClientData?.addressStreet || '',
    addressCity: initialEnquiryData?.addressCity || initialClientData?.addressCity || '',
    addressState: initialEnquiryData?.addressState || initialClientData?.addressState || '',
    addressCountry: initialEnquiryData?.addressCountry || initialClientData?.addressCountry || '',
    addressPin: initialEnquiryData?.addressPin || initialClientData?.addressPin || '',
    enquiryTitle: initialEnquiryData?.title || '',
    travelType: initialEnquiryData?.travelType || 'Leisure',
    tripType: initialEnquiryData?.tripType || 'Family',
    destination: initialEnquiryData?.destination || '',
    preferredDestinations: (initialEnquiryData?.preferredDestinations || []).join(', '),
    travelDateStart: initialEnquiryData?.travelDateStart || '',
    travelDateEnd: initialEnquiryData?.travelDateEnd || '',
    flexibleDates: initialEnquiryData?.flexibleDates || false,
    nights: initialEnquiryData?.nights || 5,
    days: initialEnquiryData?.days || 6,
    adults: initialEnquiryData?.pax?.adults || initialEnquiryData?.adults || 2,
    children: initialEnquiryData?.pax?.children || initialEnquiryData?.children || 0,
    infants: initialEnquiryData?.pax?.infants || initialEnquiryData?.infants || 0,
    budget: initialEnquiryData?.budget || '',
    currency: initialEnquiryData?.budgetCurrency || 'USD',
    budgetType: initialEnquiryData?.budgetType === 'perPerson' ? 'perPerson' : 'total',
    preferredServices: initialEnquiryData?.requirements || initialEnquiryData?.preferredServices || ['Flight', 'Hotel', 'Sightseeing'],
    hotelStarRating: initialEnquiryData?.hotelStarRating || 'Any',
    mealPlan: initialEnquiryData?.mealPlan || 'Breakfast Only',
    roomType: initialEnquiryData?.roomType || 'Double',
    specialRequests: initialEnquiryData?.specialRequests || '',
    visaAssistance: initialEnquiryData?.visaAssistance || false,
    leadSource: initialEnquiryData?.leadSource || initialEnquiryData?.source || 'WhatsApp',
    referralAgent: initialEnquiryData?.referralAgent || '',
    campaignName: initialEnquiryData?.campaignName || '',
    utmSource: initialEnquiryData?.utmSource || '',
    utmMedium: initialEnquiryData?.utmMedium || '',
    utmCampaign: initialEnquiryData?.utmCampaign || '',
    marketingConsent: initialEnquiryData?.marketingConsent || false,
    priority: initialEnquiryData?.priority || 'Medium',
    assignedUserIds: initialEnquiryData?.assignedUserIds || [] as string[],
    followUpDate: initialEnquiryData?.followUpDate || '',
    tags: (initialEnquiryData?.tags || []).join(', '),
    internalNotes: initialEnquiryData?.internalNotes || initialEnquiryData?.notes || '',
  });

  useEffect(() => {
    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const res = await enquiryApi.getEnquiryUsers();
        setUsers((res.data || []) as UserLite[]);
      } catch (error) {
        console.error("Failed to load enquiry users", error);
      } finally {
        setLoadingUsers(false);
      }
    };
    loadUsers();
  }, []);

  const badgeForMode = useMemo(() => {
    return mode === 'B2B' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-orange-50 text-orange-700 border-orange-200';
  }, [mode]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    const numberFields = new Set(['nights', 'days', 'adults', 'children', 'infants']);
    setFormData((prev) => ({
      ...prev,
      [name]: numberFields.has(name) ? Number(value) : value,
    }));
  };

  const handleToggle = (field: 'flexibleDates' | 'visaAssistance' | 'marketingConsent') => {
    setFormData((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const toggleAssignedUser = (userId: string) => {
    setFormData((prev) => {
      const exists = prev.assignedUserIds.includes(userId);
      return {
        ...prev,
        assignedUserIds: exists
          ? prev.assignedUserIds.filter((value) => value !== userId)
          : [...prev.assignedUserIds, userId],
      };
    });
  };

  const toggleService = (service: string) => {
    setFormData((prev) => ({
      ...prev,
      preferredServices: prev.preferredServices.includes(service)
        ? prev.preferredServices.filter((item) => item !== service)
        : [...prev.preferredServices, service],
    }));
  };
  const validate = () => {
    if (!formData.customerName.trim()) return 'Full Name is required';
    if (!formData.customerEmail.trim()) return 'Email is required';
    if (!formData.customerPhone.trim()) return 'Phone is required';
    if (!formData.leadSource.trim()) return 'Lead Source is required';
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }
    setSubmitting(true);
    try {
      const preferredDestinations = parseList(formData.preferredDestinations);
      const primaryDestination = formData.destination.trim() || preferredDestinations[0] || '';
      const destinations = preferredDestinations.length
        ? preferredDestinations
        : primaryDestination
          ? [primaryDestination]
          : [];
      const tags = parseList(formData.tags);

      const payload: any = {
        customerName: formData.customerName.trim(),
        customerEmail: formData.customerEmail.trim(),
        customerPhone: formData.customerPhone.trim(),
        alternatePhone: formData.alternatePhone.trim() || undefined,
        companyName: formData.companyName.trim() || undefined,
        clientType: formData.clientType,
        preferredLanguage: formData.preferredLanguage,
        nationality: formData.nationality.trim() || undefined,
        addressStreet: formData.addressStreet.trim() || undefined,
        addressCity: formData.addressCity.trim() || undefined,
        addressState: formData.addressState.trim() || undefined,
        addressCountry: formData.addressCountry.trim() || undefined,
        addressPin: formData.addressPin.trim() || undefined,
        customerAddress: [
          formData.addressStreet,
          formData.addressCity,
          formData.addressState,
          formData.addressCountry,
          formData.addressPin,
        ]
          .map((item) => item.trim())
          .filter(Boolean)
          .join(', ') || undefined,
        title: formData.enquiryTitle.trim() || (primaryDestination ? `${primaryDestination} trip` : 'New Enquiry'),
        travelType: formData.travelType,
        tripType: formData.tripType,
        destination: primaryDestination || undefined,
        preferredDestinations: destinations,
        travelDateStart: formData.travelDateStart || undefined,
        travelDateEnd: formData.travelDateEnd || undefined,
        flexibleDates: formData.flexibleDates,
        duration: formData.nights || undefined,
        durationDays: formData.days || undefined,
        adultCount: formData.adults,
        childCount: formData.children,
        infantCount: formData.infants,
        budgetCurrency: formData.currency,
        budgetType: formData.budgetType === 'total' ? 'Total Group' : 'Per Person',
        preferredServices: formData.preferredServices,
        hotelStarRating: formData.hotelStarRating,
        mealPlan: formData.mealPlan,
        roomType: formData.roomType,
        specialRequests: formData.specialRequests || undefined,
        visaAssistance: formData.visaAssistance,
        leadSource: formData.leadSource,
        source: formData.leadSource,
        referralAgent: formData.referralAgent || undefined,
        campaignName: formData.campaignName || undefined,
        utmSource: formData.utmSource || undefined,
        utmMedium: formData.utmMedium || undefined,
        utmCampaign: formData.utmCampaign || undefined,
        marketingConsent: formData.marketingConsent,
        priority: formData.priority,
        tags,
        assignedUserIds: formData.assignedUserIds.length ? formData.assignedUserIds : undefined,
        notes: formData.internalNotes || undefined,
      };

      // Set budget as number if provided, otherwise undefined
      if (formData.budget && typeof formData.budget === 'string' && formData.budget.trim() !== '') {
        const budgetValue = Number(formData.budget.trim());
        if (!isNaN(budgetValue) && budgetValue >= 0) {
          payload.budget = budgetValue;
        }
      }

      if (formData.followUpDate && formData.followUpDate.trim() !== '') {
        const followUpDate = new Date(formData.followUpDate);
        if (!isNaN(followUpDate.getTime())) {
          payload.followUpDate = followUpDate.toISOString();
        }
      }

      const created = await enquiryApi.createEnquiry(payload);

      const createdAt = created?.createdAt || new Date().toISOString();
      const travelDate = payload.travelDateStart
        ? `${String(payload.travelDateStart).slice(0, 10)}${
            payload.duration
              ? ` • ${payload.duration}N/${payload.durationDays || payload.duration + 1}D`
              : ""
          }`
        : "TBD";

      const newEnquiryForList: Enquiry = {
        id: created?.id || `ENQ-${Date.now()}`,
        title: payload.title,
        clientName: payload.customerName || "Unknown Client",
        phone: payload.customerPhone || "",
        email: payload.customerEmail || "",
        status: (created?.status || "New") as Enquiry["status"],
        followUpDate: payload.followUpDate || "TBD",
        createdDate: new Date(createdAt).toLocaleString("en-US", { hour12: true }),
        updatedAt: created?.updatedAt || createdAt,
        source: payload.source || payload.leadSource || "Website",
        destination: payload.destination || "TBD",
        budget: payload.budget ? String(payload.budget) : "$-",
        travelDate,
        requirements: payload.preferredServices,
        tags: payload.tags,
        notes: payload.notes,
        assignedUserIds: payload.assignedUserIds,
      } as Enquiry;

      queryClient.setQueryData<Enquiry[]>(["enquiries", "list"], (prev = []) => {
        if (prev.some((item) => item.id === newEnquiryForList.id)) return prev;
        return [newEnquiryForList, ...prev];
      });

      window.dispatchEvent(
        new CustomEvent("travnet:enquiry-created", { detail: newEnquiryForList })
      );
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'list'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'stats'] });
      toast.success('Enquiry created');
      onCreated?.();
      onClose();
    } catch (err) {
      console.error(err);
      const message = String((err as any)?.message || (err as any)?.response?.data?.error?.message || '').trim();
      if (message.toLowerCase().includes('session expired')) {
        toast.error('Session expired. Please login again.');
        navigate('/login');
        return;
      }
      toast.error('Failed to create enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const readOnlyClass = 'bg-slate-100 text-slate-500 cursor-not-allowed';
  const inputClass = 'w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none';
  const selectClass = 'w-full h-11 rounded-lg border border-slate-300 px-3 text-sm bg-white focus:ring-2 focus:ring-[#FF6A1A] outline-none';
  const sectionClass = 'bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3';

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-2xl bg-white shadow-2xl flex flex-col">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Lead Capture</p>
            <h2 className="text-xl font-bold text-slate-900">New Enquiry</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#FF6A1A] rounded-lg hover:bg-[#e65e15] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Create Enquiry'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Type Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3">
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
              {(['B2C', 'B2B'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  disabled
                  className={`px-4 py-2 text-sm font-semibold rounded-full transition ${
                    mode === value ? `${badgeForMode} shadow-sm border` : 'text-slate-500'
                  }`}
                >
                  {value === 'B2C' ? 'B2C - Direct Traveler' : 'B2B - Travel Agent'}
                </button>
              ))}
            </div>
          </div>

          {/* Personal Information */}
          <section className={sectionClass}>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                Personal Information
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Full Name *</label>
                <div className="relative">
                  <Icons.User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    name="customerName"
                    value={formData.customerName}
                    readOnly
                    className={`${inputClass} pl-9 ${readOnlyClass}`}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Phone *</label>
                <input
                  name="customerPhone"
                  value={formData.customerPhone}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Email *</label>
                <input
                  name="customerEmail"
                  value={formData.customerEmail}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Alternate Phone</label>
                <input
                  name="alternatePhone"
                  value={formData.alternatePhone}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Company Name</label>
                <input
                  name="companyName"
                  value={formData.companyName}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Client Type</label>
                <select name="clientType" value={formData.clientType} disabled className={`${selectClass} ${readOnlyClass}`}>
                  {['Individual', 'Corporate', 'Travel Agent', 'Group'].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Preferred Language</label>
                <select
                  name="preferredLanguage"
                  value={formData.preferredLanguage}
                  disabled
                  className={`${selectClass} ${readOnlyClass}`}
                >
                  {['English', 'Hindi', 'Spanish', 'French', 'German', 'Arabic', 'Mandarin'].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Nationality</label>
                <input
                  name="nationality"
                  value={formData.nationality}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Street</label>
                <input
                  name="addressStreet"
                  value={formData.addressStreet}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">City</label>
                <input
                  name="addressCity"
                  value={formData.addressCity}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">State</label>
                <input
                  name="addressState"
                  value={formData.addressState}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Country</label>
                <input
                  name="addressCountry"
                  value={formData.addressCountry}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">PIN / ZIP</label>
                <input
                  name="addressPin"
                  value={formData.addressPin}
                  readOnly
                  className={`${inputClass} ${readOnlyClass}`}
                />
              </div>
            </div>
          </section>

          {/* Travel Information */}
          <section className={sectionClass}>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700">
                Travel Information
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Travel Type</label>
                <select name="travelType" value={formData.travelType} onChange={handleChange} className={selectClass}>
                  {TRAVEL_TYPES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Trip Type</label>
                <select name="tripType" value={formData.tripType} onChange={handleChange} className={selectClass}>
                  {TRIP_TYPES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Enquiry Title</label>
                <input
                  name="enquiryTitle"
                  value={formData.enquiryTitle}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Family Europe Trip"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Destination</label>
                <div className="relative">
                  <Icons.MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                    placeholder="Bali, Indonesia"
                  />
                </div>
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-xs font-semibold text-slate-600">Preferred Destinations (comma separated)</label>
                <input
                  name="preferredDestinations"
                  value={formData.preferredDestinations}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Bali, Dubai, Singapore"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Travel Start Date</label>
                <div className="relative">
                  <Icons.Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="date"
                    name="travelDateStart"
                    value={formData.travelDateStart}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Travel End Date</label>
                <div className="relative">
                  <Icons.Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="date"
                    name="travelDateEnd"
                    value={formData.travelDateEnd}
                    onChange={handleChange}
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600 mt-2">
                <input
                  type="checkbox"
                  checked={formData.flexibleDates}
                  onChange={() => handleToggle('flexibleDates')}
                  className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A]"
                />
                Flexible Dates
              </label>
              <div />
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Duration (nights)</label>
                <input
                  type="number"
                  name="nights"
                  min={0}
                  value={formData.nights}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Duration (days)</label>
                <input
                  type="number"
                  name="days"
                  min={0}
                  value={formData.days}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Adults</label>
                <input
                  type="number"
                  name="adults"
                  min={0}
                  value={formData.adults}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Children</label>
                <input
                  type="number"
                  name="children"
                  min={0}
                  value={formData.children}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Infants</label>
                <input
                  type="number"
                  name="infants"
                  min={0}
                  value={formData.infants}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Budget</label>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="5000"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Currency</label>
                <select name="currency" value={formData.currency} onChange={handleChange} className={selectClass}>
                  {CURRENCIES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Budget Type</label>
                <select name="budgetType" value={formData.budgetType} onChange={handleChange} className={selectClass}>
                  {BUDGET_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Preferences & Special Requests */}
          <section className={sectionClass}>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700">
                Preferences & Special Requests
              </span>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Preferred Services</label>
              <div className="flex flex-wrap gap-2">
                {SERVICE_OPTIONS.map((service) => {
                  const active = formData.preferredServices.includes(service);
                  return (
                    <button
                      key={service}
                      type="button"
                      onClick={() => toggleService(service)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        active
                          ? 'bg-orange-50 text-orange-700 border-orange-200'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-orange-200'
                      }`}
                    >
                      {service}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Hotel Star Rating</label>
                <select
                  name="hotelStarRating"
                  value={formData.hotelStarRating}
                  onChange={handleChange}
                  className={selectClass}
                >
                  {HOTEL_STARS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Meal Plan</label>
                <select name="mealPlan" value={formData.mealPlan} onChange={handleChange} className={selectClass}>
                  {MEAL_PLANS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Room Type</label>
                <select name="roomType" value={formData.roomType} onChange={handleChange} className={selectClass}>
                  {ROOM_TYPES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={formData.visaAssistance}
                  onChange={() => handleToggle('visaAssistance')}
                  className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A]"
                />
                <span className="text-xs text-slate-600">Visa Assistance Needed</span>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Special Requests</label>
              <textarea
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none"
                placeholder="Vegetarian meals, wheelchair access..."
              />
            </div>
          </section>

          {/* Lead Source & Marketing */}
          <section className={sectionClass}>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700">
                Lead Source & Marketing
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Lead Source *</label>
                <select name="leadSource" value={formData.leadSource} onChange={handleChange} className={selectClass}>
                  {LEAD_SOURCES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Referral Agent</label>
                <input
                  name="referralAgent"
                  value={formData.referralAgent}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Agent name or ID"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Campaign Name / ID</label>
                <input
                  name="campaignName"
                  value={formData.campaignName}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Summer Launch 24"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">UTM Source</label>
                <input name="utmSource" value={formData.utmSource} onChange={handleChange} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">UTM Medium</label>
                <input name="utmMedium" value={formData.utmMedium} onChange={handleChange} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">UTM Campaign</label>
                <input name="utmCampaign" value={formData.utmCampaign} onChange={handleChange} className={inputClass} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={formData.marketingConsent}
                onChange={() => handleToggle('marketingConsent')}
                className="h-4 w-4 rounded border-slate-300 text-[#FF6A1A]"
              />
              I agree to receive marketing communications
            </label>
          </section>

          {/* Internal Notes & Assignment */}
          <section className={sectionClass}>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700">
                Internal Notes & Assignment
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className={selectClass}>
                  {PRIORITIES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Assigned To {loadingUsers ? "(loading...)" : ""}
                </label>
                <div className="rounded-lg border border-slate-300 bg-white p-2 max-h-36 overflow-auto">
                  {users.length ? (
                    users.map((user) => (
                      <label key={user.id} className="flex items-center gap-2 px-1 py-1 text-sm text-slate-700 hover:bg-slate-50 rounded">
                        <input
                          type="checkbox"
                          checked={formData.assignedUserIds.includes(user.id)}
                          onChange={() => toggleAssignedUser(user.id)}
                          className="rounded border-slate-300 text-[#FF6A1A] focus:ring-[#FF6A1A]"
                        />
                        <span>{user.email || user.name || user.id}</span>
                      </label>
                    ))
                  ) : (
                    <div className="text-sm text-slate-500 px-1 py-1">No users available</div>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Follow-Up Date</label>
                <input
                  type="datetime-local"
                  name="followUpDate"
                  value={formData.followUpDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Tags (comma separated)</label>
                <input
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="VIP, Repeat Client"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Internal Notes</label>
              <textarea
                name="internalNotes"
                value={formData.internalNotes}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none"
                placeholder="Client prefers evening flights..."
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
