import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import * as crypto from "crypto";
import { BlockchainQueueService } from "./blockchain-queue.service";
import { RequestContextService } from "../context/request-context.service";

@Injectable()
export class BlockchainAuditMiddleware {
  constructor(
    private readonly blockchainQueue: BlockchainQueueService,
    private readonly requestContext: RequestContextService
  ) {}

  register(prismaClient: any, databaseName: string) {
    // Prisma 6+ uses $extends for middleware
    const self = this;
    
    // Extend the Prisma client with audit hooks
    const extended = prismaClient.$extends({
      name: 'blockchain-audit',
      query: {
        $allModels: {
          async create({ model, operation, args, query }: any) {
            const result = await query(args);
            
            // Audit asynchronously (don't block response)
            setImmediate(() => {
              self.captureSnapshot({ action: operation, model }, result, databaseName).catch(err => {
                console.error('[BlockchainAudit] Failed to capture snapshot:', err);
              });
            });
            
            return result;
          },
          async update({ model, operation, args, query }: any) {
            const result = await query(args);
            
            setImmediate(() => {
              self.captureSnapshot({ action: operation, model }, result, databaseName).catch(err => {
                console.error('[BlockchainAudit] Failed to capture snapshot:', err);
              });
            });
            
            return result;
          },
          async delete({ model, operation, args, query }: any) {
            const result = await query(args);
            
            setImmediate(() => {
              self.captureSnapshot({ action: operation, model }, result, databaseName).catch(err => {
                console.error('[BlockchainAudit] Failed to capture snapshot:', err);
              });
            });
            
            return result;
          },
        },
      },
    });
    
    // Copy extended methods back to original client without altering its prototype
    Object.assign(prismaClient, extended);
    
    console.log(`[BlockchainAudit] Middleware registered for ${databaseName}`);
  }

  private async captureSnapshot(params: any, result: any, databaseName: string) {
    const action = this.mapAction(params.action);
    const tableName = params.model || "unknown";

    // Get user context (may be null for system operations)
    const context = this.requestContext.getContext() || {
      userId: 'system',
      agencyId: 'system',
    };

    console.log(`[BlockchainAudit] Capturing snapshot: ${tableName}.${params.action}`);

    // Handle different operation types
    if (params.action === "create") {
      await this.auditSingleRecord(result, tableName, databaseName, action, context);
    } else if (params.action === "update") {
      await this.auditSingleRecord(result, tableName, databaseName, action, context);
    } else if (params.action === "delete") {
      await this.auditSingleRecord(result, tableName, databaseName, action, context);
    } else if (params.action === "createMany") {
      // For bulk operations, audit each record
      if (Array.isArray(result)) {
        for (const record of result) {
          await this.auditSingleRecord(record, tableName, databaseName, action, context);
        }
      }
    } else if (params.action === "updateMany" || params.action === "deleteMany") {
      // For bulk updates/deletes, we need to fetch the affected records
      // This is a limitation - we can't easily get the affected records
      console.warn(`[BlockchainAudit] Bulk ${params.action} detected - individual records not audited`);
    }
  }

  private async auditSingleRecord(
    record: any,
    tableName: string,
    databaseName: string,
    action: string,
    context: { userId: string; agencyId: string }
  ) {
    if (!record || !record.id) {
      console.warn("[BlockchainAudit] Record has no ID, skipping audit");
      return;
    }

    // Encrypt sensitive fields before hashing (if needed)
    const sanitizedData = this.sanitizeData(record);

    // Create hash of the data
    const dataHash = this.createHash(sanitizedData);

    // Queue for blockchain
    await this.blockchainQueue.queueForBlockchain({
      tableName,
      recordId: record.id,
      databaseName,
      dataSnapshot: sanitizedData,
      dataHash,
      action,
      userId: context.userId,
      agencyId: context.agencyId,
      timestamp: new Date(),
    });
  }

  private mapAction(prismaAction: string): string {
    if (prismaAction.includes("create")) return "CREATE";
    if (prismaAction.includes("update")) return "UPDATE";
    if (prismaAction.includes("delete")) return "DELETE";
    return "UNKNOWN";
  }

  private sanitizeData(data: any): any {
    // Remove internal Prisma fields
    const sanitized = { ...data };
    delete sanitized._count;
    delete sanitized._avg;
    delete sanitized._sum;
    delete sanitized._min;
    delete sanitized._max;

    // TODO: Add Argon2 encryption for sensitive fields
    // For now, we'll just return the sanitized data
    // In production, encrypt fields like: email, phone, customerEmail, etc.

    return sanitized;
  }

  private createHash(data: any): string {
    const jsonString = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(jsonString).digest("hex");
  }
}
