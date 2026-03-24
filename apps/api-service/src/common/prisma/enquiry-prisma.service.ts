import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";

type EnquiryPrismaClientCtor = new (...args: any[]) => {
  $connect: () => Promise<void>;
  $disconnect: () => Promise<void>;
};

const loadEnquiryPrismaClient = (): EnquiryPrismaClientCtor => {
  try {
    const generatedClient = require("../../prisma-enquiry-client");
    if (!generatedClient?.PrismaClient) {
      throw new Error("Missing PrismaClient export");
    }
    return generatedClient.PrismaClient as EnquiryPrismaClientCtor;
  } catch {
    throw new Error(
      "Enquiry Prisma client is not generated. Run `npm run prisma:enquiry:generate` in apps/api-service."
    );
  }
};

const EnquiryPrismaClient = loadEnquiryPrismaClient();

@Injectable()
export class EnquiryPrismaService extends EnquiryPrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    console.log("[Prisma] Connected to Enquiry Database");
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
