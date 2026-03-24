import { Injectable, OnModuleInit } from "@nestjs/common";
import * as Minio from "minio";

const DEFAULT_EXPIRY_SECONDS = 60 * 10;

const sanitizeFilename = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "");

@Injectable()
export class OrganisationMinioService implements OnModuleInit {
  private client: Minio.Client;
  private readonly bucketName = "organisation";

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
      console.log(`[MinIO] Organisation bucket ready: ${this.bucketName}`);
    } catch (error) {
      console.error("[MinIO] Failed to initialize organisation bucket", error);
    }
  }

  generateObjectKey(agencyId: string, folder: string, filename: string): string {
    const safeFolder = sanitizeFilename(folder || "misc");
    const safeFilename = sanitizeFilename(filename || "upload") || "upload";
    return `agency/${agencyId}/${safeFolder}/${Date.now()}-${safeFilename}`;
  }

  async presignPutObject(
    agencyId: string,
    folder: string,
    filename: string,
    contentType?: string
  ): Promise<{ objectKey: string; url: string; expiresIn: number; headers: Record<string, string> }> {
    const objectKey = this.generateObjectKey(agencyId, folder, filename);
    const uploadedAt = new Date().toISOString();
    const headers: Record<string, string> = {
      "x-amz-meta-uploaded-at": uploadedAt,
      "x-amz-meta-agency-id": agencyId,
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

    return { objectKey, url, expiresIn: DEFAULT_EXPIRY_SECONDS, headers };
  }

  async presignGetObject(objectKey: string): Promise<{ url: string; expiresIn: number }> {
    const url = await this.client.presignedGetObject(this.bucketName, objectKey, DEFAULT_EXPIRY_SECONDS);
    return { url, expiresIn: DEFAULT_EXPIRY_SECONDS };
  }

  async deleteObject(objectKey: string): Promise<void> {
    await this.client.removeObject(this.bucketName, objectKey);
  }
}
