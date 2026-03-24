import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../../common/auth/keycloak/current-user.decorator";
import { KeycloakUser } from "../../../common/auth/keycloak/types";
import { ZodValidationPipe } from "../../../common/zod/zod-validation.pipe";
import { AdminGuard } from "../auth/guards/admin.guard";
import { AdminOnboardingService } from "./admin-onboarding.service";
import { step1Schema, Step1Input } from "./dto/step1.schema";
import { step2Schema, Step2Input } from "./dto/step2.schema";
import { step3Schema, Step3Input } from "./dto/step3.schema";
import { step4Schema, Step4Input } from "./dto/step4.schema";

@ApiTags("Admin Onboarding")
@ApiBearerAuth()
@Controller("admin/onboarding")
@UseGuards(AdminGuard)
export class AdminOnboardingController {
  constructor(private readonly onboardingService: AdminOnboardingService) {}

  @Get()
  getOnboarding(@CurrentUser() user: KeycloakUser) {
    return this.onboardingService.getOnboarding(user);
  }

  @Patch("step-1")
  updateStep1(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(step1Schema)) body: Step1Input
  ) {
    return this.onboardingService.updateStep1(user, body);
  }

  @Patch("step-2")
  updateStep2(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(step2Schema)) body: Step2Input
  ) {
    return this.onboardingService.updateStep2(user, body);
  }

  @Patch("step-3")
  updateStep3(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(step3Schema)) body: Step3Input
  ) {
    return this.onboardingService.updateStep3(user, body);
  }

  @Patch("step-4")
  updateStep4(
    @CurrentUser() user: KeycloakUser,
    @Body(new ZodValidationPipe(step4Schema)) body: Step4Input
  ) {
    return this.onboardingService.updateStep4(user, body);
  }

  @Post("complete")
  complete(@CurrentUser() user: KeycloakUser) {
    return this.onboardingService.complete(user);
  }
}
