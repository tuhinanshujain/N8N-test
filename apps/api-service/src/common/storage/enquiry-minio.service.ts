import { Injectable, OnModuleInit } from "@nestjs/common";
import * as Minio from "minio";

const DEFAULT_EXPIRY_SECONDS = 60 * 10;

const sanitizePathPart = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "");

@Injectable()
export class EnquiryMinioService implements OnModuleInit {
  private client: Minio.Client;
  private readonly bucketName = "enquiry";

  constructor() {
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || "minio.questdigiflex.com",
      port: parseInt(process.env.MINIO_PORT || "443"),
      useSSL: process.env.MINIO_USE_SSL === "true",
      accessKey: process.env.MINIO_ACCESS_KEY || "",
      secretKey: process.env.MINIO_SECRET_KEY || "",
    });
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucketName);
      if (!exists) {
        await this.client.makeBucket(this.bucketName, "us-east-1");
      }
      console.log(`[MinIO] Enquiry bucket ready: ${this.bucketName}`);
    } catch (error) {
      console.error("[MinIO] Failed to initialize enquiry bucket", error);
    }
  }

  private generateObjectKey(tenantId: string, enquiryId: string, filename: string): string {
    const safeTenantId = sanitizePathPart(tenantId) || "unknown-tenant";
    const safeEnquiryId = sanitizePathPart(enquiryId) || "unknown-enquiry";
    const safeFilename = sanitizePathPart(filename || "upload") || "upload";
    return `tenant/${safeTenantId}/enquiry/${safeEnquiryId}/${Date.now()}-${safeFilename}`;
  }

  async presignPutObject(
    tenantId: string,
    enquiryId: string,
    filename: string,
    contentType?: string
  ): Promise<{ objectKey: string; url: string; expiresIn: number; headers: Record<string, string> }> {
    const objectKey = this.generateObjectKey(tenantId, enquiryId, filename);
    const headers: Record<string, string> = {
      "x-amz-meta-uploaded-at": new Date().toISOString(),
      "x-amz-meta-tenant-id": tenantId,
      "x-amz-meta-enquiry-id": enquiryId,
    };
    if (contentType) {
      headers["Content-Type"] = contentType;
    }

    const url = await this.client.presignedUrl(
      "PUT",
      this.bucketName,
      objectKey,
      DEFAULT_EXPIRY_SECONDS,
      headers
    );

    return {
      objectKey,
      url,
      expiresIn: DEFAULT_EXPIRY_SECONDS,
      headers,
    };
  }

  async presignGetObject(objectKey: string): Promise<{ url: string; expiresIn: number }> {
    const url = await this.client.presignedGetObject(this.bucketName, objectKey, DEFAULT_EXPIRY_SECONDS);
    return {
      url,
      expiresIn: DEFAULT_EXPIRY_SECONDS,
    };
  }

  async deleteObject(objectKey: string): Promise<void> {
    await this.client.removeObject(this.bucketName, objectKey);
  }
}
