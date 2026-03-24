-- CreateTable
CREATE TABLE "EnquiryFollowUp" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'Call',
    "title" TEXT,
    "notesEnc" TEXT,
    "assignedUserId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "doneAt" TIMESTAMP(3),
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnquiryFollowUp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EnquiryFollowUp_tenantId_idx" ON "EnquiryFollowUp"("tenantId");

-- CreateIndex
CREATE INDEX "EnquiryFollowUp_enquiryId_idx" ON "EnquiryFollowUp"("enquiryId");

-- CreateIndex
CREATE INDEX "EnquiryFollowUp_scheduledAt_idx" ON "EnquiryFollowUp"("scheduledAt");

-- CreateIndex
CREATE INDEX "EnquiryFollowUp_assignedUserId_idx" ON "EnquiryFollowUp"("assignedUserId");

-- CreateIndex
CREATE INDEX "EnquiryFollowUp_status_idx" ON "EnquiryFollowUp"("status");

-- AddForeignKey
ALTER TABLE "EnquiryFollowUp" ADD CONSTRAINT "EnquiryFollowUp_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
