// The backend's access token: a JWT from the auth server (GET /api/auth/token),
// kept in a cookie until it expires. The session cookie of the auth server is
// what "refreshes" it. JavaScript writes this cookie, so it cannot be HttpOnly.

import axios from "axios";
import { ApiError } from "./error";

const COOKIE = "morrow_access_token";
const AUTH_SERVER_URL = process.env.NEXT_PUBLIC_AUTH_SERVER_URL ?? "";

/** Bumped on every clear, so a refresh that started earlier cannot write. */
let generation = 0;
let inflight: Promise<string | null> | null = null;

function expiresAt(token: string): number | null {
  try {
    const payload = token.split(".")[1] ?? "";
    const { exp } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function writeCookie(value: string, maxAge: number) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; SameSite=Strict${secure}`;
}

export function readAccessToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return match?.[1] || null;
}

/** Forget the token: on sign-in, sign-out and account changes. */
export function clearAccessToken(): void {
  generation += 1;
  inflight = null;
  if (typeof document !== "undefined") writeCookie("", 0);
}

/**
 * Get a new token and save it in the cookie. Concurrent callers share one
 * request. Returns null when the session is over (the auth server answers 401);
 * throws ApiError when the auth server cannot answer right now.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (inflight) return inflight;
  const started = generation;

  const fetchToken = async () => {
    try {
      const { data } = await axios.get<{ token?: string }>(`${AUTH_SERVER_URL}/api/auth/token`, {
        withCredentials: true,
      });
      const token = data.token ?? null;
      if (token && started === generation) {
        const exp = expiresAt(token) ?? Date.now() + 5 * 60_000;
        // Drop it 30 s early, so a request does not leave with a token about to expire.
        writeCookie(token, Math.max(0, Math.floor((exp - Date.now()) / 1000) - 30));
      }
      return token;
    } catch (err) {
      const status = axios.isAxiosError(err) ? (err.response?.status ?? 0) : 0;
      if (status === 401) return null;
      throw new ApiError("Could not reach the sign-in server. Try again in a moment.", status);
    }
  };

  const request: Promise<string | null> = fetchToken().finally(() => {
    if (inflight === request) inflight = null;
  });
  inflight = request;
  return request;
}
