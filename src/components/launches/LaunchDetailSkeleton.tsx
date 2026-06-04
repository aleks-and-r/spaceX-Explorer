import { Skeleton } from "@/components/common/Skeleton";

export function LaunchDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-8 pb-16">
      <Skeleton className="h-4 w-32" />

      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Skeleton className="h-28 w-28 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-6 w-24" />
        </div>
      </div>

      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>

      <span className="sr-only">Loading launch details…</span>
    </div>
  );
}
