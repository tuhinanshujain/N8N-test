-- CreateTable
CREATE TABLE "EnquiryProposal" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "branchId" TEXT,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "currency" TEXT,
    "totalAmount" DOUBLE PRECISION,
    "notesEnc" TEXT,
    "createdByUserId" TEXT,
    "sentByUserId" TEXT,
    "sentAt" TIMESTAMP(3),
    "acceptedAt" TIMESTAMP(3),
    "declinedAt" TIMESTAMP(3),
    "shareTokenId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnquiryProposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnquiryProposalItem" (
    "id" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "descriptionEnc" TEXT,
    "quantity" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "unitPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "taxPercent" DOUBLE PRECISION DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnquiryProposalItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnquiryProposalShareToken" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "proposalId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnquiryProposalShareToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnquiryDocument" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "enquiryId" TEXT NOT NULL,
    "branchId" TEXT,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "fileName" TEXT NOT NULL,
    "contentType" TEXT,
    "sizeBytes" INTEGER,
    "objectKey" TEXT NOT NULL,
    "uploadedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnquiryDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "EnquiryProposal_shareTokenId_key" ON "EnquiryProposal"("shareTokenId");

-- CreateIndex
CREATE INDEX "EnquiryProposal_tenantId_idx" ON "EnquiryProposal"("tenantId");

-- CreateIndex
CREATE INDEX "EnquiryProposal_enquiryId_idx" ON "EnquiryProposal"("enquiryId");

-- CreateIndex
CREATE INDEX "EnquiryProposal_branchId_idx" ON "EnquiryProposal"("branchId");

-- CreateIndex
CREATE INDEX "EnquiryProposal_status_idx" ON "EnquiryProposal"("status");

-- CreateIndex
CREATE INDEX "EnquiryProposalItem_proposalId_idx" ON "EnquiryProposalItem"("proposalId");

-- CreateIndex
CREATE UNIQUE INDEX "EnquiryProposalShareToken_proposalId_key" ON "EnquiryProposalShareToken"("proposalId");

-- CreateIndex
CREATE UNIQUE INDEX "EnquiryProposalShareToken_tokenHash_key" ON "EnquiryProposalShareToken"("tokenHash");

-- CreateIndex
CREATE INDEX "EnquiryProposalShareToken_tenantId_idx" ON "EnquiryProposalShareToken"("tenantId");

-- CreateIndex
CREATE INDEX "EnquiryProposalShareToken_tokenHash_idx" ON "EnquiryProposalShareToken"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "EnquiryDocument_objectKey_key" ON "EnquiryDocument"("objectKey");

-- CreateIndex
CREATE INDEX "EnquiryDocument_tenantId_idx" ON "EnquiryDocument"("tenantId");

-- CreateIndex
CREATE INDEX "EnquiryDocument_enquiryId_idx" ON "EnquiryDocument"("enquiryId");

-- CreateIndex
CREATE INDEX "EnquiryDocument_branchId_idx" ON "EnquiryDocument"("branchId");

-- AddForeignKey
ALTER TABLE "EnquiryProposal" ADD CONSTRAINT "EnquiryProposal_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnquiryProposalItem" ADD CONSTRAINT "EnquiryProposalItem_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "EnquiryProposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnquiryProposalShareToken" ADD CONSTRAINT "EnquiryProposalShareToken_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "EnquiryProposal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EnquiryDocument" ADD CONSTRAINT "EnquiryDocument_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "Enquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
