import type { Locale } from "@/lib/i18n";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

/**
 * Returns today's date in YYYY-MM-DD format in IST (Asia/Kolkata).
 */
export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Returns current month in YYYY-MM format in IST (Asia/Kolkata).
 */
export function getCurrentMonthIST(): string {
  return getTodayIST().slice(0, 7);
}

export function isValidDateString(value: string | undefined): value is string {
  if (!value || !DATE_REGEX.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidMonthString(value: string | undefined): value is string {
  if (!value || !MONTH_REGEX.test(value)) return false;
  const [, m] = value.split("-").map(Number);
  return m >= 1 && m <= 12;
}

export function getMonthBounds(monthStr: string): {
  firstDay: string;
  lastDay: string;
  year: number;
  month: number;
} {
  const [year, month] = monthStr.split("-").map(Number);
  const lastDayNum = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const paddedMonth = String(month).padStart(2, "0");
  return {
    firstDay: `${year}-${paddedMonth}-01`,
    lastDay: `${year}-${paddedMonth}-${String(lastDayNum).padStart(2, "0")}`,
    year,
    month,
  };
}

export function shiftMonthString(monthStr: string, deltaMonths: number): string {
  const [y, m] = monthStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/**
 * Shifts a YYYY-MM-DD string by `deltaDays` without local timezone drift.
 */
export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(
  dateStr: string,
  locale: Locale = "en",
  monthStyle: "short" | "long" = "short"
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const intlLocale =
    locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";

  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: monthStyle,
  }).format(dt);
}

export function formatMonthYear(monthStr: string, locale: Locale = "en"): string {
  const [y, m] = monthStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  const intlLocale =
    locale === "hi" ? "hi-IN" : locale === "mr" ? "mr-IN" : "en-IN";

  return new Intl.DateTimeFormat(intlLocale, {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(dt);
}
