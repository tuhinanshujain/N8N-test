import { Injectable, UnauthorizedException } from "@nestjs/common";
import { KeycloakAuthGuard } from "../../../../common/auth/keycloak/keycloak-auth.guard";
import { KeycloakJwksService } from "../../../../common/auth/keycloak/keycloak-jwks.service";
import { EnquiryPrismaService } from "../../../../common/prisma/enquiry-prisma.service";

@Injectable()
export class AdminGuard extends KeycloakAuthGuard {
  constructor(jwksService: KeycloakJwksService, private readonly prisma: EnquiryPrismaService) {
    super(jwksService);
  }

  async canActivate(context: any): Promise<boolean> {
    const allowed = await super.canActivate(context);
    if (!allowed) {
      return false;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user?.sub) {
      return true;
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
    });
    if (!dbUser) {
      return true;
    }

    const isMissingSchemaPath = (error: any): boolean => {
      const msg = String(error?.message || "").toLowerCase();
      return (
        (error?.code && String(error.code).startsWith("P20")) ||
        msg.includes("does not exist in the current database") ||
        msg.includes("column") ||
        msg.includes("field")
      );
    };

    let userSecuritySettings;
    try {
      userSecuritySettings = await this.prisma.userSecuritySettings.findUnique({
        where: { userId: dbUser.id },
      });
    } catch (error: any) {
      if (isMissingSchemaPath(error)) {
        userSecuritySettings = undefined;
      } else {
        throw error;
      }
    }

    let agencySettings;
    try {
      agencySettings = await this.prisma.agencySecuritySettings.findUnique({
        where: { agencyId: dbUser.agencyId },
      });
    } catch (error: any) {
      if (isMissingSchemaPath(error)) {
        agencySettings = undefined;
      } else {
        throw error;
      }
    }
    const sessionTimeoutMinutes = agencySettings?.sessionTimeoutMinutes ?? 30;
    const lastActivityAt = userSecuritySettings?.lastActivityAt;

    if (sessionTimeoutMinutes > 0 && lastActivityAt) {
      const elapsed = Date.now() - lastActivityAt.getTime();
      if (elapsed > sessionTimeoutMinutes * 60 * 1000) {
        throw new UnauthorizedException("Session expired");
      }
    }

    try {
      await this.prisma.userSecuritySettings.upsert({
        where: { userId: dbUser.id },
        update: { lastActivityAt: new Date() },
        create: { userId: dbUser.id, lastActivityAt: new Date() },
      });
    } catch (error: any) {
      if (error?.code !== "P2021") {
        throw error;
      }
    }

    return true;
  }
}
