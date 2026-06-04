"use client";

import { useRocket } from "@/hooks/useRocket";
import { isApiError } from "@/lib/api/client";
import { formatCurrency } from "@/lib/format";
import { Skeleton } from "@/components/common/Skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { DetailCard, StatList, type Stat } from "./DetailSection";
import { ExternalLink } from "./ExternalLink";

function dimension(m: number | null, ft: number | null): string {
  if (m == null) return "";
  return ft == null ? `${m} m` : `${m} m (${ft} ft)`;
}

export function RelatedRocket({ rocketId }: { rocketId: string }) {
  const { data: rocket, status, error, refetch } = useRocket(rocketId);

  if (status === "pending") {
    return (
      <DetailCard title="Rocket">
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
      <DetailCard title="Rocket">
        <ErrorState
          title="Couldn't load rocket"
          message={isApiError(error) ? error.message : "Please try again."}
          onRetry={() => refetch()}
        />
      </DetailCard>
    );
  }

  const stats: Stat[] = [
    { label: "Type", value: rocket.type },
    { label: "Status", value: rocket.active ? "Active" : "Retired" },
    {
      label: "Success rate",
      value:
        rocket.success_rate_pct != null
          ? `${rocket.success_rate_pct}%`
          : null,
    },
    { label: "First flight", value: rocket.first_flight },
    { label: "Height", value: dimension(rocket.height.meters, rocket.height.feet) },
    {
      label: "Cost per launch",
      value: rocket.cost_per_launch
        ? formatCurrency(rocket.cost_per_launch)
        : null,
    },
  ];

  return (
    <DetailCard title="Rocket">
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold">{rocket.name}</h3>
          {rocket.description && (
            <p className="mt-1 text-sm text-muted">{rocket.description}</p>
          )}
        </div>
        <StatList stats={stats} />
        {rocket.wikipedia && (
          <ExternalLink href={rocket.wikipedia}>Wikipedia</ExternalLink>
        )}
      </div>
    </DetailCard>
  );
}
