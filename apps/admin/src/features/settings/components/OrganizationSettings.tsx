import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { organizationApi } from '../organization/organization.api';
import type {
  BankingSettings,
  BrandingSettings,
  Branch,
  BusinessInformationSettings,
  ComplianceDocument,
  LocaleSettings,
  OrganizationProfileSettings,
} from '../settings.types';
import {
  bankingSettingsSchema,
  branchSchema,
  brandingSettingsSchema,
  businessInformationSchema,
  complianceDocumentSchema,
  localeSettingsSchema,
  organizationProfileSchema,
} from '../organization/organization.schemas';

const ORGANIZATION_TABS = [
  { id: 'organization-profile', label: 'Organization Profile', icon: 'ri-building-line' },
  { id: 'business-information', label: 'Business Information', icon: 'ri-briefcase-line' },
  { id: 'branches', label: 'Branches', icon: 'ri-store-line' },
  { id: 'location-time-currency', label: 'Location, Time & Currency', icon: 'ri-map-pin-time-line' },
  { id: 'branding', label: 'Branding', icon: 'ri-palette-line' },
  { id: 'compliance-documents', label: 'Compliance & Documents', icon: 'ri-shield-check-line' },
  { id: 'banking-settlement', label: 'Banking & Settlement', icon: 'ri-bank-line' },
] as const;

const defaultProfile: OrganizationProfileSettings = {
  agencyId: '',
  agencyName: '',
  legalBusinessName: '',
  tradeName: '',
  organizationType: '',
  yearOfEstablishment: new Date().getFullYear(),
  description: '',
  primaryContactName: '',
  primaryContactRole: '',
  primaryContactEmail: '',
  primaryContactPhone: '',
};

const defaultBusinessInfo: BusinessInformationSettings = {
  agencyId: '',
  officialEmail: '',
  supportEmail: '',
  phoneNumber: '',
  whatsappNumber: '',
  websiteUrl: '',
  businessModels: [],
  servicesOffered: [],
  revenueRange: '',
  teamSize: undefined,
  operatingCountries: [],
};

const defaultLocale: LocaleSettings = {
  agencyId: '',
  registeredAddress: '',
  operatingAddress: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
  timezone: '',
  currency: '',
  language: '',
  dateFormat: '',
  timeFormat: '',
  weekStartsOn: '',
  numberFormat: '',
  decimalSeparator: '',
  thousandSeparator: '',
};

const defaultBranding: BrandingSettings = {
  agencyId: '',
  brandDisplayName: '',
  primaryDomain: '',
  primaryLogoObjectKey: '',
  invoiceLogoObjectKey: '',
  emailFooterLogoObjectKey: '',
  organizationSummary: '',
};

const defaultBanking: BankingSettings = {
  agencyId: '',
  accountHolderName: '',
  bankName: '',
  accountNumberMasked: '',
  swiftCode: '',
  ifsc: '',
  bankCountry: '',
  cancelledChequeObjectKey: '',
  settlementCurrency: '',
  payoutSchedule: '',
  settlementContactEmail: '',
};

type ComplianceDraft = ComplianceDocument & {
  uploaded?: boolean;
  warning?: string;
};

const defaultMandatoryDocs: ComplianceDraft[] = [
  {
    id: 'Business Registration Certificate',
    category: 'MANDATORY',
    type: 'Business Registration Certificate',
    documentNumber: 'REG-8849103',
    issuingAuthority: 'California Secretary of State',
    issueDate: '2014-05-12',
    expiryDate: '',
    objectKey: null,
    status: 'VERIFIED',
    rejectionReason: null,
    uploaded: true,
  },
  {
    id: 'Trade License',
    category: 'MANDATORY',
    type: 'Trade License',
    documentNumber: 'TL-CA-20421',
    issuingAuthority: 'City of San Francisco',
    issueDate: '2024-06-10',
    expiryDate: '2026-06-10',
    objectKey: null,
    status: 'PENDING',
    rejectionReason: null,
    uploaded: true,
    warning: 'Expires in 4 months',
  },
  {
    id: 'GST / VAT / Tax Certificate',
    category: 'MANDATORY',
    type: 'GST / VAT / Tax Certificate',
    documentNumber: '',
    issuingAuthority: '',
    issueDate: '',
    expiryDate: '',
    objectKey: null,
    status: 'PENDING',
    rejectionReason: null,
    uploaded: false,
  },
  {
    id: 'PAN / EIN / Tax ID',
    category: 'MANDATORY',
    type: 'PAN / EIN / Tax ID',
    documentNumber: 'EIN-91-7721980',
    issuingAuthority: 'Internal Revenue Service',
    issueDate: '2014-05-01',
    expiryDate: '',
    objectKey: null,
    status: 'REJECTED',
    rejectionReason: 'Document mismatch',
    uploaded: true,
    warning: 'Document mismatch',
  },
];

const defaultOptionalDocs: ComplianceDraft[] = [
  {
    id: 'Local Tourism Permit',
    category: 'OPTIONAL',
    type: 'Local Tourism Permit',
    documentNumber: '',
    issuingAuthority: '',
    issueDate: '',
    expiryDate: '',
    objectKey: null,
    status: 'PENDING',
    rejectionReason: null,
    uploaded: false,
  },
  {
    id: 'Insurance Certificate',
    category: 'OPTIONAL',
    type: 'Insurance Certificate',
    documentNumber: '',
    issuingAuthority: '',
    issueDate: '',
    expiryDate: '',
    objectKey: null,
    status: 'PENDING',
    rejectionReason: null,
    uploaded: false,
  },
];

const defaultBranchDraft = {
  name: '',
  code: '',
  responsiblePerson: '',
  email: '',
  phone: '',
  location: '',
};

const stripAgencyId = <T extends { agencyId?: string }>(value: T) => {
  const { agencyId, ...rest } = value;
  return rest;
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const formatDatePreview = (date: Date, dateFormat?: string | null) => {
  const dd = pad2(date.getDate());
  const mm = pad2(date.getMonth() + 1);
  const yyyy = date.getFullYear();

  if (dateFormat === 'DD/MM/YYYY') return `${dd}/${mm}/${yyyy}`;
  if (dateFormat === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;
  return `${mm}/${dd}/${yyyy}`;
};

const formatTimePreview = (date: Date, timeFormat?: string | null) => {
  const hours24 = date.getHours();
  const minutes = pad2(date.getMinutes());

  if (timeFormat === '24h') return `${pad2(hours24)}:${minutes}`;

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes} ${period}`;
};

const formatNumberPreview = (
  value: number,
  numberFormat?: string | null,
  decimalSeparator?: string | null,
  thousandSeparator?: string | null
) => {
  let base = '1,234,567.89';
  if (numberFormat === '1.234.567,89') base = '1.234.567,89';
  if (numberFormat === '1 234 567,89') base = '1 234 567,89';

  const formatted = value
    .toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/,/g, 'GROUP_SEP')
    .replace(/\./g, 'DEC_SEP');

  const fallbackThousand = base.includes('.') && base.includes(',') && base.lastIndexOf('.') < base.lastIndexOf(',')
    ? '.'
    : base.includes(' ')
      ? ' '
      : ',';
  const fallbackDecimal = base.endsWith(',89') ? ',' : '.';

  return formatted
    .replace(/GROUP_SEP/g, thousandSeparator || fallbackThousand)
    .replace(/DEC_SEP/g, decimalSeparator || fallbackDecimal);
};

const resolveCurrencySymbol = (currency?: string | null) => {
  const code = (currency || 'USD').split(' ')[0];
  if (code === 'EUR') return 'EUR';
  if (code === 'GBP') return 'GBP';
  if (code === 'CAD') return 'CAD';
  return 'USD';
};

const OrganizationSettings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<typeof ORGANIZATION_TABS[number]['id']>('organization-profile');
  const [profile, setProfile] = useState<OrganizationProfileSettings>(defaultProfile);
  const [businessInfo, setBusinessInfo] = useState<BusinessInformationSettings>(defaultBusinessInfo);
  const [locale, setLocale] = useState<LocaleSettings>(defaultLocale);
  const [branding, setBranding] = useState<BrandingSettings>(defaultBranding);
  const [banking, setBanking] = useState<BankingSettings>(defaultBanking);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [mandatoryDocs, setMandatoryDocs] = useState<ComplianceDraft[]>(defaultMandatoryDocs);
  const [optionalDocs, setOptionalDocs] = useState<ComplianceDraft[]>(defaultOptionalDocs);
  const [initialMandatoryDocs, setInitialMandatoryDocs] = useState<ComplianceDraft[]>(defaultMandatoryDocs);
  const [initialOptionalDocs, setInitialOptionalDocs] = useState<ComplianceDraft[]>(defaultOptionalDocs);
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [branchDraft, setBranchDraft] = useState(defaultBranchDraft);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [branchErrors, setBranchErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialProfile, setInitialProfile] = useState(defaultProfile);
  const [initialBusinessInfo, setInitialBusinessInfo] = useState(defaultBusinessInfo);
  const [initialLocale, setInitialLocale] = useState(defaultLocale);
  const [initialBranding, setInitialBranding] = useState(defaultBranding);
  const [initialBanking, setInitialBanking] = useState(defaultBanking);

  useEffect(() => {
    setFieldErrors({});
  }, [activeSection]);

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        const data = await organizationApi.getOrganizationSettings();
        if (!isMounted) return;

        const nextProfile = { ...defaultProfile, ...(data.profile ?? {}) };
        const nextBusinessInfo = {
          ...defaultBusinessInfo,
          ...(data.businessInformation ?? {}),
          businessModels: data.businessInformation?.businessModels ?? [],
          servicesOffered: data.businessInformation?.servicesOffered ?? [],
          operatingCountries: data.businessInformation?.operatingCountries ?? [],
        };
        const nextLocale = { ...defaultLocale, ...(data.locale ?? {}) };
        const nextBranding = { ...defaultBranding, ...(data.branding ?? {}) };
        const nextBanking = { ...defaultBanking, ...(data.banking ?? {}) };
        const complianceDocs = data.complianceDocuments ?? [];
        const nextMandatoryDocs = complianceDocs.filter((doc) => doc.category === 'MANDATORY');
        const nextOptionalDocs = complianceDocs.filter((doc) => doc.category === 'OPTIONAL');
        const nextBranches = data.branches ?? [];

        setProfile(nextProfile);
        setBusinessInfo(nextBusinessInfo);
        setLocale(nextLocale);
        setBranding(nextBranding);
        setBanking(nextBanking);
        const normalizedMandatory =
          nextMandatoryDocs.length > 0
            ? nextMandatoryDocs.map((doc) => ({ ...doc, uploaded: Boolean(doc.objectKey) }))
            : defaultMandatoryDocs;
        const normalizedOptional =
          nextOptionalDocs.length > 0
            ? nextOptionalDocs.map((doc) => ({ ...doc, uploaded: Boolean(doc.objectKey) }))
            : defaultOptionalDocs;
        setMandatoryDocs(normalizedMandatory);
        setOptionalDocs(normalizedOptional);
        setInitialMandatoryDocs(normalizedMandatory);
        setInitialOptionalDocs(normalizedOptional);
        setBranches(nextBranches);

        setInitialProfile(nextProfile);
        setInitialBusinessInfo(nextBusinessInfo);
        setInitialLocale(nextLocale);
        setInitialBranding(nextBranding);
        setInitialBanking(nextBanking);
      } catch (error) {
        console.error('[OrganizationSettings] Failed to load settings', error);
        toast.error('Unable to load organization settings');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleValue = (values: string[], value: string) =>
    values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

  const handleSaveActiveSection = async () => {
    setIsSaving(true);
    setFieldErrors({});
    try {
      if (activeSection === 'organization-profile') {
        const payload = stripAgencyId(profile);
        const parsed = organizationProfileSchema.safeParse(payload);
        if (!parsed.success) {
          const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
            const key = issue.path.join('.') || 'form';
            acc[key] = issue.message;
            return acc;
          }, {});
          setFieldErrors(nextErrors);
          toast.error(parsed.error.issues[0]?.message || 'Invalid organization profile');
          return;
        }
        const saved = await organizationApi.saveOrganizationProfile(parsed.data);
        setProfile({ ...profile, ...saved });
        setInitialProfile({ ...profile, ...saved });
        toast.success('Organization profile updated');
        return;
      }

      if (activeSection === 'business-information') {
        const payload = {
          ...stripAgencyId(businessInfo),
          businessModels: businessInfo.businessModels.map((item) => item.trim()).filter(Boolean),
          servicesOffered: businessInfo.servicesOffered.map((item) => item.trim()).filter(Boolean),
          operatingCountries: businessInfo.operatingCountries.map((item) => item.trim()).filter(Boolean),
          teamSize: businessInfo.teamSize ?? undefined,
        };
        const parsed = businessInformationSchema.safeParse(payload);
        if (!parsed.success) {
          const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
            const key = issue.path.join('.') || 'form';
            acc[key] = issue.message;
            return acc;
          }, {});
          setFieldErrors(nextErrors);
          toast.error(parsed.error.issues[0]?.message || 'Invalid business information');
          return;
        }
        const saved = await organizationApi.saveBusinessInformation(parsed.data);
        const nextBusinessInfo = {
          ...businessInfo,
          ...(saved ?? {}),
          businessModels: saved?.businessModels ?? businessInfo.businessModels,
          servicesOffered: saved?.servicesOffered ?? businessInfo.servicesOffered,
          operatingCountries: saved?.operatingCountries ?? businessInfo.operatingCountries,
        };
        setBusinessInfo(nextBusinessInfo);
        setInitialBusinessInfo(nextBusinessInfo);
        toast.success('Business information updated');
        return;
      }

      if (activeSection === 'location-time-currency') {
        const parsed = localeSettingsSchema.safeParse(stripAgencyId(locale));
        if (!parsed.success) {
          const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
            const key = issue.path.join('.') || 'form';
            acc[key] = issue.message;
            return acc;
          }, {});
          setFieldErrors(nextErrors);
          toast.error(parsed.error.issues[0]?.message || 'Invalid locale settings');
          return;
        }
        const saved = await organizationApi.saveLocaleSettings(parsed.data);
        const nextLocale = { ...locale, ...(saved ?? {}) };
        setLocale(nextLocale);
        setInitialLocale(nextLocale);
        toast.success('Locale settings updated');
        return;
      }

      if (activeSection === 'branding') {
        const parsed = brandingSettingsSchema.safeParse(stripAgencyId(branding));
        if (!parsed.success) {
          const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
            const key = issue.path.join('.') || 'form';
            acc[key] = issue.message;
            return acc;
          }, {});
          setFieldErrors(nextErrors);
          toast.error(parsed.error.issues[0]?.message || 'Invalid branding settings');
          return;
        }
        const saved = await organizationApi.saveBrandingSettings(parsed.data);
        const nextBranding = { ...branding, ...(saved ?? {}) };
        setBranding(nextBranding);
        setInitialBranding(nextBranding);
        toast.success('Branding settings updated');
        return;
      }

      if (activeSection === 'banking-settlement') {
        const parsed = bankingSettingsSchema.safeParse(stripAgencyId(banking));
        if (!parsed.success) {
          const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
            const key = issue.path.join('.') || 'form';
            acc[key] = issue.message;
            return acc;
          }, {});
          setFieldErrors(nextErrors);
          toast.error(parsed.error.issues[0]?.message || 'Invalid banking settings');
          return;
        }
        const saved = await organizationApi.saveBankingSettings(parsed.data);
        const nextBanking = { ...banking, ...(saved ?? {}) };
        setBanking(nextBanking);
        setInitialBanking(nextBanking);
        toast.success('Banking settings updated');
        return;
      }

      if (activeSection === 'compliance-documents') {
        const docs = [...mandatoryDocs, ...optionalDocs];
        const parsedDocs = docs.map((doc) =>
          complianceDocumentSchema.safeParse({
            category: doc.category,
            type: doc.type,
            documentNumber: doc.documentNumber ?? '',
            issuingAuthority: doc.issuingAuthority ?? '',
            issueDate: doc.issueDate ?? '',
            expiryDate: doc.expiryDate ?? '',
            objectKey: doc.objectKey ?? '',
            status: doc.status,
            rejectionReason: doc.rejectionReason ?? '',
          })
        );
        const invalid = parsedDocs.find((result) => !result.success);
        if (invalid && !invalid.success) {
          setFieldErrors({ compliance: 'Please review compliance document details.' });
          toast.error('Invalid compliance document details');
          return;
        }

        await Promise.all(
          parsedDocs.map((result) => {
            if (!result.success) {
              return Promise.resolve();
            }
            return organizationApi.upsertComplianceDocument({
              category: result.data.category,
              type: result.data.type,
              documentNumber: result.data.documentNumber ?? null,
              issuingAuthority: result.data.issuingAuthority ?? null,
              issueDate: result.data.issueDate ?? null,
              expiryDate: result.data.expiryDate ?? null,
              objectKey: result.data.objectKey ?? null,
              status: result.data.status ?? 'PENDING',
              rejectionReason: result.data.rejectionReason ?? null,
            });
          })
        );
        setInitialMandatoryDocs(mandatoryDocs);
        setInitialOptionalDocs(optionalDocs);
        toast.success('Compliance documents updated');
        return;
      }

      toast('Saving for this section will be available soon.');
    } catch (error) {
      console.error('[OrganizationSettings] Save failed', error);
      toast.error('Unable to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const updateMandatoryDoc = (index: number, patch: Partial<ComplianceDraft>) => {
    setMandatoryDocs((prev) =>
      prev.map((doc, docIndex) => (docIndex === index ? { ...doc, ...patch } : doc))
    );
  };

  const updateOptionalDoc = (index: number, patch: Partial<ComplianceDraft>) => {
    setOptionalDocs((prev) =>
      prev.map((doc, docIndex) => (docIndex === index ? { ...doc, ...patch } : doc))
    );
  };

  const uploadToOrganisationStorage = async (file: File, folder: string, key: string) => {
    setUploadingKey(key);
    try {
      const presign = await organizationApi.presignOrganisationUpload({
        folder,
        filename: file.name,
        contentType: file.type || 'application/octet-stream',
      });
      const objectKey = await organizationApi.uploadFileToPresignedUrl(file, presign);
      return objectKey;
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBrandAssetUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    field: 'primaryLogoObjectKey' | 'invoiceLogoObjectKey' | 'emailFooterLogoObjectKey'
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const objectKey = await uploadToOrganisationStorage(file, 'branding', `branding-${field}`);
      setBranding((prev) => ({ ...prev, [field]: objectKey }));
      toast.success('Logo uploaded');
    } catch (error) {
      console.error('[OrganizationSettings] Branding upload failed', error);
      toast.error('Unable to upload logo');
    } finally {
      event.target.value = '';
    }
  };

  const handleBankingDocumentUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const objectKey = await uploadToOrganisationStorage(file, 'banking', 'banking-cancelled-cheque');
      setBanking((prev) => ({ ...prev, cancelledChequeObjectKey: objectKey }));
      toast.success('Document uploaded');
    } catch (error) {
      console.error('[OrganizationSettings] Banking upload failed', error);
      toast.error('Unable to upload document');
    } finally {
      event.target.value = '';
    }
  };

  const handleComplianceUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    category: 'MANDATORY' | 'OPTIONAL',
    index: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const objectKey = await uploadToOrganisationStorage(file, 'compliance', `compliance-${category}-${index}`);
      if (category === 'MANDATORY') {
        updateMandatoryDoc(index, { objectKey, uploaded: true });
      } else {
        updateOptionalDoc(index, { objectKey, uploaded: true });
      }
      toast.success('Document uploaded');
    } catch (error) {
      console.error('[OrganizationSettings] Compliance upload failed', error);
      toast.error('Unable to upload document');
    } finally {
      event.target.value = '';
    }
  };

  const addOptionalDoc = () => {
    setOptionalDocs((prev) => [
      ...prev,
      {
        id: `optional-${prev.length + 1}`,
        category: 'OPTIONAL',
        type: '',
        documentNumber: '',
        issuingAuthority: '',
        issueDate: '',
        expiryDate: '',
        objectKey: null,
        status: 'PENDING',
        rejectionReason: null,
        uploaded: false,
      },
    ]);
  };

  const startCreateBranch = () => {
    setBranchErrors({});
    setBranchDraft(defaultBranchDraft);
    setEditingBranchId(null);
    setShowBranchForm(true);
  };

  const startEditBranch = (branch: Branch) => {
    setBranchErrors({});
    setBranchDraft({
      name: branch.name,
      code: branch.code,
      responsiblePerson: branch.responsiblePerson ?? '',
      email: branch.email ?? '',
      phone: branch.phone ?? '',
      location: branch.location ?? '',
    });
    setEditingBranchId(branch.id);
    setShowBranchForm(true);
  };

  const handleBranchSave = async () => {
    const parsed = branchSchema.safeParse(branchDraft);
    if (!parsed.success) {
      const nextErrors = parsed.error.issues.reduce<Record<string, string>>((acc, issue) => {
        const key = issue.path.join('.') || 'form';
        acc[key] = issue.message;
        return acc;
      }, {});
      setBranchErrors(nextErrors);
      return;
    }

    try {
      if (editingBranchId) {
        const updated = await organizationApi.updateBranch(editingBranchId, parsed.data);
        setBranches((prev) => prev.map((branch) => (branch.id === updated.id ? updated : branch)));
        toast.success('Branch updated');
      } else {
        const created = await organizationApi.createBranch(parsed.data);
        setBranches((prev) => [...prev, created]);
        toast.success('Branch created');
      }
      setShowBranchForm(false);
      setEditingBranchId(null);
      setBranchDraft(defaultBranchDraft);
    } catch (error) {
      console.error('[OrganizationSettings] Branch save failed', error);
      toast.error('Unable to save branch');
    }
  };

  const isEqual = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);

  const isActiveDirty = useMemo(() => {
    switch (activeSection) {
      case 'organization-profile':
        return !isEqual(profile, initialProfile);
      case 'business-information':
        return !isEqual(businessInfo, initialBusinessInfo);
      case 'location-time-currency':
        return !isEqual(locale, initialLocale);
      case 'branding':
        return !isEqual(branding, initialBranding);
      case 'banking-settlement':
        return !isEqual(banking, initialBanking);
      case 'compliance-documents':
        return !isEqual(mandatoryDocs, initialMandatoryDocs) || !isEqual(optionalDocs, initialOptionalDocs);
      default:
        return false;
    }
  }, [
    activeSection,
    profile,
    businessInfo,
    locale,
    branding,
    banking,
    mandatoryDocs,
    optionalDocs,
    initialMandatoryDocs,
    initialOptionalDocs,
    initialProfile,
    initialBusinessInfo,
    initialLocale,
    initialBranding,
    initialBanking,
  ]);

  const saveDisabled =
    loading || isSaving || !isActiveDirty || activeSection === 'branches';

  const previewDateSource = new Date(2026, 1, 6, 10, 45);
  const previewDate = formatDatePreview(previewDateSource, locale.dateFormat);
  const previewTime = formatTimePreview(previewDateSource, locale.timeFormat);
  const previewNumber = formatNumberPreview(
    1234567.89,
    locale.numberFormat,
    locale.decimalSeparator,
    locale.thousandSeparator
  );
  const currencyFormatter = new Intl.NumberFormat('en', {
    style: 'currency',
    currency: resolveCurrencySymbol(locale.currency),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const previewCurrencyRaw = currencyFormatter.format(12480.5);
  const previewCurrency = previewCurrencyRaw
    .replace(/,/g, 'GROUP_SEP')
    .replace(/\./g, 'DEC_SEP')
    .replace(/GROUP_SEP/g, locale.thousandSeparator || ',')
    .replace(/DEC_SEP/g, locale.decimalSeparator || '.');

  const renderError = (key: string) =>
    fieldErrors[key] ? <p className="text-xs text-red-600 mt-1">{fieldErrors[key]}</p> : null;

  const renderBranchError = (key: string) =>
    branchErrors[key] ? <p className="text-xs text-red-600 mt-1">{branchErrors[key]}</p> : null;

  const renderContent = () => {
    switch (activeSection) {
      case 'organization-profile':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Organization Profile</h4>
                  <p className="text-sm text-gray-600">Update onboarding information that defines your organization.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization / Agency Name *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={profile.agencyName}
                    onChange={(event) => setProfile({ ...profile, agencyName: event.target.value })}
                  />
                  {renderError('agencyName')}
                  <p className="text-xs text-gray-500 mt-1">Used in internal dashboards and bookings.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Legal Business Name *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={profile.legalBusinessName}
                    onChange={(event) => setProfile({ ...profile, legalBusinessName: event.target.value })}
                  />
                  {renderError('legalBusinessName')}
                  <p className="text-xs text-gray-500 mt-1">Appears on contracts, invoices, and tax documents.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trade / Brand Name (optional)</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={profile.tradeName ?? ''}
                    onChange={(event) => setProfile({ ...profile, tradeName: event.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Customer-facing name shown on proposals.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization Type *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                    value={profile.organizationType}
                    onChange={(event) => setProfile({ ...profile, organizationType: event.target.value })}
                  >
                    <option>Travel Agency</option>
                    <option>Tour Operator</option>
                    <option>DMC</option>
                    <option>OTA</option>
                    <option>Corporate Travel</option>
                  </select>
                  {renderError('organizationType')}
                  <p className="text-xs text-gray-500 mt-1">Determines default workflows and compliance checks.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year of Establishment *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="number"
                    value={profile.yearOfEstablishment || ''}
                    onChange={(event) =>
                      setProfile({ ...profile, yearOfEstablishment: Number(event.target.value || 0) })
                    }
                  />
                  {renderError('yearOfEstablishment')}
                  <p className="text-xs text-gray-500 mt-1">Used for trust signals in the marketplace.</p>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Organization Description *</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[140px]"
                    value={profile.description}
                    onChange={(event) => setProfile({ ...profile, description: event.target.value })}
                  />
                  {renderError('description')}
                  <p className="text-xs text-gray-500 mt-1">Displayed in your marketplace profile and proposals.</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Primary Contact Details</h4>
                  <p className="text-sm text-gray-600">Main point of contact for onboarding and compliance updates.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={profile.primaryContactName}
                    onChange={(event) => setProfile({ ...profile, primaryContactName: event.target.value })}
                  />
                  {renderError('primaryContactName')}
                  <p className="text-xs text-gray-500 mt-1">Primary owner or operations contact.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role / Title *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={profile.primaryContactRole}
                    onChange={(event) => setProfile({ ...profile, primaryContactRole: event.target.value })}
                  />
                  {renderError('primaryContactRole')}
                  <p className="text-xs text-gray-500 mt-1">Used in compliance communications.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="email"
                    value={profile.primaryContactEmail}
                    onChange={(event) => setProfile({ ...profile, primaryContactEmail: event.target.value })}
                  />
                  {renderError('primaryContactEmail')}
                  <p className="text-xs text-gray-500 mt-1">We send approvals and reminders here.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="tel"
                    value={profile.primaryContactPhone}
                    onChange={(event) => setProfile({ ...profile, primaryContactPhone: event.target.value })}
                  />
                  {renderError('primaryContactPhone')}
                  <p className="text-xs text-gray-500 mt-1">Include country code.</p>
                </div>
              </div>
            </div>
          </>
        );
      case 'business-information':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <h4 className="text-base font-semibold text-gray-900 mb-4">Contact Information</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Official Email *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="email"
                    value={businessInfo.officialEmail}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, officialEmail: event.target.value })}
                  />
                  {renderError('officialEmail')}
                  <p className="text-xs text-gray-500 mt-1">Used for compliance notices and contracts.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="email"
                    value={businessInfo.supportEmail ?? ''}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, supportEmail: event.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Shared with customers for service inquiries.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="tel"
                    value={businessInfo.phoneNumber}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, phoneNumber: event.target.value })}
                  />
                  {renderError('phoneNumber')}
                  <p className="text-xs text-gray-500 mt-1">Primary business contact line.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="tel"
                    value={businessInfo.whatsappNumber ?? ''}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, whatsappNumber: event.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Optional messaging channel for customers.</p>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Website URL</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="url"
                    value={businessInfo.websiteUrl ?? ''}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, websiteUrl: event.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Used in marketplace and branding.</p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-semibold text-gray-900">Business Operations</h4>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Model (multi-select)</label>
                  <div className="grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
                    {['B2B', 'B2C', 'B2B2C'].map((model) => (
                      <label key={model} className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={businessInfo.businessModels.includes(model)}
                          onChange={() =>
                            setBusinessInfo({
                              ...businessInfo,
                              businessModels: toggleValue(businessInfo.businessModels, model),
                            })
                          }
                          className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                        />
                        <span>{model}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Select all that apply.</p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Services Offered</label>
                    <span className="text-xs text-gray-500 inline-flex items-center gap-1" title="Used to enable relevant modules">
                      <i className="ri-information-line"></i>
                      Used to enable relevant modules
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border border-gray-200 rounded-lg p-3">
                    {[
                      'Flights',
                      'Hotels',
                      'Transfers',
                      'Sightseeing',
                      'Visa',
                      'Insurance',
                      'Packages',
                      'Forex',
                    ].map((service) => (
                      <label key={service} className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={businessInfo.servicesOffered.includes(service)}
                          onChange={() =>
                            setBusinessInfo({
                              ...businessInfo,
                              servicesOffered: toggleValue(businessInfo.servicesOffered, service),
                            })
                          }
                          className="h-4 w-4 text-orange-600 border-gray-300 rounded"
                        />
                        <span>{service}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Revenue</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={businessInfo.revenueRange ?? ''}
                    onChange={(event) => setBusinessInfo({ ...businessInfo, revenueRange: event.target.value })}
                  />
                  <p className="text-xs text-gray-500 mt-1">Estimated annual revenue range.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Team Size</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="number"
                    value={businessInfo.teamSize ?? ''}
                    onChange={(event) =>
                      setBusinessInfo({
                        ...businessInfo,
                        teamSize: event.target.value ? Number(event.target.value) : undefined,
                      })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">Full-time equivalent headcount.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Operating Countries</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={businessInfo.operatingCountries.join(', ')}
                    onChange={(event) =>
                      setBusinessInfo({
                        ...businessInfo,
                        operatingCountries: event.target.value
                          .split(',')
                          .map((item) => item.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                  <p className="text-xs text-gray-500 mt-1">Comma-separated list.</p>
                </div>
              </div>
            </div>
          </>
        );
      case 'location-time-currency':
        return (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Address Section</h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Registered Address *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={locale.registeredAddress}
                        onChange={(event) => setLocale({ ...locale, registeredAddress: event.target.value })}
                      />
                      {renderError('registeredAddress')}
                      <p className="text-xs text-gray-500 mt-1">Official registered address for compliance.</p>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Operating Address (optional)</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={locale.operatingAddress ?? ''}
                        onChange={(event) => setLocale({ ...locale, operatingAddress: event.target.value })}
                      />
                      <p className="text-xs text-gray-500 mt-1">If different from registered address.</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={locale.city}
                        onChange={(event) => setLocale({ ...locale, city: event.target.value })}
                      />
                      {renderError('city')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State / Province *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={locale.state}
                        onChange={(event) => setLocale({ ...locale, state: event.target.value })}
                      />
                      {renderError('state')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.country}
                        onChange={(event) => setLocale({ ...locale, country: event.target.value })}
                      >
                        <option>United States</option>
                        <option>Canada</option>
                        <option>United Kingdom</option>
                        <option>Australia</option>
                      </select>
                      {renderError('country')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">ZIP / Postal Code *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={locale.postalCode}
                        onChange={(event) => setLocale({ ...locale, postalCode: event.target.value })}
                      />
                      {renderError('postalCode')}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Regional Preferences</h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Default Timezone *</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.timezone}
                        onChange={(event) => setLocale({ ...locale, timezone: event.target.value })}
                      >
                        <option>America/Los_Angeles (PT)</option>
                        <option>America/Denver (MT)</option>
                        <option>America/Chicago (CT)</option>
                        <option>America/New_York (ET)</option>
                      </select>
                      {renderError('timezone')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Default Currency *</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.currency}
                        onChange={(event) => setLocale({ ...locale, currency: event.target.value })}
                      >
                        <option>USD - US Dollar</option>
                        <option>CAD - Canadian Dollar</option>
                        <option>GBP - British Pound</option>
                        <option>EUR - Euro</option>
                      </select>
                      {renderError('currency')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Default Language</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.language ?? ''}
                        onChange={(event) => setLocale({ ...locale, language: event.target.value })}
                      >
                        <option>English (US)</option>
                        <option>English (UK)</option>
                        <option>French</option>
                        <option>Spanish</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date Format</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.dateFormat ?? ''}
                        onChange={(event) => setLocale({ ...locale, dateFormat: event.target.value })}
                      >
                        <option>MM/DD/YYYY</option>
                        <option>DD/MM/YYYY</option>
                        <option>YYYY-MM-DD</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Format</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.timeFormat ?? ''}
                        onChange={(event) => setLocale({ ...locale, timeFormat: event.target.value })}
                      >
                        <option>12h (AM/PM)</option>
                        <option>24h</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Week Starts On</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.weekStartsOn ?? ''}
                        onChange={(event) => setLocale({ ...locale, weekStartsOn: event.target.value })}
                      >
                        <option>Sunday</option>
                        <option>Monday</option>
                        <option>Saturday</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Number Format</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                        value={locale.numberFormat ?? ''}
                        onChange={(event) => setLocale({ ...locale, numberFormat: event.target.value })}
                      >
                        <option>1,234,567.89</option>
                        <option>1.234.567,89</option>
                        <option>1 234 567,89</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Decimal Separator</label>
                        <input
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="text"
                          value={locale.decimalSeparator ?? ''}
                          onChange={(event) => setLocale({ ...locale, decimalSeparator: event.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Thousand Separator</label>
                        <input
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          type="text"
                          value={locale.thousandSeparator ?? ''}
                          onChange={(event) => setLocale({ ...locale, thousandSeparator: event.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm sticky top-24">
                  <h4 className="text-base font-semibold text-gray-900 mb-4">Formatting Preview</h4>
                  <div className="space-y-4">
                    <div className="border border-gray-200 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Date</p>
                      <p className="text-sm font-semibold text-gray-900">{previewDate}</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Time</p>
                      <p className="text-sm font-semibold text-gray-900">{previewTime}</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Number</p>
                      <p className="text-sm font-semibold text-gray-900">{previewNumber}</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Currency</p>
                      <p className="text-sm font-semibold text-gray-900">{previewCurrency}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      case 'branding':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="text-base font-semibold text-gray-900 mb-4">Brand Identity</h4>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Brand Display Name</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={branding.brandDisplayName ?? ''}
                    onChange={(event) => setBranding({ ...branding, brandDisplayName: event.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Primary Domain</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={branding.primaryDomain ?? ''}
                    onChange={(event) => setBranding({ ...branding, primaryDomain: event.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="text-base font-semibold text-gray-900 mb-4">Logo & Brand Assets</h4>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Primary Logo</p>
                      <p className="text-xs text-gray-500">Square logo for dashboards and marketplace.</p>
                    </div>
                    <label className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2 cursor-pointer">
                      <i className="ri-upload-2-line text-orange-600"></i>
                      {uploadingKey === 'branding-primaryLogoObjectKey' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => handleBrandAssetUpload(event, 'primaryLogoObjectKey')}
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 border border-dashed border-gray-300 rounded-lg p-4">
                    <div className="h-12 w-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm">
                      TN
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {branding.primaryLogoObjectKey || 'No file uploaded'}
                      </p>
                      <p className="text-xs text-gray-500">Stored in MinIO object storage</p>
                    </div>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Invoice Logo</p>
                      <p className="text-xs text-gray-500">Appears on invoices and receipts.</p>
                    </div>
                    <label className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2 cursor-pointer">
                      <i className="ri-upload-2-line text-orange-600"></i>
                      {uploadingKey === 'branding-invoiceLogoObjectKey' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => handleBrandAssetUpload(event, 'invoiceLogoObjectKey')}
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 border border-dashed border-gray-300 rounded-lg p-4">
                    <div className="h-12 w-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm">
                      TN
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {branding.invoiceLogoObjectKey || 'No file uploaded'}
                      </p>
                      <p className="text-xs text-gray-500">Stored in MinIO object storage</p>
                    </div>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Email Footer Logo</p>
                      <p className="text-xs text-gray-500">Used in email templates and receipts.</p>
                    </div>
                    <label className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2 cursor-pointer">
                      <i className="ri-upload-2-line text-orange-600"></i>
                      {uploadingKey === 'branding-emailFooterLogoObjectKey' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(event) => handleBrandAssetUpload(event, 'emailFooterLogoObjectKey')}
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 border border-dashed border-gray-300 rounded-lg p-4">
                    <div className="h-12 w-12 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-semibold text-sm">
                      TN
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {branding.emailFooterLogoObjectKey || 'No file uploaded'}
                      </p>
                      <p className="text-xs text-gray-500">Stored in MinIO object storage</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-2">Primary Logo Preview</p>
                  <div className="h-20 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-orange-600 font-semibold">
                    Travnet
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-2">Invoice Logo Preview</p>
                  <div className="h-20 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-orange-600 font-semibold">
                    TN
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-2">Email Footer Logo Preview</p>
                  <div className="h-20 rounded-lg bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-orange-600 font-semibold">
                    Travnet
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="text-base font-semibold text-gray-900 mb-4">Brand Voice</h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Organization Summary</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 min-h-[120px]"
                  value={branding.organizationSummary ?? ''}
                  onChange={(event) => setBranding({ ...branding, organizationSummary: event.target.value })}
                />
              </div>
            </div>
          </>
        );
      case 'compliance-documents':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Compliance & Documents</h4>
                  <p className="text-sm text-gray-600">
                    Document types are fixed for mandatory items. Optional documents can be added as needed. Uploads support PDF/JPG.
                  </p>
                  {renderError('compliance')}
                </div>
                <span className="inline-flex items-center rounded-full bg-orange-50 text-orange-600 px-3 py-1 text-xs font-semibold">
                  2 Pending Review
                </span>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Mandatory Documents</p>
                      <p className="text-xs text-gray-500">Document type is fixed. Status is system-controlled.</p>
                    </div>
                  </div>
                  <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">Document Type</th>
                          <th className="px-4 py-3">Document Number</th>
                          <th className="px-4 py-3">Issuing Authority</th>
                          <th className="px-4 py-3">Issue Date</th>
                          <th className="px-4 py-3">Expiry Date</th>
                          <th className="px-4 py-3">Upload</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 text-gray-700">
                        {mandatoryDocs.map((doc, index) => {
                          const statusClasses =
                            doc.status === 'VERIFIED'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : doc.status === 'REJECTED'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-orange-50 text-orange-600 border-orange-200';
                          const statusLabel = doc.status.charAt(0) + doc.status.slice(1).toLowerCase();
                          return (
                            <tr key={doc.id}>
                              <td className="px-4 py-3 font-medium text-gray-900">{doc.type}</td>
                              <td className="px-4 py-3">
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                  type="text"
                                  value={doc.documentNumber ?? ''}
                                  placeholder="Enter number"
                                  onChange={(event) =>
                                    updateMandatoryDoc(index, { documentNumber: event.target.value })
                                  }
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                  type="text"
                                  value={doc.issuingAuthority ?? ''}
                                  placeholder="Issuing authority"
                                  onChange={(event) =>
                                    updateMandatoryDoc(index, { issuingAuthority: event.target.value })
                                  }
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                  type="date"
                                  value={doc.issueDate ?? ''}
                                  onChange={(event) =>
                                    updateMandatoryDoc(index, { issueDate: event.target.value })
                                  }
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                  type="date"
                                  value={doc.expiryDate ?? ''}
                                  onChange={(event) =>
                                    updateMandatoryDoc(index, { expiryDate: event.target.value })
                                  }
                                />
                                {doc.warning && <div className="text-xs text-orange-600 mt-1">{doc.warning}</div>}
                              </td>
                              <td className="px-4 py-3">
                                <label className="text-sm font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-2 cursor-pointer">
                                  {doc.uploaded ? (
                                    <>
                                      <i className="ri-checkbox-circle-line"></i>Uploaded
                                    </>
                                  ) : (
                                    <>
                                      <i className="ri-upload-2-line"></i>
                                      {uploadingKey === `compliance-MANDATORY-${index}` ? 'Uploading...' : 'Upload'}
                                    </>
                                  )}
                                  <input
                                    type="file"
                                    accept=".pdf,image/*"
                                    className="hidden"
                                    onChange={(event) => handleComplianceUpload(event, 'MANDATORY', index)}
                                  />
                                </label>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border ${statusClasses}`}
                                >
                                  {statusLabel}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Optional Documents</p>
                      <p className="text-xs text-gray-500">Add any additional documents required by your region.</p>
                    </div>
                    <button
                      type="button"
                      className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2"
                      onClick={addOptionalDoc}
                    >
                      <i className="ri-add-line text-orange-600"></i>Add Document
                    </button>
                  </div>
                  <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="min-w-full text-sm">
                      <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">Document Type</th>
                          <th className="px-4 py-3">Document Number</th>
                          <th className="px-4 py-3">Issuing Authority</th>
                          <th className="px-4 py-3">Issue Date</th>
                          <th className="px-4 py-3">Expiry Date</th>
                          <th className="px-4 py-3">Upload</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 text-gray-700">
                        {optionalDocs.map((doc, index) => (
                          <tr key={doc.id}>
                            <td className="px-4 py-3">
                              <input
                                className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                type="text"
                                value={doc.type}
                                placeholder="Enter document name"
                                onChange={(event) => updateOptionalDoc(index, { type: event.target.value })}
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                type="text"
                                value={doc.documentNumber ?? ''}
                                placeholder="Enter number"
                                onChange={(event) =>
                                  updateOptionalDoc(index, { documentNumber: event.target.value })
                                }
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                type="text"
                                value={doc.issuingAuthority ?? ''}
                                placeholder="Issuing authority"
                                onChange={(event) =>
                                  updateOptionalDoc(index, { issuingAuthority: event.target.value })
                                }
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                type="date"
                                value={doc.issueDate ?? ''}
                                onChange={(event) => updateOptionalDoc(index, { issueDate: event.target.value })}
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                type="date"
                                value={doc.expiryDate ?? ''}
                                onChange={(event) => updateOptionalDoc(index, { expiryDate: event.target.value })}
                              />
                            </td>
                            <td className="px-4 py-3">
                              <label className="text-sm font-semibold text-orange-600 hover:text-orange-700 inline-flex items-center gap-2 cursor-pointer">
                                {doc.uploaded ? (
                                  <>
                                    <i className="ri-checkbox-circle-line"></i>Uploaded
                                  </>
                                ) : (
                                  <>
                                    <i className="ri-upload-2-line"></i>
                                    {uploadingKey === `compliance-OPTIONAL-${index}` ? 'Uploading...' : 'Upload'}
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept=".pdf,image/*"
                                  className="hidden"
                                  onChange={(event) => handleComplianceUpload(event, 'OPTIONAL', index)}
                                />
                              </label>
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-full border bg-orange-50 text-orange-600 border-orange-200">
                                {doc.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      case 'banking-settlement':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Settlement Profile</h4>
                  <p className="text-sm text-gray-600">Editable only by Owner/Admin.</p>
                </div>
              </div>
              <div className="mb-4 rounded-lg border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-700">
                Used for wallet payouts, refunds, and supplier settlements.
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={banking.accountHolderName}
                    onChange={(event) => setBanking({ ...banking, accountHolderName: event.target.value })}
                  />
                  {renderError('accountHolderName')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={banking.bankName}
                    onChange={(event) => setBanking({ ...banking, bankName: event.target.value })}
                  />
                  {renderError('bankName')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Account Number / IBAN *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={banking.accountNumberMasked}
                    onChange={(event) => setBanking({ ...banking, accountNumberMasked: event.target.value })}
                  />
                  {renderError('accountNumberMasked')}
                  <p className="text-xs text-gray-500 mt-1">Masked for security.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Swift Code *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={banking.swiftCode}
                    onChange={(event) => setBanking({ ...banking, swiftCode: event.target.value })}
                  />
                  {renderError('swiftCode')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">IFSC *</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="text"
                    value={banking.ifsc}
                    onChange={(event) => setBanking({ ...banking, ifsc: event.target.value })}
                  />
                  {renderError('ifsc')}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bank Country *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                    value={banking.bankCountry}
                    onChange={(event) => setBanking({ ...banking, bankCountry: event.target.value })}
                  >
                    <option>United States</option>
                    <option>India</option>
                    <option>United Kingdom</option>
                    <option>Canada</option>
                  </select>
                  {renderError('bankCountry')}
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cancelled Cheque / Bank Statement upload</label>
                  <div className="flex items-center justify-between rounded-lg border border-dashed border-gray-300 p-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {banking.cancelledChequeObjectKey || 'Upload document'}
                      </p>
                      <p className="text-xs text-gray-500">PDF or JPG up to 5MB.</p>
                    </div>
                    <label className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2 cursor-pointer">
                      <i className="ri-upload-2-line text-orange-600"></i>
                      {uploadingKey === 'banking-cancelled-cheque' ? 'Uploading...' : 'Upload'}
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        className="hidden"
                        onChange={handleBankingDocumentUpload}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="text-base font-semibold text-gray-900 mb-4">Payout Preferences</h4>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Settlement Currency</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                    value={banking.settlementCurrency ?? ''}
                    onChange={(event) => setBanking({ ...banking, settlementCurrency: event.target.value })}
                  >
                    <option>USD</option>
                    <option>CAD</option>
                    <option>GBP</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payout Schedule</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                    value={banking.payoutSchedule ?? ''}
                    onChange={(event) => setBanking({ ...banking, payoutSchedule: event.target.value })}
                  >
                    <option>Weekly</option>
                    <option>Bi-weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Settlement Contact</label>
                  <input
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    type="email"
                    value={banking.settlementContactEmail ?? ''}
                    onChange={(event) => setBanking({ ...banking, settlementContactEmail: event.target.value })}
                  />
                  {renderError('settlementContactEmail')}
                </div>
              </div>
            </div>
          </>
        );
      case 'branches':
        return (
          <>
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-base font-semibold text-gray-900">Branch Directory</h4>
                  <p className="text-sm text-gray-600">Users only see data tied to their assigned branch.</p>
                </div>
                <button
                  type="button"
                  onClick={startCreateBranch}
                  className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50 inline-flex items-center gap-2"
                >
                  <i className="ri-add-line text-orange-600"></i>Add Branch
                </button>
              </div>
              {showBranchForm && (
                <div className="border border-gray-200 rounded-lg p-4 mb-6 bg-gray-50">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={branchDraft.name}
                        onChange={(event) => setBranchDraft({ ...branchDraft, name: event.target.value })}
                      />
                      {renderBranchError('name')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Branch Code *</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={branchDraft.code}
                        onChange={(event) => setBranchDraft({ ...branchDraft, code: event.target.value })}
                      />
                      {renderBranchError('code')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Responsible Person</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={branchDraft.responsiblePerson}
                        onChange={(event) =>
                          setBranchDraft({ ...branchDraft, responsiblePerson: event.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="email"
                        value={branchDraft.email}
                        onChange={(event) => setBranchDraft({ ...branchDraft, email: event.target.value })}
                      />
                      {renderBranchError('email')}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="tel"
                        value={branchDraft.phone}
                        onChange={(event) => setBranchDraft({ ...branchDraft, phone: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      <input
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        type="text"
                        value={branchDraft.location}
                        onChange={(event) => setBranchDraft({ ...branchDraft, location: event.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-4">
                    <button
                      type="button"
                      className="px-3 py-2 text-sm font-semibold border border-gray-200 rounded-lg hover:bg-gray-50"
                      onClick={() => {
                        setShowBranchForm(false);
                        setEditingBranchId(null);
                        setBranchDraft(defaultBranchDraft);
                        setBranchErrors({});
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="px-3 py-2 text-sm font-semibold bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                      onClick={handleBranchSave}
                    >
                      {editingBranchId ? 'Update Branch' : 'Create Branch'}
                    </button>
                  </div>
                </div>
              )}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Branch Name</th>
                      <th className="px-4 py-3">Branch Code</th>
                      <th className="px-4 py-3">Responsible Person</th>
                      <th className="px-4 py-3">Contact Details</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-gray-700">
                    {branches.map((branch) => (
                      <tr key={branch.id}>
                        <td className="px-4 py-3 font-medium text-gray-900">{branch.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{branch.code}</td>
                        <td className="px-4 py-3">{branch.responsiblePerson ?? '-'}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-700">{branch.email ?? '-'}</div>
                          <div className="text-xs text-gray-500">{branch.phone ?? '-'}</div>
                        </td>
                        <td className="px-4 py-3">{branch.location ?? '-'}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            className="text-sm text-orange-600 hover:text-orange-700"
                            onClick={() => startEditBranch(branch)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!branches.length && (
                      <tr>
                        <td className="px-4 py-6 text-sm text-gray-500" colSpan={6}>
                          No branches found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Organization Settings</h3>
          <p className="text-sm text-gray-600 mt-1">Manage onboarding details, compliance, and operational foundations.</p>
        </div>
        <div className="flex flex-col items-end gap-3 sticky top-6">
          <span className="inline-flex items-center rounded-full bg-orange-50 text-orange-600 px-3 py-1 text-xs font-semibold">
            Foundation Layer
          </span>
          <button
            type="button"
            onClick={handleSaveActiveSection}
            disabled={saveDisabled}
            className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm shadow-sm disabled:opacity-60"
          >
            <i className="ri-save-line mr-2"></i>{isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          {loading && <span className="text-xs text-gray-500">Loading settings...</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 lg:sticky lg:top-24 lg:self-start">
          <div className="bg-white border border-gray-200 rounded-lg p-2 space-y-1">
            {ORGANIZATION_TABS.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-orange-50 text-orange-600 border border-orange-200'
                      : 'text-gray-700 hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <i className={tab.icon}></i>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">{renderContent()}</div>
      </div>
    </div>
  );
};

export default OrganizationSettings;
