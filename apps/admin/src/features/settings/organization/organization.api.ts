import { adminApi } from "../../../api/adminApi";
import type {
  BankingSettings,
  BrandingSettings,
  Branch,
  BusinessInformationSettings,
  ComplianceDocument,
  LocaleSettings,
  OrganizationProfileSettings,
} from "../settings.types";

export type OrganizationSettingsPayload = {
  profile?: OrganizationProfileSettings | null;
  businessInformation?: BusinessInformationSettings | null;
  locale?: LocaleSettings | null;
  branding?: BrandingSettings | null;
  banking?: BankingSettings | null;
  complianceDocuments?: ComplianceDocument[];
  branches?: Branch[];
};

type PresignUploadInput = {
  folder: string;
  filename: string;
  contentType: string;
};

type PresignUploadResponse = {
  objectKey: string;
  url: string;
  expiresIn: number;
  headers?: Record<string, string>;
};

export const organizationApi = {
  async getOrganizationSettings(): Promise<OrganizationSettingsPayload> {
    const [
      profileRes,
      businessRes,
      localeRes,
      brandingRes,
      bankingRes,
      complianceRes,
      branchesRes,
    ] = await Promise.all([
      adminApi.query<{ organizationProfile: OrganizationProfileSettings }>("OrganizationProfile"),
      adminApi.query<{ businessInformation: BusinessInformationSettings }>("BusinessInformation"),
      adminApi.query<{ localeSettings: LocaleSettings }>("LocaleSettings"),
      adminApi.query<{ brandingSettings: BrandingSettings }>("BrandingSettings"),
      adminApi.query<{ bankingSettings: BankingSettings }>("BankingSettings"),
      adminApi.query<{ complianceDocuments: ComplianceDocument[] }>("ComplianceDocuments"),
      adminApi.query<{ branches: Branch[] }>("Branches"),
    ]);

    return {
      profile: profileRes.organizationProfile ?? (profileRes as any),
      businessInformation: businessRes.businessInformation ?? (businessRes as any),
      locale: localeRes.localeSettings ?? (localeRes as any),
      branding: brandingRes.brandingSettings ?? (brandingRes as any),
      banking: bankingRes.bankingSettings ?? (bankingRes as any),
      complianceDocuments: complianceRes.complianceDocuments ?? (complianceRes as any) ?? [],
      branches: branchesRes.branches ?? (branchesRes as any),
    };
  },

  async saveOrganizationProfile(input: OrganizationProfileSettings) {
    const res = await adminApi.mutate<{ updateOrganizationProfile: OrganizationProfileSettings }>(
      "UpdateOrganizationProfile",
      { input }
    );
    return res.updateOrganizationProfile ?? (res as any);
  },

  async saveBusinessInformation(input: BusinessInformationSettings) {
    const res = await adminApi.mutate<{ updateBusinessInformation: BusinessInformationSettings }>(
      "UpdateBusinessInformation",
      { input }
    );
    return res.updateBusinessInformation ?? (res as any);
  },

  async saveLocaleSettings(input: LocaleSettings) {
    const res = await adminApi.mutate<{ updateLocaleSettings: LocaleSettings }>("UpdateLocaleSettings", { input });
    return res.updateLocaleSettings ?? (res as any);
  },

  async saveBrandingSettings(input: BrandingSettings) {
    const res = await adminApi.mutate<{ updateBrandingSettings: BrandingSettings }>("UpdateBrandingSettings", { input });
    return res.updateBrandingSettings ?? (res as any);
  },

  async saveBankingSettings(input: BankingSettings) {
    const res = await adminApi.mutate<{ updateBankingSettings: BankingSettings }>("UpdateBankingSettings", { input });
    return res.updateBankingSettings ?? (res as any);
  },

  async listComplianceDocuments() {
    const res = await adminApi.query<{ complianceDocuments: ComplianceDocument[] }>("ComplianceDocuments");
    return res.complianceDocuments ?? (res as any) ?? [];
  },

  async upsertComplianceDocument(input: Omit<ComplianceDocument, "id">) {
    const res = await adminApi.mutate<{ upsertComplianceDocument: ComplianceDocument }>(
      "UpsertComplianceDocument",
      { input }
    );
    return res.upsertComplianceDocument ?? (res as any);
  },

  async presignOrganisationUpload(input: PresignUploadInput) {
    const res = await adminApi.mutate<{ organisationPresignUpload: PresignUploadResponse }>(
      "OrganisationPresignUpload",
      { input }
    );
    return res.organisationPresignUpload ?? (res as any);
  },

  async uploadFileToPresignedUrl(file: File, presign: PresignUploadResponse) {
    const response = await fetch(presign.url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        ...(presign.headers ?? {}),
      },
      body: file,
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    return presign.objectKey;
  },

  async listBranches() {
    const res = await adminApi.query<{ branches: Branch[] }>("Branches");
    return res.branches ?? (res as any);
  },

  async createBranch(input: Omit<Branch, "id" | "isActive">) {
    const res = await adminApi.mutate<{ createBranch: Branch }>("CreateBranch", { input });
    return res.createBranch ?? (res as any);
  },

  async updateBranch(id: string, input: Partial<Omit<Branch, "id" | "isActive">>) {
    const res = await adminApi.mutate<{ updateBranch: Branch }>("UpdateBranch", { id, input });
    return res.updateBranch ?? (res as any);
  },
};
