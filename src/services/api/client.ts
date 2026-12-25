import {
  API_BASE_URL,
  REFRESH_TOKEN_STORAGE_KEY,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from "@/constants";
import type { ApiErrorPayload, AuthUser, LoginResponse } from "@/types";
import { humanizeValidationIssue, toUserFriendlyError } from "@/utils/error";

async function extractApiErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const errBody = (await response.json()) as ApiErrorPayload;
    const details = errBody.error?.details;
    if (Array.isArray(details) && details.length > 0) {
      const formatted = details
        .map((d) => humanizeValidationIssue(d.field, d.issue))
        .filter(Boolean);
      if (formatted.length > 0) {
        return toUserFriendlyError(formatted.join(" "), fallback);
      }
    }
    if (errBody.error?.message) {
      return toUserFriendlyError(errBody.error.message, fallback);
    }
  } catch {
    // ignore non-json error response
  }
  return fallback;
}

let activeRefreshPromise: Promise<string | null> | null = null;

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveAuthSession(
  token: string,
  user: AuthUser,
  refreshToken?: string,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  if (refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    const refreshToken = getStoredRefreshToken();
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        clearAuthSession();
        return null;
      }

      const payload = (await response.json()) as { data: LoginResponse };
      saveAuthSession(
        payload.data.token,
        payload.data.user,
        payload.data.refreshToken,
      );
      return payload.data.token;
    } catch {
      clearAuthSession();
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true,
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (
    !headers.has("Content-Type") &&
    options.body !== undefined &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (
    response.status === 401 &&
    allowRetry &&
    !path.startsWith("/api/v1/auth/login") &&
    !path.startsWith("/api/v1/auth/refresh")
  ) {
    const nextToken = await refreshAccessTokenSingleFlight();
    if (nextToken) {
      return apiRequest<T>(path, options, false);
    }
  }

  if (!response.ok) {
    const message = await extractApiErrorMessage(
      response,
      `Request failed (${response.status})`,
    );
    throw new Error(message);
  }

  const payload = (await response.json()) as { data: T };
  return payload.data;
}

export async function apiBlobRequest(
  path: string,
  allowRetry = true,
): Promise<Blob> {
  const token = getStoredToken();
  const headers = new Headers();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "GET",
      headers,
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (response.status === 401 && allowRetry) {
    const nextToken = await refreshAccessTokenSingleFlight();
    if (nextToken) {
      return apiBlobRequest(path, false);
    }
  }

  if (!response.ok) {
    const message = await extractApiErrorMessage(
      response,
      `Export failed (${response.status})`,
    );
    throw new Error(message);
  }

  return response.blob();
}
