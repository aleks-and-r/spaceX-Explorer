type ClassValue = string | number | null | false | undefined;

/** Minimal class-name joiner — keeps conditional Tailwind classes readable. */
export function clsx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
