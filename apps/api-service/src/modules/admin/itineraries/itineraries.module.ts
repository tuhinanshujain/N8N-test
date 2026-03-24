import { Module } from '@nestjs/common';
import { ItinerariesService } from './itineraries.service';
import { ItinerariesController } from './itineraries.controller';
import { RbacModule } from '../settings/rbac/rbac.module';
@Module({
  imports: [RbacModule],
  providers: [ItinerariesService],
  controllers: [ItinerariesController]
})
export class ItinerariesModule {}
