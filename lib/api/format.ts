// Display helpers: German locale, Berlin time.

const LOCALE = "de-DE";
const TIME_ZONE = "Europe/Berlin";

const priceFormatters = new Map<string, Intl.NumberFormat>();

/** 4500 → "45,00 €". */
export function formatPrice(cents: number, currency = "EUR"): string {
  let formatter = priceFormatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, { style: "currency", currency });
    priceFormatters.set(currency, formatter);
  }
  return formatter.format(cents / 100);
}

/**
 * Parse an ISO timestamp, or a plain "YYYY-MM-DD" date (read as noon UTC so
 * it shows as the same calendar day in Berlin).
 */
function toDate(value: string | Date): Date {
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(`${value}T12:00:00Z`);
  return new Date(value);
}

/** "Fr., 19. Dez. 2026" by default. */
export function formatDate(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, ...options }).format(
    toDate(value)
  );
}

/** "14:30". A bare "HH:MM" (shop-local) is returned as is. */
export function formatTime(value: string | Date): string {
  if (typeof value === "string" && /^\d{2}:\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(toDate(value));
}

/** "Fr., 19. Dez. 2026, 14:30". */
export function formatDateTime(value: string | Date): string {
  return `${formatDate(value)}, ${formatTime(value)}`;
}

/** 90 → "1 Std. 30 Min.", 45 → "45 Min.". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} Min.`;
  return m ? `${h} Std. ${m} Min.` : `${h} Std.`;
}

/** Today's date in Berlin as "YYYY-MM-DD" (the backend's date format). */
export function todayInBerlin(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
}
