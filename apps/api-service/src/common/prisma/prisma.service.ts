import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { BlockchainAuditMiddleware } from "../blockchain/blockchain-audit-middleware";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly auditMiddleware: BlockchainAuditMiddleware) {
    super();
  }

  async onModuleInit() {
    await this.$connect();
    
    // Register audit middleware for blockchain tracking
    this.auditMiddleware.register(this, "travnet_db");
    
    console.log("[Prisma] Connected to Database");
    console.log("[Prisma] Audit middleware enabled");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
