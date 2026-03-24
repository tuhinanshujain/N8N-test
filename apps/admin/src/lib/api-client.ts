import axios from "axios";
import { clearTokens, ensureFreshAccessToken, getAccessToken, refreshAccessToken } from "./auth";
import { getActiveBranchId } from "./branch-context";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4500";

export const apiClient = axios.create({
  baseURL: API_BASE,
});

const setHeader = (config: any, key: string, value: string) => {
  config.headers = config.headers || {};
  if (typeof config.headers.set === "function") {
    config.headers.set(key, value);
    return;
  }
  (config.headers as Record<string, string>)[key] = value;
};

const hasHeader = (config: any, key: string) => {
  const headers = config?.headers;
  if (!headers) return false;
  const target = key.toLowerCase();
  if (typeof headers.get === "function") {
    const current = headers.get(key);
    return current != null && String(current).length > 0;
  }
  const record = headers as Record<string, unknown>;
  return Object.keys(record).some((existing) => existing.toLowerCase() === target && Boolean(record[existing]));
};

const normalizeToken = (token: string | null) => {
  if (!token) {
    return null;
  }
  const cleaned = token.trim().replace(/^"+|"+$/g, "");
  if (!cleaned || cleaned.toLowerCase() === "null" || cleaned.toLowerCase() === "undefined") {
    return null;
  }
  return cleaned;
};

const shouldAttachBranchHeader = (config: any) => {
  const forceBranchHeader = String((import.meta as any).env.VITE_FORCE_BRANCH_HEADER || "").toLowerCase() === "true";
  if (forceBranchHeader) {
    return true;
  }

  if (typeof window === "undefined") {
    return true;
  }

  try {
    const resolvedUrl = new URL(config.url || "", config.baseURL || API_BASE);
    const isSameOrigin = resolvedUrl.origin === window.location.origin;
    const isLocalTarget = resolvedUrl.hostname === "localhost" || resolvedUrl.hostname === "127.0.0.1";
    return isSameOrigin || isLocalTarget;
  } catch {
    return true;
  }
};

apiClient.interceptors.request.use(async (config) => {
  if (!hasHeader(config, "Authorization")) {
    const fresh = normalizeToken(await ensureFreshAccessToken(90));
    const token = fresh || normalizeToken(getAccessToken());
    if (token) {
      const bearer = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      setHeader(config, "Authorization", bearer);
    }
  }
  
  // Add tenant header
  if (!hasHeader(config, "x-tenant-id")) {
    const agencyId = localStorage.getItem('travnet_agency_id');
    if (agencyId) {
      setHeader(config, "x-tenant-id", agencyId);
    }
  }
  
  const branchId = getActiveBranchId();
  if (branchId && shouldAttachBranchHeader(config) && !hasHeader(config, "x-branch-id")) {
    setHeader(config, "x-branch-id", branchId);
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error?.code === "ERR_NETWORK" || error?.code === "ECONNREFUSED") {
      return Promise.reject(error);
    }
    const errorCode = error?.response?.data?.error?.code;
    const requestUrl = error?.config?.url || "";
    const isAuthFlow =
      requestUrl.includes("/v1/admin/auth/login") ||
      requestUrl.includes("/v1/admin/onboarding") ||
      errorCode === "OTP_REQUIRED" ||
      errorCode === "INVALID_OTP" ||
      errorCode === "EMAIL_NOT_VERIFIED";
    const originalConfig = error?.config;
    if (error?.response?.status === 401 && !isAuthFlow && originalConfig && !originalConfig.__isRetry) {
      originalConfig.__isRetry = true;
      const refreshed = await refreshAccessToken();
      const nextToken = normalizeToken(getAccessToken()) || normalizeToken(refreshed);
      if (nextToken) {
        const bearer = nextToken.startsWith("Bearer ") ? nextToken : `Bearer ${nextToken}`;
        setHeader(originalConfig, "Authorization", bearer);
        return apiClient.request(originalConfig);
      }
    }

    if (error?.response?.status === 401 && !isAuthFlow) {
      if (!requestUrl.includes("/enquiries")) {
        clearTokens();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
