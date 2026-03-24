import { Module } from "@nestjs/common";
import { AgencyOnboardingController } from "./controllers/agency-onboarding.controller";
import { AgencyOnboardingService } from "./services/agency-onboarding.service";
import { RbacModule } from "../../admin/settings/rbac/rbac.module";
import { AdminGuard } from "../../admin/auth/guards/admin.guard";

@Module({
  imports: [RbacModule],
  controllers: [AgencyOnboardingController],
  providers: [AgencyOnboardingService, AdminGuard],
})
export class AgencyOnboardingModule {}
