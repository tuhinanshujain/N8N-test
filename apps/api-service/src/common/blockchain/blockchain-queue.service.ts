import { Injectable, OnModuleInit } from "@nestjs/common";
import { Queue, Worker, Job } from "bullmq";
import Redis from "ioredis";
import * as crypto from "crypto";
import { SnapshotLedgerPrismaService } from "../prisma/snapshot-ledger-prisma.service";
import { MinioService } from "../storage/minio.service";

export interface BlockchainJobData {
  snapshotId: string;
  tableName: string;
  recordId: string;
  databaseName: string;
  dataHash: string;
  minioObjectKey: string;
  action: string;
  userId: string;
  agencyId: string;
  timestamp: Date;
}

@Injectable()
export class BlockchainQueueService implements OnModuleInit {
  public queue: Queue<BlockchainJobData>; // Made public for Bull Board
  private worker: Worker<BlockchainJobData>;
  private connection: Redis;

  constructor(
    private readonly snapshotLedger: SnapshotLedgerPrismaService,
    private readonly minio: MinioService
  ) {
    // Redis connection for BullMQ
    this.connection = new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379"),
      password: process.env.REDIS_PASSWORD || undefined,
      db: parseInt(process.env.REDIS_DB || "0"),
      maxRetriesPerRequest: null,
    });

    // Create queue
    this.queue = new Queue<BlockchainJobData>("blockchain-audit", {
      connection: this.connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: {
          count: 1000, // Keep last 1000 completed jobs
        },
        removeOnFail: {
          count: 5000, // Keep last 5000 failed jobs for debugging
        },
      },
    });
  }

  async onModuleInit() {
    // Create worker to process jobs
    this.worker = new Worker<BlockchainJobData>(
      "blockchain-audit",
      async (job: Job<BlockchainJobData>) => {
        return this.processBlockchainJob(job);
      },
      {
        connection: this.connection,
        concurrency: 5, // Process 5 jobs concurrently
      }
    );

    this.worker.on("completed", (job) => {
      console.log(`[BlockchainQueue] Job ${job.id} completed`);
    });

    this.worker.on("failed", (job, err) => {
      console.error(`[BlockchainQueue] Job ${job?.id} failed:`, err.message);
    });

    console.log("[BlockchainQueue] Worker started");
  }

  async queueForBlockchain(data: {
    tableName: string;
    recordId: string;
    databaseName: string;
    dataSnapshot: any;
    dataHash: string;
    action: string;
    userId: string;
    agencyId: string;
    timestamp: Date;
  }): Promise<string> {
    // Generate MinIO object key
    const tempSnapshotId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const minioObjectKey = this.minio.generateObjectKey(tempSnapshotId);

    // Upload snapshot to MinIO
    const snapshotSize = await this.minio.uploadSnapshot(minioObjectKey, data.dataSnapshot);

    // Create metadata record in snapshot ledger
    const snapshot = await this.snapshotLedger.recordSnapshot.create({
      data: {
        tableName: data.tableName,
        recordId: data.recordId,
        databaseName: data.databaseName,
        minioObjectKey,
        dataHash: data.dataHash,
        previousHash: await this.getPreviousHash(data.tableName, data.recordId),
        snapshotSize,
        action: data.action as any,
        userId: data.userId,
        agencyId: data.agencyId,
        timestamp: data.timestamp,
        blockchainStatus: "QUEUED",
      },
    });

    // Update MinIO object key with actual snapshot ID
    const actualObjectKey = this.minio.generateObjectKey(snapshot.id);
    
    // Re-upload with correct key (MinIO doesn't support rename)
    await this.minio.uploadSnapshot(actualObjectKey, data.dataSnapshot);
    await this.minio.deleteSnapshot(minioObjectKey);

    // Update snapshot with correct MinIO key
    await this.snapshotLedger.recordSnapshot.update({
      where: { id: snapshot.id },
      data: { minioObjectKey: actualObjectKey },
    });

    // Queue for blockchain write
    await this.queue.add("write-to-blockchain", {
      snapshotId: snapshot.id,
      tableName: data.tableName,
      recordId: data.recordId,
      databaseName: data.databaseName,
      dataHash: data.dataHash,
      minioObjectKey: actualObjectKey,
      action: data.action,
      userId: data.userId,
      agencyId: data.agencyId,
      timestamp: data.timestamp,
    });

    return snapshot.id;
  }

  private async processBlockchainJob(job: Job<BlockchainJobData>): Promise<void> {
    const { snapshotId, dataHash, minioObjectKey, tableName, recordId, databaseName } = job.data;

    try {
      // Retrieve snapshot from MinIO for blockchain write
      const snapshotData = await this.minio.getSnapshot(minioObjectKey);

      // Call Hyperledger Fabric adapter
      const fabricResponse = await this.writeToFabric({
        dataHash,
        dataSnapshot: snapshotData,
        tableName,
        recordId,
        minioObjectKey,
        timestamp: new Date().toISOString(),
      });

      // IMMEDIATE VERIFICATION: Check if record was tampered during async window
      const tamperingDetected = await this.verifyRecordIntegrity(
        databaseName,
        tableName,
        recordId,
        dataHash,
        snapshotData
      );

      if (tamperingDetected) {
        console.warn(`[BlockchainQueue] Tampering detected for ${tableName}:${recordId} during blockchain write`);
      }

      // Update snapshot with blockchain transaction ID
      await this.snapshotLedger.recordSnapshot.update({
        where: { id: snapshotId },
        data: {
          blockchainTxId: fabricResponse.txId,
          blockchainStatus: "WRITTEN",
        },
      });

      console.log(`[BlockchainQueue] Written to blockchain: ${fabricResponse.txId}`);
    } catch (error) {
      // Update snapshot with error
      await this.snapshotLedger.recordSnapshot.update({
        where: { id: snapshotId },
        data: {
          blockchainStatus: "FAILED",
          blockchainError: error.message,
        },
      });

      throw error; // Re-throw for BullMQ retry logic
    }
  }

  /**
   * Verify record integrity immediately after blockchain write
   * Detects tampering that occurred during the async window
   */
  private async verifyRecordIntegrity(
    databaseName: string,
    tableName: string,
    recordId: string,
    expectedHash: string,
    expectedData: any
  ): Promise<boolean> {
    try {
      // Fetch current record from database
      const currentRecord = await this.fetchRecordFromDatabase(databaseName, tableName, recordId);

      if (!currentRecord) {
        // Record was deleted during async window
        await this.createTamperingIncident({
          tableName,
          recordId,
          databaseName,
          expectedHash,
          actualHash: "DELETED",
          expectedData,
          actualData: null,
          severity: "CRITICAL",
          detectedBy: "BLOCKCHAIN_WORKER",
        });
        return true;
      }

      // Hash current record
      const currentHash = this.createHash(currentRecord);

      // Compare hashes
      if (currentHash !== expectedHash) {
        // Tampering detected!
        await this.createTamperingIncident({
          tableName,
          recordId,
          databaseName,
          expectedHash,
          actualHash: currentHash,
          expectedData,
          actualData: currentRecord,
          severity: "HIGH",
          detectedBy: "BLOCKCHAIN_WORKER",
        });
        return true;
      }

      return false; // No tampering
    } catch (error) {
      console.error(`[BlockchainQueue] Failed to verify record integrity:`, error.message);
      return false; // Don't fail the job if verification fails
    }
  }

  /**
   * Fetch record from appropriate database
   */
  private async fetchRecordFromDatabase(
    databaseName: string,
    tableName: string,
    recordId: string
  ): Promise<any> {
    // For now, we only have travnet_db (main database)
    // In future, add logic for other databases
    const prisma = this.snapshotLedger; // TODO: Get correct Prisma client based on databaseName

    // Dynamically access the model
    const model = (prisma as any)[tableName.toLowerCase()];
    if (!model) {
      throw new Error(`Model ${tableName} not found in database ${databaseName}`);
    }

    return model.findUnique({ where: { id: recordId } });
  }

  /**
   * Create tampering incident record
   */
  private async createTamperingIncident(data: {
    tableName: string;
    recordId: string;
    databaseName: string;
    expectedHash: string;
    actualHash: string;
    expectedData: any;
    actualData: any;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    detectedBy: string;
  }): Promise<void> {
    // Store expected/actual data in MinIO (too large for Postgres)
    const incidentId = `incident_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const minioKey = this.minio.generateObjectKey(incidentId);

    await this.minio.uploadSnapshot(minioKey, {
      expectedData: data.expectedData,
      actualData: data.actualData,
      differences: this.calculateDifferences(data.expectedData, data.actualData),
    });

    await this.snapshotLedger.tamperingIncident.create({
      data: {
        tableName: data.tableName,
        recordId: data.recordId,
        databaseName: data.databaseName,
        expectedHash: data.expectedHash,
        actualHash: data.actualHash,
        minioObjectKey: minioKey,
        severity: data.severity,
        detectedBy: data.detectedBy,
        detectedAt: new Date(),
      },
    });

    console.error(
      `[BlockchainQueue] 🚨 TAMPERING DETECTED: ${data.tableName}:${data.recordId} - Expected: ${data.expectedHash}, Actual: ${data.actualHash}`
    );
  }

  /**
   * Calculate differences between expected and actual data
   */
  private calculateDifferences(expected: any, actual: any): any {
    if (!actual) return { deleted: true };

    const differences: any = {};
    const allKeys = new Set([...Object.keys(expected || {}), ...Object.keys(actual || {})]);

    for (const key of allKeys) {
      if (JSON.stringify(expected[key]) !== JSON.stringify(actual[key])) {
        differences[key] = {
          expected: expected[key],
          actual: actual[key],
        };
      }
    }

    return differences;
  }

  private createHash(data: any): string {
    const jsonString = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(jsonString).digest("hex");
  }

  private async writeToFabric(data: any): Promise<{ txId: string }> {
    const fabricAdapterUrl = process.env.FABRIC_ADAPTER_URL || "http://fabric-adapter:3001";

    const response = await fetch(`${fabricAdapterUrl}/api/audit/write`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Fabric adapter error: ${response.statusText}`);
    }

    return response.json();
  }

  private async getPreviousHash(tableName: string, recordId: string): Promise<string | null> {
    const previousSnapshot = await this.snapshotLedger.recordSnapshot.findFirst({
      where: {
        tableName,
        recordId,
        blockchainStatus: "WRITTEN",
      },
      orderBy: { timestamp: "desc" },
      select: { dataHash: true },
    });

    return previousSnapshot?.dataHash || null;
  }

  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getCompletedCount(),
      this.queue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }
}
