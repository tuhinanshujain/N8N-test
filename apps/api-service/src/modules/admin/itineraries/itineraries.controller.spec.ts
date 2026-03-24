import { Test, TestingModule } from '@nestjs/testing';
import { ItinerariesController } from './itineraries.controller';
import { ItinerariesService } from './itineraries.service';

describe('ItinerariesController', () => {
  let controller: ItinerariesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItinerariesController],
      providers: [
        {
          provide: ItinerariesService,
          useValue: {
            listItineraries: async () => ({}),
            getItineraryById: async () => null,
            getItineraryStats: async () => ({}),
          },
        },
      ],
    }).compile();

    controller = module.get<ItinerariesController>(ItinerariesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
