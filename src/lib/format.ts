const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatLaunchDate(dateUtc: string): string {
  const d = new Date(dateUtc);
  return Number.isNaN(d.getTime()) ? "Unknown date" : DATE_FMT.format(d);
}

const DATE_TIME_FMT = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatLaunchDateTime(dateUtc: string): string {
  const d = new Date(dateUtc);
  return Number.isNaN(d.getTime())
    ? "Unknown date"
    : `${DATE_TIME_FMT.format(d)} UTC`;
}

const CURRENCY_FMT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number): string {
  return CURRENCY_FMT.format(value);
}
