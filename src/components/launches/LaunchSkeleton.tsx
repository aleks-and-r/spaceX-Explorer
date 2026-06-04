import { Skeleton } from "@/components/common/Skeleton";
import { LAUNCH_CARD_HEIGHT } from "./LaunchCard";

export function LaunchCardSkeleton() {
  return (
    <div
      className="flex gap-4 rounded-lg border border-border bg-surface p-4"
      style={{ height: LAUNCH_CARD_HEIGHT }}
    >
      <Skeleton className="h-20 w-20 shrink-0" />
      <div className="flex-1 space-y-3 py-1">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-5 w-24" />
      </div>
    </div>
  );
}

export function LaunchListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading launches"
      aria-busy="true"
      className="space-y-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <LaunchCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading launches…</span>
    </div>
  );
}
