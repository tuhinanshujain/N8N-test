import { BadRequestException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";
import {
  DEFAULT_GENERAL_SETTINGS,
  GeneralSettings,
  GeneralSettingsInput,
  generalSettingsInputSchema,
  normalizeGeneralSettings,
} from "./dto/general-settings.schema";

@Injectable()
export class GeneralSettingsService {
  private readonly logger = new Logger(GeneralSettingsService.name);

  constructor(private readonly prisma: EnquiryPrismaService) {}

  async getAgencyIdForUser(user: KeycloakUser): Promise<string> {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      select: { agencyId: true },
    });
    if (!dbUser) {
      throw new NotFoundException("User not found");
    }
    return dbUser.agencyId;
  }

  async getGeneralSettings(agencyId: string): Promise<GeneralSettings> {
    const prisma = this.prisma as any;
    const existing = await prisma.agencyGeneralSettings.findUnique({
      where: { agencyId },
    });
    if (!existing) {
      return DEFAULT_GENERAL_SETTINGS;
    }
    return normalizeGeneralSettings(this.toSettingsValues(existing));
  }

  async updateGeneralSettings(agencyId: string, input: GeneralSettingsInput): Promise<GeneralSettings> {
    const parsed = this.parseInput(input);

    return this.prisma.$transaction(async (tx) => {
      const txPrisma = tx as any;
      const existing = await txPrisma.agencyGeneralSettings.findUnique({
        where: { agencyId },
      });
      const next = normalizeGeneralSettings(this.toSettingsValues(existing), parsed);
      const data = {
        defaultDashboardView: next.defaultDashboardView,
        itemsPerPage: next.itemsPerPage,
        autoSaveForms: next.autoSaveForms,
        showTooltips: next.showTooltips,
        analyticsTracking: next.analyticsTracking,
        errorReporting: next.errorReporting,
        rememberLogin: next.rememberLogin,
        enableAnimations: next.enableAnimations,
        preloadData: next.preloadData,
      };

      await txPrisma.agencyGeneralSettings.upsert({
        where: { agencyId },
        update: data,
        create: { agencyId, ...data },
      });

      this.logger.log(`General settings updated for agency ${agencyId}`);
      return next;
    });
  }

  async resetGeneralSettings(agencyId: string): Promise<GeneralSettings> {
    const prisma = this.prisma as any;
    await prisma.agencyGeneralSettings.deleteMany({
      where: { agencyId },
    });
    this.logger.log(`General settings reset for agency ${agencyId}`);
    return DEFAULT_GENERAL_SETTINGS;
  }

  private parseInput(input: GeneralSettingsInput): GeneralSettingsInput {
    const result = generalSettingsInputSchema.safeParse(input);
    if (!result.success) {
      throw new BadRequestException(result.error.flatten());
    }
    return result.data;
  }

  private toSettingsValues(
    existing: {
      defaultDashboardView?: string | null;
      itemsPerPage?: number | null;
      autoSaveForms?: boolean | null;
      showTooltips?: boolean | null;
      analyticsTracking?: boolean | null;
      errorReporting?: boolean | null;
      rememberLogin?: boolean | null;
      enableAnimations?: boolean | null;
      preloadData?: boolean | null;
    } | null
  ): Partial<GeneralSettings> {
    if (!existing) {
      return {};
    }
    return {
      defaultDashboardView: existing.defaultDashboardView ?? undefined,
      itemsPerPage: existing.itemsPerPage ?? undefined,
      autoSaveForms: existing.autoSaveForms ?? undefined,
      showTooltips: existing.showTooltips ?? undefined,
      analyticsTracking: existing.analyticsTracking ?? undefined,
      errorReporting: existing.errorReporting ?? undefined,
      rememberLogin: existing.rememberLogin ?? undefined,
      enableAnimations: existing.enableAnimations ?? undefined,
      preloadData: existing.preloadData ?? undefined,
    };
  }
}
