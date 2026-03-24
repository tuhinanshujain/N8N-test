import { Injectable, UnauthorizedException } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../../common/auth/keycloak/types";

@Injectable()
export class AgencyOnboardingService {
  constructor(private readonly prisma: EnquiryPrismaService) {}

  private async getUserOrThrow(user: KeycloakUser) {
    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });

    if (dbUser) {
      return dbUser;
    }

    if (user.email) {
      const emailMatch = await this.prisma.user.findFirst({
        where: { email: user.email },
        include: { agency: true },
      });
      if (emailMatch) {
        return this.prisma.user.update({
          where: { id: emailMatch.id },
          data: { keycloakSub: user.sub },
          include: { agency: true },
        });
      }
    }

    throw new UnauthorizedException("User mapping not found");
  }

  async completeOnboarding(user: KeycloakUser) {
    const dbUser = await this.getUserOrThrow(user);

    const updated = await this.prisma.agency.update({
      where: { id: dbUser.agencyId },
      data: {
        onboardingStatus: "COMPLETED",
        onboardingCompletedAt: new Date(),
      },
    });

    return {
      id: updated.id,
      onboardingStatus: updated.onboardingStatus,
      onboardingCompletedAt: updated.onboardingCompletedAt,
    };
  }
}
