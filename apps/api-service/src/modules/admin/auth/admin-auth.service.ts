import { Injectable } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../common/prisma/enquiry-prisma.service";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { CompleteProfileInput } from "./dto/complete-profile.schema";
import { RegisterInput } from "./dto/register.schema";
import { LoginInput } from "./dto/login.schema";
import { KeycloakAdminService } from "../../../common/auth/keycloak/keycloak-admin.service";
import { KeycloakPasswordService } from "../../../common/auth/keycloak/keycloak-password.service";
import { KeycloakSessionService } from "../../../common/auth/keycloak/keycloak-session.service";
import {
  ConflictException,
  ForbiddenException,
  InternalServerErrorException,
  UnauthorizedException,
} from "@nestjs/common";
import { ResendVerificationInput } from "./dto/resend-verification.schema";
import { ForgotPasswordInput } from "./dto/forgot-password.schema";
import { appConfig } from "../../../config";

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: EnquiryPrismaService,
    private readonly keycloakAdmin: KeycloakAdminService,
    private readonly keycloakPassword: KeycloakPasswordService,
    private readonly keycloakSessions: KeycloakSessionService
  ) {}

  async register(input: RegisterInput) {
    try {
      const existingAgency = await this.prisma.agency.findUnique({
        where: { domain: input.domain },
      });

      if (existingAgency) {
        throw new ConflictException("Agency domain already exists");
      }

      const existingUser = await this.prisma.user.findFirst({
        where: { email: input.email },
      });

      if (existingUser) {
        throw new ConflictException("User already exists");
      }

      const keycloakUser = await this.keycloakAdmin.createUser({
        fullName: input.fullName,
        email: input.email,
        password: input.password,
      });

      const created = await this.prisma.$transaction(async (tx) => {
        const agency = await tx.agency.create({
          data: {
            name: input.agencyName,
            domain: input.domain,
            email: input.email,
          },
        });

        const user = await tx.user.create({
          data: {
            keycloakSub: keycloakUser.id,
            email: input.email,
            name: input.fullName,
            role: "AGENCY_OWNER",
            agencyId: agency.id,
          },
        });

        return { agency, user };
      });

      let verificationEmailSent = false;
      if (appConfig.keycloakAdmin.sendVerifyEmail) {
        try {
          await this.keycloakAdmin.sendVerifyEmail(keycloakUser.id);
          verificationEmailSent = true;
          console.log("[KeycloakAdminService] sendVerifyEmail success", keycloakUser.email);
        } catch (error) {
          console.error("[KeycloakAdminService] sendVerifyEmail failed", error);
        }
      }

      return {
        success: true,
        message: "Account created successfully",
        verificationEmailSent,
        user: {
          id: created.user.id,
          email: created.user.email,
          name: created.user.name,
        },
        agency: {
          id: created.agency.id,
          name: created.agency.name,
          domain: created.agency.domain,
        },
      };
    } catch (error: any) {
      console.error("[AdminAuthService] Register failed:", error);
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new InternalServerErrorException(
        error?.message ? `Register failed: ${error.message}` : "Register failed"
      );
    }
  }

  async login(input: LoginInput) {
    const userRecord = await this.keycloakAdmin.findUserByEmailExact(input.email);
    if (!userRecord) {
      throw new UnauthorizedException({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
    }
    if (userRecord.emailVerified === false) {
      throw new ForbiddenException({
        code: "EMAIL_NOT_VERIFIED",
        message: "Please verify your email before logging in.",
      });
    }

    const otpStatus = await this.keycloakSessions.getUserOtpStatus(userRecord.id);

    try {
      const tokens = await this.keycloakPassword.login(input.email, input.password, input.totp);
      const profile = await this.prisma.user.findFirst({
        where: { email: input.email },
        include: { agency: true },
      });

      if (profile && this.prisma.auditEvent) {
        try {
          await this.prisma.auditEvent.create({
            data: {
              agencyId: profile.agencyId,
              actorUserId: profile.id,
              type: "login_success",
              metadata: { email: input.email },
            },
          });
        } catch {
          // Ignore audit write errors until migrations are applied.
        }
      }

      return {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresIn: tokens.expires_in,
        tokenType: tokens.token_type,
        scope: tokens.scope,
        profile: profile
          ? {
              agencyId: profile.agencyId,
              role: profile.role,
              displayName: profile.name,
              agency: {
                id: profile.agency.id,
                name: profile.agency.name,
                domain: profile.agency.domain,
              },
            }
          : null,
      };
    } catch (error: any) {
      const responseBody =
        typeof error?.getResponse === "function" ? error.getResponse() : error?.response;
      const detailText =
        typeof responseBody?.error_description === "string"
          ? responseBody.error_description
          : typeof error?.message === "string"
            ? error.message
            : "";

      if (detailText.includes("Account is not fully set up")) {
        throw new ForbiddenException({
          code: "EMAIL_NOT_VERIFIED",
          message: "Please verify your email before logging in.",
        });
      }

      if (detailText.includes("invalid_grant") || detailText.includes("Invalid user credentials")) {
        if (otpStatus?.enabled) {
          if (!input.totp) {
            throw new UnauthorizedException({ code: "OTP_REQUIRED", message: "OTP required" });
          }
          throw new UnauthorizedException({ code: "INVALID_OTP", message: "Invalid OTP" });
        }
        throw new UnauthorizedException({ code: "INVALID_CREDENTIALS", message: "Invalid credentials" });
      }
      const profile = await this.prisma.user.findFirst({
        where: { email: input.email },
      });
      if (profile && this.prisma.auditEvent) {
        try {
          await this.prisma.auditEvent.create({
            data: {
              agencyId: profile.agencyId,
              actorUserId: profile.id,
              type: "login_failed",
              metadata: { email: input.email },
            },
          });
        } catch {
          // Ignore audit write errors until migrations are applied.
        }
      }
      throw error;
    }
  }

  async refreshToken(refreshToken: string) {
    const tokens = await this.keycloakPassword.refresh(refreshToken);
    
    // Update lastActivityAt for the user
    try {
      const payload = this.decodeJwtPayload(tokens.access_token);
      if (payload?.sub) {
        const dbUser = await this.prisma.user.findUnique({
          where: { keycloakSub: payload.sub },
        });
        if (dbUser) {
          await this.prisma.userSecuritySettings.upsert({
            where: { userId: dbUser.id },
            update: { lastActivityAt: new Date() },
            create: { userId: dbUser.id, lastActivityAt: new Date() },
          });
        }
      }
    } catch (error) {
      // Ignore errors updating lastActivityAt, don't fail the refresh
      console.warn("[AdminAuthService] Failed to update lastActivityAt during refresh", error);
    }
    
    return {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || refreshToken,
      expiresIn: tokens.expires_in,
      tokenType: tokens.token_type,
      scope: tokens.scope,
    };
  }

  private decodeJwtPayload(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length < 2) return null;
      const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = payload.padEnd(payload.length + ((4 - (payload.length % 4)) % 4), '=');
      const decoded = atob(padded);
      return JSON.parse(decoded);
    } catch {
      return null;
    }
  }

  async resendVerification(input: ResendVerificationInput) {
    const users = await this.keycloakAdmin.findUsersByEmail(input.email);
    if (!users.length) {
      return { ok: true };
    }

    try {
      await this.keycloakAdmin.sendVerifyEmail(users[0].id);
      console.log("[KeycloakAdminService] sendVerifyEmail success", input.email);
      return { ok: true, verificationEmailSent: true };
    } catch (error) {
      console.error("[KeycloakAdminService] sendVerifyEmail failed", error);
      return { ok: true, verificationEmailSent: false };
    }
  }

  async forgotPassword(input: ForgotPasswordInput) {
    try {
      const user = await this.keycloakAdmin.findUserByEmailExact(input.email);
      if (user?.id) {
        const redirectUrl = `${appConfig.adminApp.baseUrl}${appConfig.adminApp.forgotSuccessPath}`;
        await this.keycloakAdmin.executeActionsEmail(user.id, ["UPDATE_PASSWORD"], {
          clientId: appConfig.keycloakAdmin.publicClientId,
          redirectUri: redirectUrl,
        });
        const profile = await this.prisma.user.findFirst({ where: { email: input.email } });
        if (profile && this.prisma.auditEvent) {
          try {
            await this.prisma.auditEvent.create({
              data: {
                agencyId: profile.agencyId,
                actorUserId: profile.id,
                type: "forgot_password_requested",
                metadata: { email: input.email },
              },
            });
          } catch {
            // ignore audit errors
          }
        }
      }
    } catch (error) {
      console.error("[AdminAuthService] forgotPassword failed", error);
    }
    return { ok: true };
  }

  async getResetPasswordRedirect() {
    return { url: `${appConfig.adminApp.baseUrl}${appConfig.adminApp.forgotSuccessPath}` };
  }

  async getProfile(user: KeycloakUser) {
    const existingUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });

    if (!existingUser) {
      return {
        needsOnboarding: true,
        user,
      };
    }

    const onboarding = await this.prisma.agencyOnboarding.findUnique({
      where: { agencyId: existingUser.agencyId },
    });

    const onboardingComplete = Boolean(onboarding?.completedAt);
    const needsOnboarding = existingUser.role === "AGENCY_OWNER" && !onboardingComplete;

    return {
      needsOnboarding,
      user,
      profile: {
        agencyId: existingUser.agencyId,
        role: existingUser.role,
        displayName: existingUser.name,
        agency: {
          id: existingUser.agency.id,
          name: existingUser.agency.name,
          email: existingUser.agency.email,
          phone: existingUser.agency.phone,
          domain: existingUser.agency.domain,
        },
      },
    };
  }

  async onboard(user: KeycloakUser, input: CompleteProfileInput) {
    const existingUser = await this.prisma.user.findUnique({
      where: { keycloakSub: user.sub },
      include: { agency: true },
    });

    if (existingUser) {
      return {
        needsOnboarding: false,
        user,
        profile: {
          agencyId: existingUser.agencyId,
          role: existingUser.role,
          displayName: existingUser.name,
          agency: {
            id: existingUser.agency.id,
            name: existingUser.agency.name,
            email: existingUser.agency.email,
            phone: existingUser.agency.phone,
          },
        },
      };
    }

    const inferredDomain = input.agencyEmail.split("@")[1]?.toLowerCase();

    const created = await this.prisma.$transaction(async (tx) => {
      const agency = await tx.agency.create({
        data: {
          name: input.agencyName,
          email: input.agencyEmail,
          phone: input.agencyPhone,
          domain: inferredDomain || input.agencyEmail.toLowerCase(),
        },
      });

      const dbUser = await tx.user.create({
        data: {
          keycloakSub: user.sub,
          email: user.email ?? input.agencyEmail,
          name: input.displayName,
          role: "AGENCY_OWNER",
          agencyId: agency.id,
        },
      });

      return { agency, dbUser };
    });

    return {
      needsOnboarding: false,
      user,
      profile: {
        agencyId: created.dbUser.agencyId,
        role: created.dbUser.role,
        displayName: created.dbUser.name,
        agency: {
          id: created.agency.id,
          name: created.agency.name,
          email: created.agency.email,
          phone: created.agency.phone,
        },
      },
    };
  }
}
