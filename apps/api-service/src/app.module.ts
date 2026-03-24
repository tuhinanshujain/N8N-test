import { Controller, Get, Module } from "@nestjs/common";
import { PrismaModule } from "./common/prisma/prisma.module";
import { KeycloakModule } from "./common/auth/keycloak/keycloak.module";
import { AdminModule } from "./modules/admin/admin.module";
import { SuperadminModule } from "./modules/superadmin/superadmin.module";
import { EmailModule } from "./modules/shared/email/email.module";
import { MeModule } from "./modules/me/me.module";
import { AgencyOnboardingModule } from "./modules/agency/onboarding/agency-onboarding.module";
import { GraphqlModule } from "./graphql/graphql.module";

@Controller("health")
class HealthController {
  @Get()
  health() {
    return { ok: true };
  }
}

@Module({
  imports: [
    PrismaModule,
    KeycloakModule,
    AdminModule,
    SuperadminModule,
    EmailModule,
    MeModule,
    AgencyOnboardingModule,
    GraphqlModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
