import { Module } from "@nestjs/common";
import { PermissionsController } from "./controllers/permissions.controller";
import { RolesController } from "./controllers/roles.controller";
import { UsersController } from "./controllers/users.controller";
import { PermissionsGuard } from "./guards/permissions.guard";
import { PermissionsService } from "./services/permissions.service";
import { RbacCacheService } from "./services/rbac-cache.service";
import { RolesService } from "./services/roles.service";
import { UsersService } from "./services/users.service";
import { KeycloakAdminService } from "../../../../common/auth/keycloak/keycloak-admin.service";

@Module({
  controllers: [PermissionsController, RolesController, UsersController],
  providers: [
    PermissionsService,
    RolesService,
    UsersService,
    RbacCacheService,
    PermissionsGuard,
    KeycloakAdminService,
  ],
  exports: [PermissionsGuard, RbacCacheService],
})
export class RbacModule {}
