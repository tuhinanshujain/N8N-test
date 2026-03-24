import { Module } from "@nestjs/common";
import { GeneralSettingsService } from "./general.service";

@Module({
  providers: [GeneralSettingsService],
  exports: [GeneralSettingsService],
})
export class GeneralSettingsModule {}
