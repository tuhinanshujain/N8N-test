import { Injectable } from "@nestjs/common";
import { PrismaService } from "./prisma.service";

@Injectable()
export class ItineraryPrismaService {
  constructor(private readonly prismaService: PrismaService) {}

  get $transaction() {
    return this.prismaService.$transaction.bind(this.prismaService);
  }

  get itinerary() {
    return this.prismaService.itinerary;
  }

  get itineraryDay() {
    return this.prismaService.itineraryDay;
  }

  get itinerarySummary() {
    return this.prismaService.itinerarySummary;
  }
}
