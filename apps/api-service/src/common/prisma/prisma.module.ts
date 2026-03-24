import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma.service";
import { SnapshotLedgerPrismaService } from "./snapshot-ledger-prisma.service";
import { EnquiryPrismaService } from "./enquiry-prisma.service";
import { ItineraryPrismaService } from "./itineraries-prisma.service";
import { RequestContextService } from "../context/request-context.service";
import { BlockchainQueueService } from "../blockchain/blockchain-queue.service";
import { BlockchainAuditMiddleware } from "../blockchain/blockchain-audit-middleware";
import { RequestContextInterceptor } from "../interceptors/request-context.interceptor";
import { MinioService } from "../storage/minio.service";
import { OrganisationMinioService } from "../storage/organisation-minio.service";
import { EnquiryMinioService } from "../storage/enquiry-minio.service";

@Global()
@Module({
  providers: [
    PrismaService,
    SnapshotLedgerPrismaService,
    EnquiryPrismaService,
    ItineraryPrismaService,
    RequestContextService,
    MinioService,
    OrganisationMinioService,
    EnquiryMinioService,
    BlockchainQueueService,
    BlockchainAuditMiddleware,
    RequestContextInterceptor,
  ],
  exports: [
    PrismaService,
    SnapshotLedgerPrismaService,
    EnquiryPrismaService,
    ItineraryPrismaService,
    RequestContextService,
    MinioService,
    OrganisationMinioService,
    EnquiryMinioService,
    BlockchainQueueService,
    RequestContextInterceptor,
  ],
})
export class PrismaModule {}
