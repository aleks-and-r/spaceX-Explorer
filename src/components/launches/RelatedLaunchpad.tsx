"use client";

import { useLaunchpad } from "@/hooks/useLaunchpad";
import { Skeleton } from "@/components/common/Skeleton";
import { QueryState } from "@/components/common/QueryState";
import { DetailCard, StatList, type Stat } from "./DetailSection";

export function RelatedLaunchpad({ launchpadId }: { launchpadId: string }) {
  const query = useLaunchpad(launchpadId);

  return (
    <DetailCard title="Launchpad">
      <QueryState
        query={query}
        errorTitle="Couldn't load launchpad"
        pending={
          <div className="space-y-3">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        }
      >
        {(pad) => {
          const successRate =
            pad.launch_attempts > 0
              ? Math.round((pad.launch_successes / pad.launch_attempts) * 100)
              : null;

          const stats: Stat[] = [
            { label: "Location", value: `${pad.locality}, ${pad.region}` },
            {
              label: "Status",
              value: pad.status.replace(/\b\w/g, (c) => c.toUpperCase()),
            },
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
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">{pad.full_name || pad.name}</h3>
                {pad.details && (
                  <p className="mt-1 text-sm text-muted">{pad.details}</p>
                )}
              </div>
              <StatList stats={stats} />
            </div>
          );
        }}
      </QueryState>
    </DetailCard>
  );
}
