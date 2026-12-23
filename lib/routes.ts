// Pages that need a session. proxy.ts repeats this list in its `matcher`.
export const PROTECTED_ROUTES = [
  "/dashboard",
  "/settings",
  "/bookings",
  "/account",
  "/studio",
  "/staff",
  "/platform",
];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

/** A `callbackURL` from the address bar, only if it stays on this site. */
export function safeCallback(value: string | null | undefined, fallback = "/dashboard"): string {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback;
}
