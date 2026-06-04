"use client";

import Link from "next/link";
import { useLaunch } from "@/hooks/useLaunch";
import { isApiError } from "@/lib/api/client";
import { ErrorState } from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";
import { QueryState } from "@/components/common/QueryState";
import { LaunchDetail } from "./LaunchDetail";
import { LaunchDetailSkeleton } from "./LaunchDetailSkeleton";

export function LaunchDetailView({ id }: { id: string }) {
  const query = useLaunch(id);

  return (
    <QueryState
      query={query}
      errorTitle="Couldn't load this launch"
      pending={<LaunchDetailSkeleton />}
      renderError={(error, retry) => (
        <div className="space-y-6 pb-16">
          <Link
            href="/launches"
            className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            ← Back to launches
          </Link>
          {isApiError(error) && error.status === 404 ? (
            <EmptyState
              title="Launch not found"
              message="We couldn't find a launch with that ID. It may have been removed."
            />
          ) : (
            <ErrorState
              title="Couldn't load this launch"
              message={isApiError(error) ? error.message : "Please try again."}
              onRetry={retry}
            />
          )}
        </div>
      )}
    >
      {(launch) => <LaunchDetail launch={launch} />}
    </QueryState>
  );
}
