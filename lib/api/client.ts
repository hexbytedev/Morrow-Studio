// The axios instance for the Go backend (salon-backend).
//
// Requests with `authed: true` get `Authorization: Bearer <token>` from the
// request interceptor. On a 401 the response interceptor gets a new token and
// repeats the request once. When the auth server says the session is over, the
// handler set with `setSessionExpiredHandler` runs.

import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { ApiError } from "./error";
import { readAccessToken, refreshAccessToken } from "./token";

export { ApiError } from "./error";
export { clearAccessToken } from "./token";

export const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8999"}/api/v1`;

declare module "axios" {
  interface AxiosRequestConfig {
    /** Send the access token. */
    authed?: boolean;
    /** Set by the interceptor: this request was already repeated. */
    retried?: boolean;
  }
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: { Accept: "application/json" },
});

let sessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  sessionExpired = handler;
}

function endSession(): ApiError {
  sessionExpired?.();
  return new ApiError("Your session has ended. Sign in again.", 401);
}

http.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (!config.authed) return config;
  const token = readAccessToken() ?? (await refreshAccessToken());
  if (!token) throw endSession();
  config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

http.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) throw error;
  const config = error.config;
  if (error.response?.status !== 401 || !config?.authed || config.retried) {
    throw await toApiError(error);
  }

  config.retried = true;
  // Another request may have refreshed while this one was on its way.
  const current = readAccessToken();
  const token =
    current && config.headers.get("Authorization") !== `Bearer ${current}`
      ? current
      : await refreshAccessToken();
  if (!token) throw endSession();
  config.headers.set("Authorization", `Bearer ${token}`);
  return http(config);
});

async function toApiError(error: AxiosError): Promise<ApiError> {
  const res = error.response;
  if (!res) return new ApiError("Could not reach the server. Check your connection.", 0);

  let body: unknown = res.data;
  if (typeof Blob !== "undefined" && body instanceof Blob) {
    try {
      body = JSON.parse(await body.text());
    } catch {
      body = null;
    }
  }
  // 401 answers with `error`, everything else with `message`; 429 is plain text.
  const data = (typeof body === "object" && body ? body : {}) as {
    message?: string;
    error?: string;
    fields?: Record<string, string>;
  };
  const message =
    res.status === 429
      ? "Too many requests. Wait a minute, then try again."
      : (data.message ?? data.error ?? `Request failed (${res.status})`);
  return new ApiError(message, res.status, data.fields);
}

/** Call the backend and return the body. Throws ApiError on any failure. */
export async function apiFetch<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await http.request<T>({ url, ...config });
  return res.data;
}

/** Build a query string from defined values; arrays are comma-joined. */
export function query(
  params: Record<string, string | number | boolean | number[] | null | undefined>
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length) search.set(key, value.join(","));
    } else {
      search.set(key, String(value));
    }
  }
  const s = search.toString();
  return s ? `?${s}` : "";
}
