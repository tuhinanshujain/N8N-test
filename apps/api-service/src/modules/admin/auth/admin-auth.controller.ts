import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { completeProfileSchema, CompleteProfileInput } from "./dto/complete-profile.schema";
import { AdminAuthService } from "./admin-auth.service";
import { AdminGuard } from "./guards/admin.guard";
import { registerSchema, RegisterInput } from "./dto/register.schema";
import { loginSchema, LoginInput } from "./dto/login.schema";
import { resendVerificationSchema, ResendVerificationInput } from "./dto/resend-verification.schema";
import { forgotPasswordSchema, ForgotPasswordInput } from "./dto/forgot-password.schema";
import { z } from "zod";

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "refreshToken is required"),
});
type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

@ApiTags("Admin Auth")
@ApiBearerAuth()
@Controller("admin/auth")
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Post("register")
  async register(@Body(new ZodValidationPipe(registerSchema)) body: RegisterInput) {
    return this.adminAuthService.register(body);
  }

  @Post("login")
  async login(@Body(new ZodValidationPipe(loginSchema)) body: LoginInput) {
    return this.adminAuthService.login(body);
  }

  @Post("refresh")
  async refresh(@Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput) {
    return this.adminAuthService.refreshToken(body.refreshToken);
  }

  @Post("forgot-password")
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput
  ) {
    return this.adminAuthService.forgotPassword(body);
  }

  @Get("reset-password/redirect-url")
  async getResetRedirectUrl() {
    return this.adminAuthService.getResetPasswordRedirect();
  }

  @Post("resend-verification")
  async resendVerification(
    @Body(new ZodValidationPipe(resendVerificationSchema)) body: ResendVerificationInput
  ) {
    return this.adminAuthService.resendVerification(body);
  }

  @UseGuards(AdminGuard)
  @Get("me")
  async me(@CurrentUser() user: KeycloakUser) {
    return this.adminAuthService.getProfile(user);
  }

  @UseGuards(AdminGuard)
  @Post("onboard")
  async onboard(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(completeProfileSchema)) body: CompleteProfileInput
  ) {
    return this.adminAuthService.onboard(user, body);
  }

  @UseGuards(AdminGuard)
  @Post("logout")
  logout() {
    return { ok: true };
  }
}
