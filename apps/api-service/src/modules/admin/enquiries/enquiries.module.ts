import { Module } from "@nestjs/common";
import { EnquiriesController } from "./enquiries.controller";
import { EnquiriesService } from "./enquiries.service";
import { RbacModule } from "../settings/rbac/rbac.module";

@Module({
  imports: [RbacModule],
  controllers: [EnquiriesController],
  providers: [EnquiriesService],
})
export class EnquiriesModule {}
