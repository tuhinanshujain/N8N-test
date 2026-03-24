import { Injectable, OnModuleInit } from "@nestjs/common";
import * as Minio from "minio";

@Injectable()
export class MinioService implements OnModuleInit {
  private client: Minio.Client;
  private bucketName: string;

  constructor() {
    this.bucketName = process.env.MINIO_BUCKET_NAME || "travnet-blockchain";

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
      console.log("[MinIO] Attempting connection...");
      console.log("  Endpoint:", process.env.MINIO_ENDPOINT);
      console.log("  Port:", process.env.MINIO_PORT);
      console.log("  SSL:", process.env.MINIO_USE_SSL);
      console.log("  Access Key:", process.env.MINIO_ACCESS_KEY);
      console.log("  Bucket:", this.bucketName);
      
      // Check if bucket exists, create if not
      const exists = await this.client.bucketExists(this.bucketName);
      if (!exists) {
        await this.client.makeBucket(this.bucketName, "us-east-1");
        console.log(`[MinIO] Created bucket: ${this.bucketName}`);
      }
      console.log(`[MinIO] ✅ Connected successfully to bucket: ${this.bucketName}`);

      // Also ensure itinerary-media bucket exists
      const itineraryBucket = "itinerary-media";
      const itineraryExists = await this.client.bucketExists(itineraryBucket);
      if (!itineraryExists) {
        await this.client.makeBucket(itineraryBucket, "us-east-1");
        console.log(`[MinIO] Created itinerary-media bucket: ${itineraryBucket}`);
      }
    } catch (error) {
      console.error("[MinIO] ❌ Failed to initialize:");
      console.error("  Error Type:", error.constructor.name);
      console.error("  Error Message:", error.message);
      console.error("  Error Code:", error.code);
      console.error("  Full Error:", JSON.stringify(error, null, 2));
    }
  }

  /**
   * Upload snapshot to MinIO
   * @param objectKey - Path in MinIO (e.g., "snapshots/2026/02/abc123.json")
   * @param data - Snapshot data object
   * @returns Size in bytes
   */
  async uploadSnapshot(objectKey: string, data: any): Promise<number> {
    const jsonString = JSON.stringify(data, null, 2);
    const buffer = Buffer.from(jsonString, "utf-8");

    await this.client.putObject(
      this.bucketName,
      objectKey,
      buffer,
      buffer.length,
      {
        "Content-Type": "application/json",
        "x-amz-meta-uploaded-at": new Date().toISOString(),
      }
    );

    return buffer.length;
  }

  /**
   * Retrieve snapshot from MinIO
   * @param objectKey - Path in MinIO
   * @returns Snapshot data object
   */
  async getSnapshot(objectKey: string): Promise<any> {
    const stream = await this.client.getObject(this.bucketName, objectKey);
    
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      
      stream.on("data", (chunk) => chunks.push(chunk));
      stream.on("end", () => {
        const buffer = Buffer.concat(chunks);
        const jsonString = buffer.toString("utf-8");
        resolve(JSON.parse(jsonString));
      });
      stream.on("error", reject);
    });
  }

  /**
   * Check if snapshot exists
   */
  async snapshotExists(objectKey: string): Promise<boolean> {
    try {
      await this.client.statObject(this.bucketName, objectKey);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Upload file to MinIO bucket
   * @param bucketName - Bucket name
   * @param objectKey - Object key
   * @param fileBuffer - File buffer
   * @param contentType - MIME type
   * @returns URL of the uploaded file
   */
  async uploadFile(bucketName: string, objectKey: string, fileBuffer: Buffer, contentType: string): Promise<string> {
    await this.client.putObject(
      bucketName,
      objectKey,
      fileBuffer,
      fileBuffer.length,
      {
        "Content-Type": contentType,
        "x-amz-meta-uploaded-at": new Date().toISOString(),
      }
    );

    // Construct URL
    const protocol = process.env.MINIO_USE_SSL === "true" ? "https" : "http";
    const endpoint = process.env.MINIO_ENDPOINT || "minio.questdigiflex.com";
    const port = process.env.MINIO_PORT || (protocol === "https" ? "443" : "80");
    const url = `${protocol}://${endpoint}:${port}/${bucketName}/${objectKey}`;
    return url;
  }

  /**
   * Delete snapshot
   */
  async deleteSnapshot(objectKey: string): Promise<void> {
    await this.client.removeObject(this.bucketName, objectKey);
  }

  /**
   * Generate object key for snapshot
   * Format: snapshots/{year}/{month}/{snapshotId}.json
   */
  generateObjectKey(snapshotId: string): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `snapshots/${year}/${month}/${snapshotId}.json`;
  }
}
