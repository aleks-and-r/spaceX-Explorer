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
