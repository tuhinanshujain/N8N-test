import { Injectable } from "@nestjs/common";
import Redis from "ioredis";
import { appConfig } from "../../../../../config";

type CachedPermissions = {
  version: number;
  permissions: string[];
};

@Injectable()
export class RbacCacheService {
  private readonly client?: Redis;
  private readonly ttlSeconds = 60 * 15;

  constructor() {
    if (appConfig.redis?.url) {
      this.client = new Redis(appConfig.redis.url);
      this.client.on("error", (error) => {
        console.error("[RbacCacheService] Redis error", error);
      });
    }
  }

  private key(tenantId: string, userId: string) {
    return `perm:${tenantId}:${userId}`;
  }

  async getPermissions(tenantId: string, userId: string): Promise<CachedPermissions | null> {
    if (!this.client) {
      return null;
    }

    const raw = await this.client.get(this.key(tenantId, userId));
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as CachedPermissions;
      if (!parsed || !Array.isArray(parsed.permissions)) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  async setPermissions(tenantId: string, userId: string, version: number, permissions: string[]) {
    if (!this.client) {
      return;
    }

    const payload = JSON.stringify({ version, permissions });
    await this.client.set(this.key(tenantId, userId), payload, "EX", this.ttlSeconds);
  }

  async invalidateUser(tenantId: string, userId: string) {
    if (!this.client) {
      return;
    }
    await this.client.del(this.key(tenantId, userId));
  }

  async invalidateUsers(tenantId: string, userIds: string[]) {
    if (!this.client || userIds.length === 0) {
      return;
    }
    const keys = userIds.map((userId) => this.key(tenantId, userId));
    await this.client.del(...keys);
  }
}
