import { getActiveBranchId } from "./branch-context";

const ACCESS_TOKEN_KEY = "travnet_access_token";
const REFRESH_TOKEN_KEY = "travnet_refresh_token";
const LEGACY_ACCESS_TOKEN_KEYS = ["token", "auth_token", "accessToken"];
const LEGACY_REFRESH_TOKEN_KEYS = ["refreshToken", "refresh_token"];
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:4500";
let refreshPromise: Promise<string | null> | null = null;

const normalizeToken = (token: string | undefined | null) => {
  if (!token) return null;
  const cleaned = String(token).trim().replace(/^"+|"+$/g, "");
  if (!cleaned || cleaned.toLowerCase() === "null" || cleaned.toLowerCase() === "undefined") {
    return null;
  }
  return cleaned;
};

export const setTokens = (accessToken: string, refreshToken?: string) => {
  const normalizedAccessToken = normalizeToken(accessToken);
  const normalizedRefreshToken = normalizeToken(refreshToken);
  if (normalizedAccessToken) {
    try {
      sessionStorage.setItem(ACCESS_TOKEN_KEY, normalizedAccessToken);
    } catch {
      // ignore storage failures
    }
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, normalizedAccessToken);
    } catch {
      // ignore storage failures
    }
  }
  if (normalizedRefreshToken) {
    try {
      sessionStorage.setItem(REFRESH_TOKEN_KEY, normalizedRefreshToken);
    } catch {
      // ignore storage failures
    }
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, normalizedRefreshToken);
    } catch {
      // ignore storage failures
    }
  }
};

const getFromStorage = (storage: Storage | null, key: string) => {
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

export const getAccessToken = () => {
  const sessionToken = getFromStorage(typeof sessionStorage !== "undefined" ? sessionStorage : null, ACCESS_TOKEN_KEY);
  if (sessionToken) {
    return sessionToken;
  }

  const local = typeof localStorage !== "undefined" ? localStorage : null;
  const localToken = getFromStorage(local, ACCESS_TOKEN_KEY);
  if (localToken) {
    return localToken;
  }

  for (const key of LEGACY_ACCESS_TOKEN_KEYS) {
    const token = getFromStorage(local, key);
    if (token) {
      return token;
    }
  }

  return null;
};

export const getRefreshToken = () => {
  const sessionToken = getFromStorage(typeof sessionStorage !== "undefined" ? sessionStorage : null, REFRESH_TOKEN_KEY);
  if (sessionToken) {
    return sessionToken;
  }

  const local = typeof localStorage !== "undefined" ? localStorage : null;
  const localToken = getFromStorage(local, REFRESH_TOKEN_KEY);
  if (localToken) {
    return localToken;
  }

  for (const key of LEGACY_REFRESH_TOKEN_KEYS) {
    const token = getFromStorage(local, key);
    if (token) {
      return token;
    }
  }

  return null;
};

export const clearTokens = () => {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    LEGACY_ACCESS_TOKEN_KEYS.forEach((key) => localStorage.removeItem(key));
    LEGACY_REFRESH_TOKEN_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // no-op
  }
};

export const readTokensFromUrl = (): { accessToken?: string; refreshToken?: string } => {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search);

  const accessToken = hashParams.get("access_token") || queryParams.get("access_token") || undefined;
  const refreshToken = hashParams.get("refresh_token") || queryParams.get("refresh_token") || undefined;

  return { accessToken, refreshToken };
};

const resolveRefreshUrl = () => {
  const base = String(API_BASE || "").replace(/\/+$/, "");
  return `${base}/v1/admin/auth/refresh`;
};

export const refreshAccessToken = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = normalizeToken(getRefreshToken());
  if (!refreshToken) {
    return null;
  }

  refreshPromise = (async () => {
    try {
      const branchId = getActiveBranchId();
      const response = await fetch(resolveRefreshUrl(), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(branchId ? { "x-branch-id": branchId } : {}),
          Authorization: `Bearer ${refreshToken}`,
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        return null;
      }

      const payload = await response.json();
      const accessToken = normalizeToken(typeof payload?.accessToken === "string" ? payload.accessToken : null);
      const nextRefreshToken = normalizeToken(
        typeof payload?.refreshToken === "string" ? payload.refreshToken : refreshToken
      );
      if (!accessToken) {
        return null;
      }

      setTokens(accessToken, nextRefreshToken || undefined);
      return accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const decodeJwtPayload = (token: string) => {
  try {
    const cleaned = token.replace(/^Bearer\s+/i, "");
    const parts = cleaned.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
};

const getJwtExpiryMs = (token: string) => {
  const payload = decodeJwtPayload(token);
  const exp = payload && typeof payload.exp === "number" ? payload.exp : null;
  if (!exp) return null;
  return exp * 1000;
};

export const ensureFreshAccessToken = async (minTtlSeconds = 90) => {
  const current = normalizeToken(getAccessToken());
  if (!current) return null;

  const expiryMs = getJwtExpiryMs(current);
  if (!expiryMs) return current;

  const nowMs = Date.now();
  const minTtlMs = Math.max(0, minTtlSeconds) * 1000;
  if (expiryMs - nowMs > minTtlMs) {
    return current;
  }

  const refreshed = await refreshAccessToken();
  return normalizeToken(refreshed) || normalizeToken(getAccessToken());
};
