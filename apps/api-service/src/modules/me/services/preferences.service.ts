import { Injectable } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { UpdatePreferencesInput } from "../dtos/update-preferences.schema";
import { MeUserService } from "./me-user.service";

@Injectable()
export class PreferencesService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly meUserService: MeUserService
  ) {}

  async getPreferences(user: KeycloakUser) {
    const dbUser = await this.meUserService.getUserOrThrow(user);

    return this.prisma.userPreferences.upsert({
      where: { agencyId_keycloakSub: { agencyId: dbUser.agencyId, keycloakSub: user.sub } },
      update: {},
      create: {
        agencyId: dbUser.agencyId,
        keycloakSub: user.sub,
      },
    });
  }

  async updatePreferences(user: KeycloakUser, input: UpdatePreferencesInput) {
    const dbUser = await this.meUserService.getUserOrThrow(user);

    return this.prisma.userPreferences.upsert({
      where: { agencyId_keycloakSub: { agencyId: dbUser.agencyId, keycloakSub: user.sub } },
      update: {
        ...(input.theme ? { theme: input.theme } : {}),
        ...(input.language ? { language: input.language } : {}),
        ...(input.region ? { region: input.region } : {}),
        ...(input.timezone ? { timezone: input.timezone } : {}),
        ...(input.density ? { density: input.density } : {}),
      },
      create: {
        agencyId: dbUser.agencyId,
        keycloakSub: user.sub,
        ...(input.theme ? { theme: input.theme } : {}),
        ...(input.language ? { language: input.language } : {}),
        ...(input.region ? { region: input.region } : {}),
        ...(input.timezone ? { timezone: input.timezone } : {}),
        ...(input.density ? { density: input.density } : {}),
      },
    });
  }
}
