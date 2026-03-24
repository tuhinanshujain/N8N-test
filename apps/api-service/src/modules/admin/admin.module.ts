import { Module } from "@nestjs/common";
import { AdminAuthController } from "./auth/admin-auth.controller";
import { AdminAuthService } from "./auth/admin-auth.service";
import { AdminUsersController } from "./users/admin-users.controller";
import { AdminUsersService } from "./users/admin-users.service";
import { KeycloakModule } from "../../common/auth/keycloak/keycloak.module";
import { AdminGuard } from "./auth/guards/admin.guard";
import { KeycloakAdminService } from "../../common/auth/keycloak/keycloak-admin.service";
import { KeycloakPasswordService } from "../../common/auth/keycloak/keycloak-password.service";
import { AdminOnboardingModule } from "./onboarding/admin-onboarding.module";
import { SettingsModule } from "./settings/settings.module";
import { KeycloakSessionService } from "../../common/auth/keycloak/keycloak-session.service";
import { EnquiriesModule } from "./enquiries/enquiries.module";
import { ItinerariesModule } from "./itineraries/itineraries.module";

@Module({
  imports: [KeycloakModule, AdminOnboardingModule, SettingsModule, EnquiriesModule, ItinerariesModule],
  controllers: [AdminAuthController, AdminUsersController],
  providers: [
    AdminAuthService,
    AdminUsersService,
    AdminGuard,
    KeycloakAdminService,
    KeycloakPasswordService,
    KeycloakSessionService,
  ],
})
export class AdminModule {}
