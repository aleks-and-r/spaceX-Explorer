"use client";

import { useLaunchpad } from "@/hooks/useLaunchpad";
import { isApiError } from "@/lib/api/client";
import { Skeleton } from "@/components/common/Skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { DetailCard, StatList, type Stat } from "./DetailSection";

export function RelatedLaunchpad({ launchpadId }: { launchpadId: string }) {
  const { data: pad, status, error, refetch } = useLaunchpad(launchpadId);

  if (status === "pending") {
    return (
      <DetailCard title="Launchpad">
        <div className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </DetailCard>
    );
  }

  if (status === "error") {
    return (
      <DetailCard title="Launchpad">
        <ErrorState
          title="Couldn't load launchpad"
          message={isApiError(error) ? error.message : "Please try again."}
          onRetry={() => refetch()}
        />
      </DetailCard>
    );
  }

  const successRate =
    pad.launch_attempts > 0
      ? Math.round((pad.launch_successes / pad.launch_attempts) * 100)
      : null;

  const stats: Stat[] = [
    { label: "Location", value: `${pad.locality}, ${pad.region}` },
    { label: "Status", value: pad.status.replace(/\b\w/g, (c) => c.toUpperCase()) },
    { label: "Launch attempts", value: pad.launch_attempts },
    {
      label: "Successes",
      value:
        successRate != null
          ? `${pad.launch_successes} (${successRate}%)`
          : pad.launch_successes,
    },
  ];

  return (
    <DetailCard title="Launchpad">
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold">{pad.full_name || pad.name}</h3>
          {pad.details && (
            <p className="mt-1 text-sm text-muted">{pad.details}</p>
          )}
        </div>
        <StatList stats={stats} />
      </div>
    </DetailCard>
  );
}
