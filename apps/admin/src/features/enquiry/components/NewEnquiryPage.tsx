import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { enquiryApi } from '../enquiry.api';
import { toast } from 'react-hot-toast';
import { Icons } from '../../Icons';

interface NewEnquiryPageProps {
  onCancel: () => void;
  onSave: () => void;
}


type UserLite = { id: string; email: string };

const DESTINATION_CHIPS = ['Bali', 'Dubai', 'Singapore', 'Paris', 'London', 'Phuket', 'Maldives'];
const BUDGET_CHIPS = ['1500', '3000', '5000', '8000', '12000'];
const TAG_CHIPS = ['VIP', 'Repeat Client', 'Hot Lead', 'Corporate', 'Family'];

export const NewEnquiryPage: React.FC<NewEnquiryPageProps> = ({ onCancel, onSave }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [users, setUsers] = useState<UserLite[]>([]);
  const [mode, setMode] = useState<'B2C' | 'B2B'>('B2C');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    alternatePhone: '',
    customerEmail: '',
    companyName: '',
    clientType: 'Individual',
    preferredLanguage: 'English',
    nationality: '',
    addressStreet: '',
    addressCity: '',
    addressState: '',
    addressCountry: '',
    addressPin: '',
    title: '',
    destination: '',
    preferredDestinations: '',
    travelDateStart: '',
    travelDateEnd: '',
    flexibleDates: false,
    duration: '',
    durationDays: '',
    adultCount: 2,
    childCount: 0,
    infantCount: 0,
    budget: '',
    budgetCurrency: 'USD',
    budgetType: 'Total Group',
    source: 'WhatsApp',
    leadSource: 'WhatsApp',
    referralAgent: '',
    campaignName: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    tripType: 'Honeymoon',
    travelType: 'Leisure',
    preferredServices: '',
    hotelStarRating: 'Any',
    mealPlan: 'Breakfast Only',
    roomType: 'Double',
    specialRequests: '',
    visaAssistance: false,
    interest: 'Warm',
    assignedUserIds: [] as string[],
    nextFollowUp: '',
    notes: '',
    priority: 'Medium',
    tags: '',
    marketingConsent: false,
  });

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await enquiryApi.getEnquiryUsers();
        const list = res.data || [];
        setUsers(list);
      } catch (err) {
        console.error('Failed to load users', err);
      }
    };
    loadUsers();
  }, []);

  const toggleAssignedUser = (userId: string) => {
    setForm((prev) => {
      const exists = prev.assignedUserIds.includes(userId);
      return {
        ...prev,
        assignedUserIds: exists
          ? prev.assignedUserIds.filter((value) => value !== userId)
          : [...prev.assignedUserIds, userId],
      };
    });
  };

  const badgeForInterest = useMemo(() => {
    switch (form.interest) {
      case 'Hot':
        return 'bg-[#FF6A1A]/10 text-[#FF6A1A] border border-[#FF6A1A]/40';
      case 'Warm':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  }, [form.interest]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    if (['adultCount', 'childCount', 'infantCount'].includes(name)) {
      setForm((prev) => ({ ...prev, [name]: Number(value) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCheckbox = (name: string) => setForm((prev: any) => ({ ...prev, [name]: !prev[name] }));

  const applyChip = (field: 'preferredDestinations' | 'budget' | 'tags', value: string) => {
    setForm((prev) => {
      if (field === 'budget') return { ...prev, budget: value };
      const current = prev[field] ? prev[field].split(',').map((s) => s.trim()).filter(Boolean) : [];
      if (current.includes(value)) return prev;
      return { ...prev, [field]: [...current, value].join(', ') };
    });
  };

  const handleSubmit = async () => {
    if (!form.customerName || !form.customerEmail || !form.customerPhone || !form.destination) {
      toast.error('Name, Email, Phone, and Destination are required');
      return;
    }
    setSubmitting(true);
    try {
      const payload: any = {
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        alternatePhone: form.alternatePhone || undefined,
        customerAddress: [form.addressStreet, form.addressCity, form.addressState, form.addressCountry, form.addressPin].filter(Boolean).join(', '),
        companyName: form.companyName || undefined,
        clientType: form.clientType,
        preferredLanguage: form.preferredLanguage,
        nationality: form.nationality || undefined,
        addressStreet: form.addressStreet || undefined,
        addressCity: form.addressCity || undefined,
        addressState: form.addressState || undefined,
        addressCountry: form.addressCountry || undefined,
        addressPin: form.addressPin || undefined,
        preferredDestinations: form.preferredDestinations
          ? form.preferredDestinations.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        title: form.title || form.destination || 'New Enquiry',
        destination: form.destination,
        travelDateStart: form.travelDateStart || undefined,
        travelDateEnd: form.travelDateEnd || undefined,
        flexibleDates: form.flexibleDates,
        duration: form.duration ? Number(form.duration) : undefined,
        durationDays: form.durationDays ? Number(form.durationDays) : undefined,
        budget: form.budget ? Number(form.budget) : undefined,
        budgetCurrency: form.budgetCurrency,
        budgetType: form.budgetType,
        adultCount: form.adultCount,
        childCount: form.childCount,
        infantCount: form.infantCount,
        source: form.source,
        leadSource: form.leadSource,
        referralAgent: form.referralAgent || undefined,
        campaignName: form.campaignName || undefined,
        utmSource: form.utmSource || undefined,
        utmMedium: form.utmMedium || undefined,
        utmCampaign: form.utmCampaign || undefined,
        tripType: form.tripType,
        travelType: form.travelType,
        preferredServices: form.preferredServices
          ? form.preferredServices.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        hotelStarRating: form.hotelStarRating,
        mealPlan: form.mealPlan,
        roomType: form.roomType,
        specialRequests: form.specialRequests || undefined,
        visaAssistance: form.visaAssistance,
        priority: form.priority,
        tags: form.tags ? form.tags.split(',').map((s) => s.trim()).filter(Boolean) : [],
        assignedUserIds: form.assignedUserIds.length ? form.assignedUserIds : undefined,
        marketingConsent: form.marketingConsent,
        notes: form.notes,
      };
      if (form.nextFollowUp) payload.followUpDate = new Date(form.nextFollowUp).toISOString();

      const created = await enquiryApi.createEnquiry(payload);

      const createdAt = created?.createdAt || new Date().toISOString();
      const travelDate = payload.travelDateStart
        ? `${String(payload.travelDateStart).slice(0, 10)}${
            payload.duration
              ? ` • ${payload.duration}N/${payload.durationDays || payload.duration + 1}D`
              : ""
          }`
        : "TBD";

      const newEnquiryForList = {
        id: created?.id || `ENQ-${Date.now()}`,
        title: payload.title,
        clientName: payload.customerName || "Unknown Client",
        phone: payload.customerPhone || "",
        email: payload.customerEmail || "",
        status: (created?.status || "New") as any,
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
      };

      queryClient.setQueryData<any[]>(["enquiries", "list"], (prev = []) => {
        if (prev.some((item) => item.id === newEnquiryForList.id)) return prev;
        return [newEnquiryForList, ...prev];
      });

      window.dispatchEvent(
        new CustomEvent("travnet:enquiry-created", { detail: newEnquiryForList })
      );
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'list'] });
      await queryClient.invalidateQueries({ queryKey: ['enquiries', 'stats'] });
      toast.success('Lead Created Successfully! 🚀');
      onSave();
      navigate('/admin/enquiries', { state: { createdEnquiry: newEnquiryForList } });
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

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="text-slate-500 hover:text-slate-800">
            <Icons.Back size={18} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">New Enquiry</h1>
            <p className="text-sm text-slate-500">Capture a new lead with rich details</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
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

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Type Switcher */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3">
          <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
            {['B2C', 'B2B'].map((v) => (
              <button
                key={v}
                onClick={() => setMode(v as 'B2C' | 'B2B')}
                className={`px-4 py-2 text-sm font-semibold rounded-full transition ${
                  mode === v ? 'bg-[#FF6A1A] text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {v === 'B2C' ? '🧳 B2C - Direct Traveler' : '🤝 B2B - Travel Agent'}
              </button>
            ))}
          </div>
        </div>

        {/* Personal Information */}
        <SectionLabel label="🧑‍💼 Personal Information" color="blue" />
        <div className="grid grid-cols-2 gap-3 bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <InputField label="Full Name *" name="customerName" value={form.customerName} onChange={handleChange} placeholder="John Smith" />
          <InputField label="Email *" name="customerEmail" value={form.customerEmail} onChange={handleChange} placeholder="you@company.com" />
          <InputField label="Phone *" name="customerPhone" value={form.customerPhone} onChange={handleChange} placeholder="+91 9876543210" />
          <InputField label="Alternate Phone" name="alternatePhone" value={form.alternatePhone} onChange={handleChange} placeholder="+91 90000 00000" />
          <InputField label="Company Name" name="companyName" value={form.companyName} onChange={handleChange} placeholder="ABC Corp" />
          <ChipSelect
            label="Client Type"
            value={form.clientType}
            options={['Individual', 'Corporate', 'Travel Agent', 'Group']}
            onSelect={(val) => setForm((p) => ({ ...p, clientType: val }))}
          />
          <SelectField
            label="Preferred Language"
            name="preferredLanguage"
            value={form.preferredLanguage}
            onChange={handleChange}
            options={['English', 'Hindi', 'Spanish', 'French', 'German']}
          />
          <InputField label="Nationality" name="nationality" value={form.nationality} onChange={handleChange} placeholder="Indian" />
          <InputField label="Street" name="addressStreet" value={form.addressStreet} onChange={handleChange} placeholder="123 Park Street" />
          <InputField label="City" name="addressCity" value={form.addressCity} onChange={handleChange} placeholder="Mumbai" />
          <InputField label="State" name="addressState" value={form.addressState} onChange={handleChange} placeholder="Maharashtra" />
          <InputField label="Country" name="addressCountry" value={form.addressCountry} onChange={handleChange} placeholder="India" />
          <InputField label="PIN / ZIP" name="addressPin" value={form.addressPin} onChange={handleChange} placeholder="400001" />
        </div>

        {/* Travel Information */}
        <SectionLabel label="✈️ Travel Information" color="green" />
        <div className="grid grid-cols-2 gap-3 bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <SelectField
            label="Travel Type"
            name="travelType"
            value={form.travelType}
            onChange={handleChange}
            options={['Leisure', 'Business', 'Honeymoon', 'Family', 'Adventure', 'Group', 'MICE']}
          />
          <InputField
            label="Preferred Destinations (comma separated)"
            name="preferredDestinations"
            value={form.preferredDestinations}
            onChange={handleChange}
            placeholder="Paris, Rome"
          />
          <div className="flex flex-wrap gap-2 col-span-2">
            {DESTINATION_CHIPS.map((d) => (
              <button
                key={d}
                onClick={(e) => {
                  e.preventDefault();
                  applyChip('preferredDestinations', d);
                  if (!form.destination) setForm((p) => ({ ...p, destination: d }));
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100 transition"
              >
                {d} ✈️
              </button>
            ))}
          </div>
          <SelectField label="Trip Type" name="tripType" value={form.tripType} onChange={handleChange} options={['Honeymoon', 'Family', 'Adventure', 'Corporate']} />
          <InputField label="Enquiry Title" name="title" value={form.title} onChange={handleChange} placeholder="Family Europe Trip" />
          <InputField label="Destination *" name="destination" value={form.destination} onChange={handleChange} placeholder="Bali, Indonesia" icon={<Icons.MapPin size={14} className="text-slate-400" />} />
          <InputField label="Travel Start Date" type="date" name="travelDateStart" value={form.travelDateStart} onChange={handleChange} />
          <InputField label="Travel End Date" type="date" name="travelDateEnd" value={form.travelDateEnd} onChange={handleChange} />
          <div className="flex items-center gap-2 mt-6">
            <input type="checkbox" checked={form.flexibleDates} onChange={() => handleCheckbox('flexibleDates')} className="h-4 w-4 text-[#FF6A1A] border-slate-300 rounded" />
            <span className="text-sm text-slate-700">Flexible Dates</span>
          </div>
          <InputField label="Duration (nights)" type="number" name="duration" value={form.duration} onChange={handleChange} placeholder="7" />
          <InputField label="Duration (days)" type="number" name="durationDays" value={form.durationDays} onChange={handleChange} placeholder="8" />
          <InputField label="Adults" type="number" name="adultCount" value={form.adultCount} onChange={handleChange} />
          <InputField label="Children" type="number" name="childCount" value={form.childCount} onChange={handleChange} />
          <InputField label="Infants" type="number" name="infantCount" value={form.infantCount} onChange={handleChange} />
          <InputField label="Budget" type="number" name="budget" value={form.budget} onChange={handleChange} placeholder="5000" />
          <div className="flex flex-wrap gap-2">
            {BUDGET_CHIPS.map((b) => (
              <button
                key={b}
                onClick={(e) => {
                  e.preventDefault();
                  applyChip('budget', b);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-100 hover:bg-orange-100 transition"
              >
                ${b}
              </button>
            ))}
          </div>
          <SelectField label="Budget Currency" name="budgetCurrency" value={form.budgetCurrency} onChange={handleChange} options={['USD', 'INR', 'EUR', 'GBP', 'AED']} />
          <SelectField label="Budget Type" name="budgetType" value={form.budgetType} onChange={handleChange} options={['Total Group', 'Per Person']} />
        </div>

        {/* Preferences & Requests */}
        <SectionLabel label="✨ Preferences & Special Requests" color="teal" />
        <div className="grid grid-cols-2 gap-3 bg-white border border-slate-200 rounded-xl shadow-sm p-4">
          <InputField
            label="Preferred Services (comma separated)"
            name="preferredServices"
            value={form.preferredServices}
            onChange={handleChange}
            placeholder="Flights, Hotels, Sightseeing"
          />
          <SelectField label="Hotel Star Rating" name="hotelStarRating" value={form.hotelStarRating} onChange={handleChange} options={['Any', '3-Star', '4-Star', '5-Star']} />
          <SelectField label="Meal Plan" name="mealPlan" value={form.mealPlan} onChange={handleChange} options={['Breakfast Only', 'Half Board', 'Full Board', 'No Meals']} />
          <SelectField label="Room Type" name="roomType" value={form.roomType} onChange={handleChange} options={['Single', 'Double', 'Twin', 'Suite', 'Family Room']} />
          <div className="col-span-2">
            <label className="text-xs font-semibold text-slate-600">Special Requests</label>
            <textarea
              name="specialRequests"
              value={form.specialRequests}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none"
              placeholder="Vegetarian meals, wheelchair access..."
            />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={form.visaAssistance} onChange={() => handleCheckbox('visaAssistance')} className="h-4 w-4 text-[#FF6A1A] border-slate-300 rounded" />
            <span className="text-sm text-slate-700">Visa Assistance Needed</span>
          </div>
        </div>

        {/* Lead Source & Marketing */}
        <SectionLabel label="📈 Lead Source & Marketing" color="purple" />
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <SelectField
              label="Lead Source *"
              name="source"
              value={form.source}
              onChange={handleChange}
              options={['WhatsApp', 'Facebook', 'Website Form', 'Email', 'Phone Call', 'Referral', 'Walk-in', 'Campaign']}
            />
            <InputField label="Referral Agent" name="referralAgent" value={form.referralAgent} onChange={handleChange} placeholder="Agent name/ID" />
            <InputField label="Campaign Name / ID" name="campaignName" value={form.campaignName} onChange={handleChange} placeholder="Campaign-2025" />
            <InputField label="UTM Source" name="utmSource" value={form.utmSource} onChange={handleChange} placeholder="google" />
            <InputField label="UTM Medium" name="utmMedium" value={form.utmMedium} onChange={handleChange} placeholder="cpc" />
            <InputField label="UTM Campaign" name="utmCampaign" value={form.utmCampaign} onChange={handleChange} placeholder="summer_sale" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={form.marketingConsent} onChange={() => handleCheckbox('marketingConsent')} className="h-4 w-4 text-[#FF6A1A] border-slate-300 rounded" />
            <span className="text-sm text-slate-700">I agree to receive marketing communications</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {TAG_CHIPS.map((tag) => (
              <button
                key={tag}
                onClick={(e) => {
                  e.preventDefault();
                  applyChip('tags', tag);
                }}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Internal Notes & Assignment */}
        <SectionLabel label="🗂️ Internal Notes & Assignment" color="amber" />
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Assigned To</label>
              <div className="rounded-lg border border-slate-300 bg-white p-2 max-h-36 overflow-auto">
                {users.length ? (
                  users.map((user) => (
                    <label key={user.id} className="flex items-center gap-2 px-1 py-1 text-sm text-slate-700 hover:bg-slate-50 rounded">
                      <input
                        type="checkbox"
                        checked={form.assignedUserIds.includes(user.id)}
                        onChange={() => toggleAssignedUser(user.id)}
                        className="rounded border-slate-300 text-[#FF6A1A] focus:ring-[#FF6A1A]"
                      />
                      <span>{user.email}</span>
                    </label>
                  ))
                ) : (
                  <div className="text-sm text-slate-500 px-1 py-1">No users available</div>
                )}
              </div>
            </div>
            <SelectField label="Priority" name="priority" value={form.priority} onChange={handleChange} options={['Low', 'Medium', 'High', 'Urgent']} />
            <InputField label="Follow-Up Date" type="datetime-local" name="nextFollowUp" value={form.nextFollowUp} onChange={handleChange} />
            <InputField label="Tags (comma separated)" name="tags" value={form.tags} onChange={handleChange} placeholder="VIP, Repeat Client" />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Internal Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none"
              placeholder="Client prefers evening flights..."
            />
          </div>
        </div>
      </main>
    </div>
  );
};

const SectionLabel: React.FC<{ label: string; color: 'blue' | 'green' | 'teal' | 'purple' | 'amber' }> = ({ label }) => (
  <div className="flex items-center gap-2 px-1">
    <span className="px-2 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{label}</span>
  </div>
);

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

const InputField: React.FC<InputFieldProps> = ({ label, icon, ...rest }) => {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-slate-600">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2">{icon}</div>}
        <input
          {...rest}
          className={`w-full h-11 rounded-lg border border-slate-300 px-3 text-sm focus:ring-2 focus:ring-[#FF6A1A] outline-none ${
            icon ? 'pl-9' : ''
          }`}
        />
      </div>
    </div>
  );
};

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: (string | { label: string; value: string })[];
}

const SelectField: React.FC<SelectFieldProps> = ({ label, name, value, onChange, options }) => (
  <div className="space-y-1">
    <label className="text-xs font-semibold text-slate-600">{label}</label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full h-11 rounded-lg border border-slate-300 px-3 text-sm bg-white focus:ring-2 focus:ring-[#FF6A1A] outline-none"
    >
      {options.map((opt) => {
        const option = typeof opt === 'string' ? { label: opt, value: opt } : opt;
        return (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        );
      })}
    </select>
  </div>
);

const ChipSelect: React.FC<{ label: string; value: string; options: string[]; onSelect: (v: string) => void }> = ({
  label,
  value,
  options,
  onSelect,
}) => (
  <div className="space-y-1">
    <label className="text-xs font-semibold text-slate-600">{label}</label>
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={(e) => {
            e.preventDefault();
            onSelect(opt);
          }}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border transition ${
            value === opt ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>
);

export default NewEnquiryPage;
