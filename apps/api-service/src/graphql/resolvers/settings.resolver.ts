import { UseGuards } from "@nestjs/common";
import { Args, Query, Resolver } from "@nestjs/graphql";
import { Permissions } from "../../modules/admin/settings/rbac/decorators/permissions.decorator";
import { PermissionsService } from "../../modules/admin/settings/rbac/services/permissions.service";
import { SettingsPermissionMatrix } from "../types/models";
import { GqlAuthGuard } from "../guards/gql-auth.guard";
import { GqlPermissionsGuard } from "../guards/gql-permissions.guard";

@Resolver()
@UseGuards(GqlAuthGuard, GqlPermissionsGuard)
export class SettingsResolver {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Query(() => SettingsPermissionMatrix)
  @Permissions("admin.roles.read")
  async settingsPermissionMatrix(
    @Args("module", { nullable: true }) module?: string
  ): Promise<SettingsPermissionMatrix> {
    const moduleKey = module?.trim() || "settings";
    return (await this.permissionsService.getGroupedPermissions(moduleKey)) as SettingsPermissionMatrix;
  }
}
