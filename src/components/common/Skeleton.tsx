import { clsx } from "@/lib/clsx";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx("shimmer rounded-md bg-surface-2", className)}
      aria-hidden
    />
  );
}
