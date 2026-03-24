export type DashboardView = 'overview' | 'analytics' | 'transactions' | 'marketplace';

export type SystemSettings = {
  defaultDashboardView: DashboardView;
  itemsPerPage: number;
  autoSaveForms: boolean;
  showTooltips: boolean;
  analyticsTracking: boolean;
  errorReporting: boolean;
  sessionTimeoutMinutes: number;
  rememberLogin: boolean;
  enableAnimations: boolean;
  preloadData: boolean;
};

export type SettingsTabId =
  | 'general'
  | 'organization-settings'
  | 'user-management'
  | 'role-management'
  | 'master-settings'
  | 'system-settings'
  | 'notification-settings'
  | 'security-settings'
  | 'appearance'
  | 'language-region'
  | 'integrations'
  | 'advanced'
  | 'backup-restore';

export type SettingsTab = {
  id: SettingsTabId;
  label: string;
};

export type RbacPermission = {
  key: string;
  name: string;
  module?: string | null;
  description?: string | null;
};

export type RbacRoleListItem = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  permissionsCount: number;
  createdAt: string;
  updatedAt: string;
};

export type RbacRoleDetail = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  permissionKeys?: string[];
  permissions: RbacPermission[];
};

export type RbacUserListItem = {
  userId: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  gender?: string | null;
  status: "ACTIVE" | "INVITED" | "DISABLED";
  roles: Array<{ id: string; name: string }>;
  branchId?: string | null;
  branchName?: string | null;
  branchIds: string[];
  branchNames: string[];
  updatedAt: string;
};

export type OrganizationProfileSettings = {
  agencyId: string;
  agencyName: string;
  legalBusinessName: string;
  tradeName?: string | null;
  organizationType: string;
  yearOfEstablishment: number;
  description: string;
  primaryContactName: string;
  primaryContactRole: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
};

export type BusinessInformationSettings = {
  agencyId: string;
  officialEmail: string;
  supportEmail?: string | null;
  phoneNumber: string;
  whatsappNumber?: string | null;
  websiteUrl?: string | null;
  businessModels: string[];
  servicesOffered: string[];
  revenueRange?: string | null;
  teamSize?: number | null;
  operatingCountries: string[];
};

export type LocaleSettings = {
  agencyId: string;
  registeredAddress: string;
  operatingAddress?: string | null;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  timezone: string;
  currency: string;
  language?: string | null;
  dateFormat?: string | null;
  timeFormat?: string | null;
  weekStartsOn?: string | null;
  numberFormat?: string | null;
  decimalSeparator?: string | null;
  thousandSeparator?: string | null;
};

export type BrandingSettings = {
  agencyId: string;
  brandDisplayName?: string | null;
  primaryDomain?: string | null;
  primaryLogoObjectKey?: string | null;
  invoiceLogoObjectKey?: string | null;
  emailFooterLogoObjectKey?: string | null;
  organizationSummary?: string | null;
};

export type BankingSettings = {
  agencyId: string;
  accountHolderName: string;
  bankName: string;
  accountNumberMasked: string;
  swiftCode: string;
  ifsc: string;
  bankCountry: string;
  cancelledChequeObjectKey?: string | null;
  settlementCurrency?: string | null;
  payoutSchedule?: string | null;
  settlementContactEmail?: string | null;
};

export type ComplianceDocument = {
  id: string;
  category: "MANDATORY" | "OPTIONAL";
  type: string;
  documentNumber?: string | null;
  issuingAuthority?: string | null;
  issueDate?: string | null;
  expiryDate?: string | null;
  objectKey?: string | null;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason?: string | null;
};

export type Branch = {
  id: string;
  name: string;
  code: string;
  responsiblePerson?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  isActive: boolean;
};
