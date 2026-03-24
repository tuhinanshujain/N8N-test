import { Controller, Get } from "@nestjs/common";
import { BlockchainQueueService } from "../../../common/blockchain/blockchain-queue.service";
import { SnapshotLedgerPrismaService } from "../../../common/prisma/snapshot-ledger-prisma.service";

@Controller("blockchain")
export class BlockchainController {
  constructor(
    private readonly blockchainQueue: BlockchainQueueService,
    private readonly snapshotLedger: SnapshotLedgerPrismaService
  ) {}

  @Get("health")
  async getHealth() {
    const queueStats = await this.blockchainQueue.getQueueStats();
    
    return {
      status: "ok",
      queue: queueStats,
      timestamp: new Date().toISOString(),
    };
  }

  @Get("stats")
  async getStats() {
    const [queueStats, snapshotCount, pendingCount, failedCount] = await Promise.all([
      this.blockchainQueue.getQueueStats(),
      this.snapshotLedger.recordSnapshot.count(),
      this.snapshotLedger.recordSnapshot.count({ where: { blockchainStatus: "PENDING" } }),
      this.snapshotLedger.recordSnapshot.count({ where: { blockchainStatus: "FAILED" } }),
    ]);

    return {
      queue: queueStats,
      snapshots: {
        total: snapshotCount,
        pending: pendingCount,
        failed: failedCount,
      },
      timestamp: new Date().toISOString(),
    };
  }

  @Get("recent-snapshots")
  async getRecentSnapshots() {
    const snapshots = await this.snapshotLedger.recordSnapshot.findMany({
      take: 20,
      orderBy: { timestamp: "desc" },
      select: {
        id: true,
        tableName: true,
        recordId: true,
        databaseName: true,
        action: true,
        blockchainStatus: true,
        blockchainTxId: true,
        minioObjectKey: true,
        snapshotSize: true,
        timestamp: true,
        userId: true,
      },
    });

    return snapshots;
  }
}
