import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";

/** Format a number as Philippine Peso, e.g. ₱1,250.00 */
export function peso(amount: number | null | undefined, opts?: { decimals?: boolean }): string {
  const n = Number(amount ?? 0);
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: opts?.decimals === false ? 0 : 2,
    maximumFractionDigits: opts?.decimals === false ? 0 : 2,
  }).format(n);
}

/** Compact peso for KPI cards, e.g. ₱1.2M, ₱45.0K */
export function pesoCompact(amount: number | null | undefined): string {
  const n = Number(amount ?? 0);
  if (Math.abs(n) >= 1_000_000) return `₱${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `₱${(n / 1_000).toFixed(1)}K`;
  return peso(n, { decimals: false });
}

export function num(n: number | null | undefined): string {
  return new Intl.NumberFormat("en-PH").format(Number(n ?? 0));
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const d = typeof value === "string" ? parseISO(value) : value;
  return isValid(d) ? d : null;
}

export function fmtDate(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? format(d, "MMM d, yyyy") : "—";
}

export function fmtDateTime(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? format(d, "MMM d, yyyy h:mm a") : "—";
}

export function fmtTime(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? format(d, "h:mm a") : "—";
}

export function fromNow(value: string | Date | null | undefined): string {
  const d = toDate(value);
  return d ? formatDistanceToNow(d, { addSuffix: true }) : "—";
}

/** Normalize a PH mobile number to +63 9XX XXX XXXX-ish display. */
export function fmtPhone(phone: string | null | undefined): string {
  if (!phone) return "—";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("09")) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

/** Human ETA from minutes, e.g. "1h 12m" or "8m". */
export function fmtEta(minutes: number | null | undefined): string {
  const m = Math.max(0, Math.round(Number(minutes ?? 0)));
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/** Generate a J&T-style tracking code, e.g. BYH-7QK2M4P. */
export function newTrackingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let body = "";
  for (let i = 0; i < 7; i++) {
    body += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `BYH-${body}`;
}

/** True when a document has expired or will within 30 days. */
export function expiresSoon(date: string | null): boolean {
  return date !== null && +new Date(date) < Date.now() + 30 * 86_400_000;
}
