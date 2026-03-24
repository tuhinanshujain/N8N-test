import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { Step1Input } from "./dto/step1.schema";
import { Step2Input } from "./dto/step2.schema";
import { Step3Input } from "./dto/step3.schema";
import { Step4Input } from "./dto/step4.schema";
import { EncryptionService } from "../../../common/crypto/encryption.service";

const getCurrentStep = (status: {
  step1: boolean;
  step2: boolean;
  step3: boolean;
  step4: boolean;
}) => {
  if (!status.step1) return 1;
  if (!status.step2) return 2;
  if (!status.step3) return 3;
  if (!status.step4) return 4;
  return 4;
};

@Injectable()
export class AdminOnboardingService {
  private readonly encryption = new EncryptionService();

  constructor(private readonly prisma: EnquiryPrismaService) {}

  private async getUserAgency(user: KeycloakUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });

    if (!dbUser) {
      if (user.email) {
        const emailMatch = await this.prisma.user.findFirst({
          where: { email: user.email },
          include: { agency: true },
        });
        if (emailMatch) {
          const updated = await this.prisma.user.update({
            where: { id: emailMatch.id },
            data: { keycloakSub: user.sub },
            include: { agency: true },
          });
          return updated;
        }
      }
      throw new UnauthorizedException("User mapping not found");
    }

    return dbUser;
  }

  private async getOrCreateOnboarding(agencyId: string) {
    const existing = await this.prisma.agencyOnboarding.findUnique({
      where: { agencyId },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.agencyOnboarding.create({
      data: {
        agencyId,
      },
    });
  }

  private buildSummary(record: any) {
    const stepStatus = {
      step1: Boolean(record.step1CompletedAt),
      step2: Boolean(record.step2CompletedAt),
      step3: Boolean(record.step3CompletedAt),
      step4: Boolean(record.step4CompletedAt),
    };

    const currentStep = getCurrentStep(stepStatus);

    return {
      agencyId: record.agencyId,
      completed: Boolean(record.completedAt),
      currentStep,
      stepStatus,
      data: {
        agencyProfile: {
          agencyName: record.agencyName,
          registrationNumber: record.registrationNumber,
          tagline: record.tagline,
          servicesOffered: record.servicesOffered,
          regionsServed: record.regionsServed,
          regionsAll: record.regionsAll,
          languagesSupported: record.languagesSupported,
          domain: record.domain,
          timezone: record.timezone,
          currency: record.currency,
          addressLine1: record.addressLine1,
          addressLine2: record.addressLine2,
          city: record.city,
          state: record.state,
          country: record.country,
          pincode: record.pincode,
          logoUrl: record.logoUrl,
        },
        contact: {
          primaryContactName: record.primaryContactName,
          primaryContactEmail: record.primaryContactEmail,
          primaryContactPhone: record.primaryContactPhone,
          supportEmail: record.supportEmail,
          brandColor: record.brandColor,
          brandLogoUrl: record.brandLogoUrl,
          invoicePrefix: record.invoicePrefix,
        },
        preferences: {
          defaultMarkupType: record.defaultMarkupType,
          defaultMarkupValue: record.defaultMarkupValue,
          quotationValidityDays: record.quotationValidityDays,
          enableWhatsAppLeadCapture: record.enableWhatsAppLeadCapture,
          enableEmailNotifications: record.enableEmailNotifications,
        },
        integrations: {
          whatsappProvider: record.whatsappProvider,
          whatsappPhoneNumberId: record.whatsappPhoneNumberId,
          smtpHost: record.smtpHost,
          smtpPort: record.smtpPort,
          smtpUser: record.smtpUser,
          paymentProvider: record.paymentProvider,
          paymentKeyId: record.paymentKeyId,
          ...(record.integrationsMeta || {}),
        },
      },
    };
  }

  async getOnboarding(user: KeycloakUser) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);
    return this.buildSummary(record);
  }

  async updateStep1(user: KeycloakUser, input: Step1Input) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);

    try {
      await this.prisma.agency.update({
        where: { id: dbUser.agencyId },
        data: {
          name: input.agencyName,
          domain: input.domain,
        },
      });

      const updated = await this.prisma.agencyOnboarding.update({
        where: { id: record.id },
        data: {
          ...input,
          step1CompletedAt: new Date(),
        },
      });

      return this.buildSummary(updated);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("Domain already in use");
      }
      throw error;
    }
  }

  async updateStep2(user: KeycloakUser, input: Step2Input) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);

    const updated = await this.prisma.agencyOnboarding.update({
      where: { id: record.id },
      data: {
        ...input,
        step2CompletedAt: new Date(),
      },
    });

    return this.buildSummary(updated);
  }

  async updateStep3(user: KeycloakUser, input: Step3Input) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);

    const updated = await this.prisma.agencyOnboarding.update({
      where: { id: record.id },
      data: {
        ...input,
        step3CompletedAt: new Date(),
      },
    });

    return this.buildSummary(updated);
  }

  async updateStep4(user: KeycloakUser, input: Step4Input) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);

    const secrets = {
      whatsappAccessToken: input.whatsappAccessToken,
      smtpPassword: input.smtpPassword,
      paymentKeySecret: input.paymentKeySecret,
    };

    const hasSecrets = Object.values(secrets).some((value) => typeof value === "string" && value.length > 0);

    const encryptedPayload = hasSecrets ? this.encryption.encryptJson(secrets) : record.integrationsEncrypted;

    const existingIntegrationsMeta = (record.integrationsMeta ?? {}) as Record<string, unknown>;
    const integrationsMeta = {
      hasWhatsappAccessToken:
        Boolean(input.whatsappAccessToken) || Boolean(existingIntegrationsMeta["hasWhatsappAccessToken"]),
      hasSmtpPassword: Boolean(input.smtpPassword) || Boolean(existingIntegrationsMeta["hasSmtpPassword"]),
      hasPaymentKeySecret: Boolean(input.paymentKeySecret) || Boolean(existingIntegrationsMeta["hasPaymentKeySecret"]),
    };

    const updated = await this.prisma.agencyOnboarding.update({
      where: { id: record.id },
      data: {
        whatsappProvider: input.whatsappProvider,
        whatsappPhoneNumberId: input.whatsappPhoneNumberId,
        smtpHost: input.smtpHost,
        smtpPort: input.smtpPort,
        smtpUser: input.smtpUser,
        paymentProvider: input.paymentProvider,
        paymentKeyId: input.paymentKeyId,
        integrationsEncrypted: encryptedPayload,
        integrationsMeta,
        step4CompletedAt: new Date(),
      },
    });

    return this.buildSummary(updated);
  }

  async complete(user: KeycloakUser) {
    const dbUser = await this.getUserAgency(user);
    const record = await this.getOrCreateOnboarding(dbUser.agencyId);

    if (!record.step1CompletedAt || !record.step2CompletedAt || !record.step3CompletedAt || !record.step4CompletedAt) {
      throw new NotFoundException("All onboarding steps must be completed");
    }

    const completedAt = new Date();
    await this.prisma.$transaction(async (tx) => {
      await tx.agencyOnboarding.update({
        where: { id: record.id },
        data: {
          completedAt,
        },
      });

      await tx.agency.update({
        where: { id: dbUser.agencyId },
        data: {
          onboardingStatus: "COMPLETED",
          onboardingCompletedAt: completedAt,
        },
      });
    });

    return { completed: true };
  }
}
