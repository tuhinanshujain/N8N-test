import { Test, TestingModule } from '@nestjs/testing';
import { ItinerariesService } from './itineraries.service';
import { ItineraryPrismaService } from '../../../common/prisma/itineraries-prisma.service';

describe('ItinerariesService', () => {
  let service: ItinerariesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItinerariesService,
        {
          provide: ItineraryPrismaService,
          useValue: {
            $transaction: async () => [0, []],
            itinerary: {
              count: async () => 0,
              findMany: async () => [],
              findFirst: async () => null,
              groupBy: async () => [],
            },
          },
        },
      ],
    }).compile();

    service = module.get<ItinerariesService>(ItinerariesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
