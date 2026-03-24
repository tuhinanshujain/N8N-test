import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AdminGuard } from "../../../auth/guards/admin.guard";
import { Permissions } from "../decorators/permissions.decorator";
import { PermissionsGuard } from "../guards/permissions.guard";
import { PermissionsService } from "../services/permissions.service";

@ApiTags("Admin RBAC")
@ApiBearerAuth()
@Controller("admin/settings/rbac/permissions")
@UseGuards(AdminGuard, PermissionsGuard)
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @Permissions("admin.roles.read")
  listPermissions(@Query("module") module?: string) {
    if (module) {
      return this.permissionsService.getGroupedPermissions(module);
    }
    return this.permissionsService.listPermissions();
  }
}
