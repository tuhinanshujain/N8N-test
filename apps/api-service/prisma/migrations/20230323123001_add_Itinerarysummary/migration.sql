-- DropForeignKey
ALTER TABLE "ItinerarySummary" DROP CONSTRAINT "fk_itinerary";

-- AlterTable
ALTER TABLE "ItinerarySummary" DROP COLUMN "content",
DROP COLUMN "title",
ADD COLUMN     "destinationOverview" TEXT,
ADD COLUMN     "exclusions" TEXT,
ADD COLUMN     "flightDetails" TEXT,
ADD COLUMN     "hotelOptions" TEXT,
ADD COLUMN     "inclusions" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "sightseeingList" TEXT,
ADD COLUMN     "transferOptions" TEXT,
ALTER COLUMN "createdAt" DROP NOT NULL,
ALTER COLUMN "createdAt" SET DATA TYPE TIMESTAMP(6),
ALTER COLUMN "updatedAt" DROP NOT NULL,
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(6);

-- AddForeignKey
ALTER TABLE "ItinerarySummary" ADD CONSTRAINT "fk_itinerary" FOREIGN KEY ("itineraryId") REFERENCES "Itinerary"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

