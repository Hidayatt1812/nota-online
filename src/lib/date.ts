import { format, parseISO, isValid } from "date-fns";

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseISO(iso);
  if (!isValid(d)) return iso;
  d.setDate(d.getDate() + days);
  return format(d, "yyyy-MM-dd");
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return "—";
  const d = parseISO(iso);
  if (!isValid(d)) return iso;
  return format(d, "dd MMM yyyy");
}

export function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (!isValid(d)) return iso;
  return format(d, "dd MMM yyyy, HH:mm");
}

/** Invoice number token like INV-20260723-001 */
export function generateInvoiceNumber(prefix = "INV", sequence = 1): string {
  const stamp = format(new Date(), "yyyyMMdd");
  const seq = String(sequence).padStart(3, "0");
  return `${prefix}-${stamp}-${seq}`;
}
