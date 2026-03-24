import { Module } from "@nestjs/common";
import { MeController } from "./controllers/me.controller";
import { PreferencesController } from "./controllers/preferences.controller";
import { SecurityController } from "./controllers/security.controller";
import { MeContextService } from "./services/me-context.service";
import { PreferencesService } from "./services/preferences.service";
import { SecurityService } from "./services/security.service";
import { MeUserService } from "./services/me-user.service";
import { RbacCacheService } from "../admin/settings/rbac/services/rbac-cache.service";
import { KeycloakSessionService } from "../../common/auth/keycloak/keycloak-session.service";
import { AdminGuard } from "../admin/auth/guards/admin.guard";

@Module({
  controllers: [MeController, PreferencesController, SecurityController],
  providers: [
    MeContextService,
    PreferencesService,
    SecurityService,
    MeUserService,
    RbacCacheService,
    KeycloakSessionService,
    AdminGuard,
  ],
})
export class MeModule {}
