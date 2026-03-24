import { Injectable, NotImplementedException } from "@nestjs/common";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { KeycloakSessionService } from "../../../common/auth/keycloak/keycloak-session.service";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { appConfig } from "../../../config";
import { MeUserService } from "./me-user.service";

@Injectable()
export class SecurityService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly keycloakSessions: KeycloakSessionService,
    private readonly meUserService: MeUserService
  ) {}

  async getTwoFactorStatus(user: KeycloakUser) {
    const dbUser = await this.meUserService.getUserOrThrow(user);
    const otpStatus = await this.keycloakSessions.getUserOtpStatus(dbUser.keycloakSub);

    let nextStatus = dbUser.twoFactorStatus;
    if (otpStatus.enabled) {
      nextStatus = "ENABLED";
    } else if (dbUser.twoFactorStatus === "ENABLED") {
      nextStatus = "DISABLED";
    }

    if (nextStatus !== dbUser.twoFactorStatus) {
      await this.prisma.user.update({
        where: { id: dbUser.id },
        data: { twoFactorStatus: nextStatus },
      });
    }

    return {
      enabled: otpStatus.enabled,
      method: otpStatus.enabled ? "totp" : null,
      status: nextStatus,
    };
  }

  async enableTwoFactor(user: KeycloakUser) {
    const dbUser = await this.meUserService.getUserOrThrow(user);
    await this.keycloakSessions.requireTotp(dbUser.keycloakSub);

    await this.prisma.user.update({
      where: { id: dbUser.id },
      data: { twoFactorStatus: "PENDING" },
    });

    const accountUrl = `${appConfig.keycloakAdmin.baseUrl}/realms/${appConfig.keycloakAdmin.realm}/account`;

    return {
      status: "PENDING_SETUP",
      next: {
        type: "ACCOUNT_URL",
        url: accountUrl,
      },
    };
  }

  async disableTwoFactor() {
    throw new NotImplementedException("Disabling two-factor authentication is not available yet.");
  }
}
