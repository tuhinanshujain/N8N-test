import { Module } from "@nestjs/common";
import { OrganizationSettingsService } from "./organization.service";

@Module({
  providers: [OrganizationSettingsService],
  exports: [OrganizationSettingsService],
})
export class OrganizationSettingsModule {}
