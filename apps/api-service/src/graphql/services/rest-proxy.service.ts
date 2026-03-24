import { HttpException, Injectable } from "@nestjs/common";
import type { Request } from "express";

@Injectable()
export class RestProxyService {
  private readonly baseUrl =
    process.env.ADMIN_REST_PROXY_BASE_URL ||
    process.env.REST_PROXY_BASE_URL ||
    process.env.REST_BASE_URL ||
    "";
  private readonly globalPrefix = process.env.API_PREFIX || "v1";

  private resolveOrigin(req: Request) {
    if (this.baseUrl) {
      return this.baseUrl;
    }

    const localPort = Number(process.env.PORT || req.socket?.localPort || 4500);
    return `http://127.0.0.1:${localPort}`;
  }

  private resolveLocalPath(path: string) {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (this.baseUrl) {
      return normalized;
    }

    const prefix = this.globalPrefix.startsWith("/") ? this.globalPrefix : `/${this.globalPrefix}`;
    if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
      return normalized;
    }

    return `${prefix}${normalized}`;
  }

  private buildUrl(req: Request, path: string, params?: Record<string, any>) {
    const origin = this.resolveOrigin(req);
    const url = new URL(this.resolveLocalPath(path), origin);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (Array.isArray(value)) {
          value.forEach((item) => url.searchParams.append(key, String(item)));
          return;
        }
        url.searchParams.set(key, String(value));
      });
    }
    return url.toString();
  }

  private buildHeaders(req: Request, hasBody: boolean) {
    const headers: Record<string, string> = {
      accept: "application/json",
    };
    const authHeader =
      req.headers["authorization"] || (req.headers as Record<string, string | string[] | undefined>)["Authorization"];
    const auth =
      typeof authHeader === "string"
        ? authHeader
        : Array.isArray(authHeader)
          ? authHeader.find((value) => typeof value === "string" && value.trim())
          : undefined;
    if (typeof auth === "string" && auth.trim()) {
      const normalized = auth.trim();
      headers.authorization = normalized;
      headers.Authorization = normalized;
    }
    const tenantHeader = req.headers["x-tenant-id"];
    const tenantFromHeader = typeof tenantHeader === "string" ? tenantHeader.trim() : "";
    const tenantFromReq = (req as any).tenantId;
    const tenantFromToken = (req as any)?.user?.tenantId;
    const tenant =
      tenantFromHeader ||
      (typeof tenantFromReq === "string" ? tenantFromReq.trim() : "") ||
      (typeof tenantFromToken === "string" ? tenantFromToken.trim() : "");
    if (tenant) {
      headers["x-tenant-id"] = tenant;
    }
    const branchHeader = req.headers["x-branch-id"];
    const branchFromReq = typeof branchHeader === "string" ? branchHeader : (req as any).branchId;
    if (typeof branchFromReq === "string" && branchFromReq.trim()) {
      headers["x-branch-id"] = branchFromReq.trim();
    }
    if (hasBody) {
      headers["content-type"] = "application/json";
    }
    return headers;
  }

  private async request<T>(
    req: Request,
    method: string,
    path: string,
    body?: any,
    params?: Record<string, any>
  ): Promise<T> {
    const url = this.buildUrl(req, path, params);
    const response = await fetch(url, {
      method,
      headers: this.buildHeaders(req, body !== undefined),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await response.text();
    let data: any = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const message =
        typeof data === "object" && data !== null
          ? (data as any).message || (data as any).error || response.statusText
          : String(data || response.statusText);
      throw new HttpException(message, response.status);
    }

    return data as T;
  }

  get<T>(req: Request, path: string, params?: Record<string, any>) {
    return this.request<T>(req, "GET", path, undefined, params);
  }

  post<T>(req: Request, path: string, body?: any, params?: Record<string, any>) {
    return this.request<T>(req, "POST", path, body, params);
  }

  patch<T>(req: Request, path: string, body?: any, params?: Record<string, any>) {
    return this.request<T>(req, "PATCH", path, body, params);
  }
}
