export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const thb = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 0,
});

/** Format a number (baht) for display, e.g. 1290 -> "฿1,290". */
export function formatBaht(value: number): string {
  return thb.format(value);
}

const thaiDate = new Intl.DateTimeFormat("th-TH", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const thaiDateTime = new Intl.DateTimeFormat("th-TH", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** ISO string -> short Thai date, e.g. "28 ส.ค. 2569". */
export function formatThaiDate(iso: string): string {
  return thaiDate.format(new Date(iso));
}

/** ISO string -> short Thai date + time, e.g. "28 ส.ค. 2569 09:40". */
export function formatThaiDateTime(iso: string): string {
  return thaiDateTime.format(new Date(iso));
}

/** Human-facing short code for an order id, e.g. "YQGPMZ8J". */
export function orderCode(id: string): string {
  return id.slice(-8).toUpperCase();
}
