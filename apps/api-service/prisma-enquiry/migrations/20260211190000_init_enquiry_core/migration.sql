-- DropForeignKey
ALTER TABLE "EnquiryItem" DROP CONSTRAINT "EnquiryItem_enquiryId_fkey";

-- DropIndex
DROP INDEX "Enquiry_customerEmail_idx";

-- AlterTable
ALTER TABLE "Enquiry" DROP COLUMN "assignedTo",
DROP COLUMN "customerEmail",
DROP COLUMN "customerName",
DROP COLUMN "customerPhone",
DROP COLUMN "numberOfPax",
DROP COLUMN "requirements",
DROP COLUMN "source",
DROP COLUMN "travelDates",
ADD COLUMN     "adultCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "alternatePhoneEnc" TEXT,
ADD COLUMN     "assignedCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "branchId" TEXT,
ADD COLUMN     "budgetCurrency" TEXT,
ADD COLUMN     "childCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "clientKey" TEXT NOT NULL,
ADD COLUMN     "companyNameEnc" TEXT,
ADD COLUMN     "customerAddressEnc" TEXT,
ADD COLUMN     "customerEmailEnc" TEXT,
ADD COLUMN     "customerNameEnc" TEXT NOT NULL,
ADD COLUMN     "customerPhoneEnc" TEXT NOT NULL,
ADD COLUMN     "emailHash" TEXT,
ADD COLUMN     "flexibleDates" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "followUpAt" TIMESTAMP(3),
ADD COLUMN     "infantCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "leadSource" TEXT,
ADD COLUMN     "normalizedEmail" TEXT,
ADD COLUMN     "normalizedPhone" TEXT,
ADD COLUMN     "notesEnc" TEXT,
ADD COLUMN     "phoneHash" TEXT,
ADD COLUMN     "priority" TEXT,
ADD COLUMN     "specialRequestsEnc" TEXT,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "tenantId" TEXT NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "travelDateEnd" TIMESTAMP(3),
ADD COLUMN     "travelDateStart" TIMESTAMP(3),
ADD COLUMN     "travelType" TEXT,
ADD COLUMN     "tripType" TEXT,
ALTER COLUMN "destination" DROP NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'New',
ALTER COLUMN "agencyId" DROP NOT NULL;

-- DropTable
DROP TABLE "EnquiryItem";

-- DropEnum
DROP TYPE "EnquirySource";

-- DropEnum
DROP TYPE "EnquiryStatus";

-- CreateTable
CREATE TABLE "EnquiryAssignee" (
    "id" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "assignedByUserId" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "EnquiryAssignee_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnquiryActivity" (
    "id" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT,
    "meta" JSONB,
    "actorUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnquiryActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EnquiryAssignee_enquiryId_idx" ON "EnquiryAssignee"("enquiryId");

-- CreateIndex
CREATE INDEX "EnquiryAssignee_userId_idx" ON "EnquiryAssignee"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "EnquiryAssignee_enquiryId_userId_key" ON "EnquiryAssignee"("enquiryId", "userId");

-- CreateIndex
CREATE INDEX "EnquiryActivity_enquiryId_idx" ON "EnquiryActivity"("enquiryId");

-- CreateIndex
CREATE INDEX "Enquiry_tenantId_idx" ON "Enquiry"("tenantId");

-- CreateIndex
CREATE INDEX "Enquiry_branchId_idx" ON "Enquiry"("branchId");

-- CreateIndex
CREATE INDEX "Enquiry_status_idx" ON "Enquiry"("status");

-- CreateIndex
CREATE INDEX "Enquiry_priority_idx" ON "Enquiry"("priority");

-- CreateIndex
CREATE INDEX "Enquiry_phoneHash_idx" ON "Enquiry"("phoneHash");

-- CreateIndex
CREATE INDEX "Enquiry_emailHash_idx" ON "Enquiry"("emailHash");

-- CreateIndex
CREATE INDEX "Enquiry_clientKey_idx" ON "Enquiry"("clientKey");

-- CreateIndex
CREATE UNIQUE INDEX "Enquiry_tenantId_phoneHash_key" ON "Enquiry"("tenantId", "phoneHash");

-- CreateIndex
CREATE UNIQUE INDEX "Enquiry_tenantId_emailHash_key" ON "Enquiry"("tenantId", "emailHash");

-- AddForeignKey
ALTER TABLE "EnquiryAssignee" ADD CONSTRAINT "EnquiryAssignee_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnquiryActivity" ADD CONSTRAINT "EnquiryActivity_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

