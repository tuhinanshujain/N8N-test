import { BadRequestException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EnquiryPrismaService } from "../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";
import { OrganisationMinioService } from "../../../../common/storage/organisation-minio.service";
import {
  OrganizationProfileInput,
  organizationProfileSchema,
} from "./dto/organization-profile.schema";
import {
  BusinessInformationInput,
  businessInformationSchema,
} from "./dto/business-information.schema";
import { BrandingSettingsInput, brandingSettingsSchema } from "./dto/branding-settings.schema";
import { LocaleSettingsInput, localeSettingsSchema } from "./dto/locale-settings.schema";
import { BankingSettingsInput, bankingSettingsSchema } from "./dto/banking-settings.schema";
import {
  ComplianceDocumentInput,
  OptionalComplianceDocumentInput,
  complianceDocumentSchema,
  optionalComplianceDocumentSchema,
} from "./dto/compliance.schema";
import { CreateBranchInput, UpdateBranchInput, createBranchSchema, updateBranchSchema } from "./dto/branch.schema";

const MANDATORY_COMPLIANCE_DOCS = [
  "Business Registration Certificate",
  "Trade License",
  "GST/VAT/Tax Certificate",
  "PAN/EIN/Tax ID",
];

@Injectable()
export class OrganizationSettingsService {
  private readonly logger = new Logger(OrganizationSettingsService.name);

  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly organisationMinio: OrganisationMinioService
  ) {}

  private async getContext(user: KeycloakUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });
    if (!dbUser) {
      throw new NotFoundException("User not found");
    }
    const onboarding = await this.prisma.agencyOnboarding.findUnique({
      where: { agencyId: dbUser.agencyId },
    });

    return { dbUser, agency: dbUser.agency, onboarding };
  }

  private logAudit(agencyId: string, actorUserId: string | null, type: string, metadata?: Record<string, unknown>) {
    return this.prisma.auditEvent.create({
      data: {
        agencyId,
        actorUserId,
        type,
        metadata: metadata ? (metadata as Prisma.InputJsonValue) : undefined,
      },
    });
  }

  private parseInput<T>(schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false; error: any } }, input: unknown): T {
    const result = schema.safeParse(input);
    if (result.success === false) {
      throw new BadRequestException(result.error.flatten());
    }
    return result.data;
  }

  async getOrganizationProfile(user: KeycloakUser) {
    const { dbUser, agency, onboarding } = await this.getContext(user);
    const existing = await this.prisma.agencyOrganizationProfile.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    if (existing) {
      return existing;
    }

    return {
      agencyId: dbUser.agencyId,
      agencyName: onboarding?.agencyName ?? agency?.name ?? "",
      legalBusinessName: onboarding?.agencyName ?? agency?.name ?? "",
      tradeName: onboarding?.tagline ?? null,
      organizationType: "",
      yearOfEstablishment: new Date().getFullYear(),
      description: "",
      primaryContactName: onboarding?.primaryContactName ?? dbUser.name ?? "",
      primaryContactRole: "",
      primaryContactEmail: onboarding?.primaryContactEmail ?? dbUser.email ?? "",
      primaryContactPhone: onboarding?.primaryContactPhone ?? dbUser.phone ?? "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateOrganizationProfile(user: KeycloakUser, input: OrganizationProfileInput) {
    const parsed = this.parseInput(organizationProfileSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyOrganizationProfile.upsert({
      where: { agencyId: dbUser.agencyId },
      update: parsed,
      create: {
        agencyName: parsed.agencyName ?? "",
        legalBusinessName: parsed.legalBusinessName ?? "",
        tradeName: parsed.tradeName,
        organizationType: parsed.organizationType ?? "",
        yearOfEstablishment: parsed.yearOfEstablishment ?? new Date().getFullYear(),
        description: parsed.description ?? "",
        primaryContactName: parsed.primaryContactName ?? "",
        primaryContactRole: parsed.primaryContactRole ?? "",
        primaryContactEmail: parsed.primaryContactEmail ?? "",
        primaryContactPhone: parsed.primaryContactPhone ?? "",
        agency: {
          connect: { id: dbUser.agencyId },
        },
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_PROFILE_UPDATED", { agencyId: dbUser.agencyId });
    return saved;
  }

  async getBusinessInformation(user: KeycloakUser) {
    const { dbUser, agency, onboarding } = await this.getContext(user);
    const existing = await this.prisma.agencyBusinessInformation.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    if (existing) {
      return existing;
    }

    return {
      agencyId: dbUser.agencyId,
      officialEmail: onboarding?.supportEmail ?? agency?.email ?? dbUser.email ?? "",
      supportEmail: onboarding?.supportEmail ?? agency?.email ?? null,
      phoneNumber: agency?.phone ?? dbUser.phone ?? "",
      whatsappNumber: null,
      websiteUrl: null,
      businessModels: [],
      servicesOffered: onboarding?.servicesOffered ?? [],
      revenueRange: null,
      teamSize: null,
      operatingCountries: onboarding?.regionsServed ?? [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateBusinessInformation(user: KeycloakUser, input: BusinessInformationInput) {
    const parsed = this.parseInput(businessInformationSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyBusinessInformation.upsert({
      where: { agencyId: dbUser.agencyId },
      update: parsed,
      create: {
        officialEmail: parsed.officialEmail ?? "",
        supportEmail: parsed.supportEmail,
        phoneNumber: parsed.phoneNumber ?? "",
        whatsappNumber: parsed.whatsappNumber,
        websiteUrl: parsed.websiteUrl,
        businessModels: parsed.businessModels ?? [],
        servicesOffered: parsed.servicesOffered ?? [],
        revenueRange: parsed.revenueRange,
        teamSize: parsed.teamSize,
        operatingCountries: parsed.operatingCountries ?? [],
        agency: {
          connect: { id: dbUser.agencyId },
        },
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BUSINESS_INFO_UPDATED", { agencyId: dbUser.agencyId });
    return saved;
  }

  async getLocaleSettings(user: KeycloakUser) {
    const { dbUser, onboarding } = await this.getContext(user);
    const existing = await this.prisma.agencyLocaleSettings.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    if (existing) {
      return existing;
    }

    const registeredAddress = [onboarding?.addressLine1, onboarding?.addressLine2]
      .filter(Boolean)
      .join(", ");

    return {
      agencyId: dbUser.agencyId,
      registeredAddress: registeredAddress || "",
      operatingAddress: null,
      city: onboarding?.city ?? "",
      state: onboarding?.state ?? "",
      country: onboarding?.country ?? "",
      postalCode: onboarding?.pincode ?? "",
      timezone: onboarding?.timezone ?? "",
      currency: onboarding?.currency ?? "",
      language: null,
      dateFormat: null,
      timeFormat: null,
      weekStartsOn: null,
      numberFormat: null,
      decimalSeparator: null,
      thousandSeparator: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateLocaleSettings(user: KeycloakUser, input: LocaleSettingsInput) {
    const parsed = this.parseInput(localeSettingsSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyLocaleSettings.upsert({
      where: { agencyId: dbUser.agencyId },
      update: parsed,
      create: {
        registeredAddress: parsed.registeredAddress ?? "",
        operatingAddress: parsed.operatingAddress,
        city: parsed.city ?? "",
        state: parsed.state ?? "",
        country: parsed.country ?? "",
        postalCode: parsed.postalCode ?? "",
        timezone: parsed.timezone ?? "",
        currency: parsed.currency ?? "",
        language: parsed.language,
        dateFormat: parsed.dateFormat,
        timeFormat: parsed.timeFormat,
        weekStartsOn: parsed.weekStartsOn,
        numberFormat: parsed.numberFormat,
        decimalSeparator: parsed.decimalSeparator,
        thousandSeparator: parsed.thousandSeparator,
        agency: {
          connect: { id: dbUser.agencyId },
        },
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_LOCALE_UPDATED", { agencyId: dbUser.agencyId });
    return saved;
  }

  async getBrandingSettings(user: KeycloakUser) {
    const { dbUser, onboarding } = await this.getContext(user);
    const existing = await this.prisma.agencyBrandingSettings.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    if (existing) {
      return existing;
    }

    return {
      agencyId: dbUser.agencyId,
      brandDisplayName: onboarding?.agencyName ?? null,
      primaryDomain: null,
      primaryLogoObjectKey: null,
      invoiceLogoObjectKey: null,
      emailFooterLogoObjectKey: null,
      organizationSummary: onboarding?.tagline ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateBrandingSettings(user: KeycloakUser, input: BrandingSettingsInput) {
    const parsed = this.parseInput(brandingSettingsSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyBrandingSettings.upsert({
      where: { agencyId: dbUser.agencyId },
      update: parsed,
      create: { agencyId: dbUser.agencyId, ...parsed },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BRANDING_UPDATED", { agencyId: dbUser.agencyId });
    return saved;
  }

  async getBankingSettings(user: KeycloakUser) {
    const { dbUser } = await this.getContext(user);
    const existing = await this.prisma.agencyBankingSettings.findUnique({
      where: { agencyId: dbUser.agencyId },
    });
    if (existing) {
      return existing;
    }

    return {
      agencyId: dbUser.agencyId,
      accountHolderName: "",
      bankName: "",
      accountNumberMasked: "",
      swiftCode: "",
      ifsc: "",
      bankCountry: "",
      cancelledChequeObjectKey: null,
      settlementCurrency: null,
      payoutSchedule: null,
      settlementContactEmail: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async updateBankingSettings(user: KeycloakUser, input: BankingSettingsInput) {
    const parsed = this.parseInput(bankingSettingsSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyBankingSettings.upsert({
      where: { agencyId: dbUser.agencyId },
      update: parsed,
      create: {
        accountHolderName: parsed.accountHolderName ?? "",
        bankName: parsed.bankName ?? "",
        accountNumberMasked: parsed.accountNumberMasked ?? "",
        swiftCode: parsed.swiftCode ?? "",
        ifsc: parsed.ifsc ?? "",
        bankCountry: parsed.bankCountry ?? "",
        cancelledChequeObjectKey: parsed.cancelledChequeObjectKey,
        settlementCurrency: parsed.settlementCurrency,
        payoutSchedule: parsed.payoutSchedule,
        settlementContactEmail: parsed.settlementContactEmail,
        agency: {
          connect: { id: dbUser.agencyId },
        },
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BANKING_UPDATED", { agencyId: dbUser.agencyId });
    return saved;
  }

  private async ensureMandatoryComplianceDocuments(agencyId: string) {
    await Promise.all(
      MANDATORY_COMPLIANCE_DOCS.map((type) =>
        this.prisma.agencyComplianceDocument.upsert({
          where: { agencyId_category_type: { agencyId, category: "MANDATORY", type } },
          update: {},
          create: {
            agencyId,
            category: "MANDATORY",
            type,
            status: "PENDING",
          },
        })
      )
    );
  }

  async getComplianceDocuments(user: KeycloakUser) {
    const { dbUser } = await this.getContext(user);
    await this.ensureMandatoryComplianceDocuments(dbUser.agencyId);
    const docs = await this.prisma.agencyComplianceDocument.findMany({
      where: { agencyId: dbUser.agencyId },
      orderBy: [{ category: "asc" }, { type: "asc" }],
    });

    return docs.sort((a, b) => {
      if (a.category === b.category) return a.type.localeCompare(b.type);
      return a.category === "MANDATORY" ? -1 : 1;
    });
  }

  async upsertComplianceDocument(user: KeycloakUser, input: ComplianceDocumentInput) {
    const parsed = this.parseInput(complianceDocumentSchema, input);
    const { dbUser } = await this.getContext(user);

    const saved = await this.prisma.agencyComplianceDocument.upsert({
      where: {
        agencyId_category_type: {
          agencyId: dbUser.agencyId,
          category: parsed.category,
          type: parsed.type,
        },
      },
      update: {
        documentNumber: parsed.documentNumber,
        issuingAuthority: parsed.issuingAuthority,
        issueDate: parsed.issueDate ? new Date(parsed.issueDate) : undefined,
        expiryDate: parsed.expiryDate ? new Date(parsed.expiryDate) : undefined,
        objectKey: parsed.objectKey,
        status: parsed.status ?? "PENDING",
        rejectionReason: parsed.rejectionReason,
      },
      create: {
        agencyId: dbUser.agencyId,
        category: parsed.category,
        type: parsed.type,
        documentNumber: parsed.documentNumber,
        issuingAuthority: parsed.issuingAuthority,
        issueDate: parsed.issueDate ? new Date(parsed.issueDate) : undefined,
        expiryDate: parsed.expiryDate ? new Date(parsed.expiryDate) : undefined,
        objectKey: parsed.objectKey,
        status: parsed.status ?? "PENDING",
        rejectionReason: parsed.rejectionReason,
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_COMPLIANCE_UPDATED", {
      agencyId: dbUser.agencyId,
      type: parsed.type,
    });

    return saved;
  }

  async addOptionalComplianceDocument(user: KeycloakUser, input: OptionalComplianceDocumentInput) {
    const parsed = this.parseInput(optionalComplianceDocumentSchema, input);
    const { dbUser } = await this.getContext(user);

    const created = await this.prisma.agencyComplianceDocument.create({
      data: {
        agencyId: dbUser.agencyId,
        category: "OPTIONAL",
        type: parsed.type,
        documentNumber: parsed.documentNumber,
        issuingAuthority: parsed.issuingAuthority,
        issueDate: parsed.issueDate ? new Date(parsed.issueDate) : undefined,
        expiryDate: parsed.expiryDate ? new Date(parsed.expiryDate) : undefined,
        objectKey: parsed.objectKey,
        status: parsed.status ?? "PENDING",
        rejectionReason: parsed.rejectionReason,
      },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_COMPLIANCE_UPDATED", {
      agencyId: dbUser.agencyId,
      type: parsed.type,
      category: "OPTIONAL",
    });

    return created;
  }

  async deleteOptionalComplianceDocument(user: KeycloakUser, id: string) {
    const { dbUser } = await this.getContext(user);
    const existing = await this.prisma.agencyComplianceDocument.findFirst({
      where: { id, agencyId: dbUser.agencyId },
    });
    if (!existing) {
      throw new NotFoundException("Document not found");
    }
    if (existing.category !== "OPTIONAL") {
      throw new BadRequestException("Only optional documents can be deleted");
    }

    await this.prisma.agencyComplianceDocument.delete({ where: { id } });
    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_COMPLIANCE_UPDATED", {
      agencyId: dbUser.agencyId,
      type: existing.type,
      category: "OPTIONAL",
      action: "DELETE",
    });

    return true;
  }

  async listBranches(user: KeycloakUser) {
    const { dbUser } = await this.getContext(user);
    return this.prisma.agencyBranch.findMany({
      where: { agencyId: dbUser.agencyId },
      orderBy: { createdAt: "desc" },
    });
  }

  async createBranch(user: KeycloakUser, input: CreateBranchInput) {
    const parsed = this.parseInput(createBranchSchema, input);
    const { dbUser } = await this.getContext(user);

    try {
      const created = await this.prisma.agencyBranch.create({
        data: {
          agencyId: dbUser.agencyId,
          name: parsed.name,
          code: parsed.code,
          responsiblePerson: parsed.responsiblePerson,
          email: parsed.email,
          phone: parsed.phone,
          location: parsed.location,
          isActive: true,
        },
      });

      await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BRANCH_CREATED", {
        agencyId: dbUser.agencyId,
        branchId: created.id,
      });

      return created;
    } catch (error: any) {
      if (error?.code === "P2002") {
        throw new BadRequestException("Branch code already exists");
      }
      throw error;
    }
  }

  async updateBranch(user: KeycloakUser, id: string, input: UpdateBranchInput) {
    const parsed = this.parseInput(updateBranchSchema, input);
    const { dbUser } = await this.getContext(user);

    const existing = await this.prisma.agencyBranch.findFirst({
      where: { id, agencyId: dbUser.agencyId },
    });
    if (!existing) {
      throw new NotFoundException("Branch not found");
    }

    try {
      const updated = await this.prisma.agencyBranch.update({
        where: { id: existing.id },
        data: {
          name: parsed.name ?? existing.name,
          code: parsed.code ?? existing.code,
          responsiblePerson: parsed.responsiblePerson ?? existing.responsiblePerson,
          email: parsed.email ?? existing.email,
          phone: parsed.phone ?? existing.phone,
          location: parsed.location ?? existing.location,
          isActive: parsed.isActive ?? existing.isActive,
        },
      });

      await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BRANCH_UPDATED", {
        agencyId: dbUser.agencyId,
        branchId: updated.id,
      });

      return updated;
    } catch (error: any) {
      if (error?.code === "P2002") {
        throw new BadRequestException("Branch code already exists");
      }
      throw error;
    }
  }

  async disableBranch(user: KeycloakUser, id: string) {
    const { dbUser } = await this.getContext(user);
    const existing = await this.prisma.agencyBranch.findFirst({
      where: { id, agencyId: dbUser.agencyId },
    });
    if (!existing) {
      throw new NotFoundException("Branch not found");
    }

    const updated = await this.prisma.agencyBranch.update({
      where: { id: existing.id },
      data: { isActive: false },
    });

    await this.logAudit(dbUser.agencyId, dbUser.id, "ORG_BRANCH_DISABLED", {
      agencyId: dbUser.agencyId,
      branchId: updated.id,
    });

    return updated;
  }

  async presignUpload(user: KeycloakUser, input: { folder: string; filename: string; contentType?: string }) {
    const { dbUser } = await this.getContext(user);
    return this.organisationMinio.presignPutObject(dbUser.agencyId, input.folder, input.filename, input.contentType);
  }

  async presignView(user: KeycloakUser, objectKey: string) {
    await this.getContext(user);
    return this.organisationMinio.presignGetObject(objectKey);
  }
}
