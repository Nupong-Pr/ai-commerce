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
