import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient as SnapshotLedgerPrismaClient } from "../../../node_modules/.prisma/snapshot-ledger-client";

@Injectable()
export class SnapshotLedgerPrismaService extends SnapshotLedgerPrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    console.log("[Prisma] Connected to Snapshot Ledger Database");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
