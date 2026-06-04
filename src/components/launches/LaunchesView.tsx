"use client";

import { useEffect, useMemo } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useLaunches } from "@/hooks/useLaunches";
import { useFavorites } from "@/hooks/useFavorites";
import { isApiError } from "@/lib/api/client";
import type { LaunchFilters as Filters } from "@/lib/launchQuery";
import { LaunchFilters } from "./LaunchFilter";
import { LaunchList } from "./LaunchList";
import { LaunchListSkeleton } from "./LaunchSkeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { EmptyState } from "@/components/common/EmptyState";

const SCROLL_KEY = "spacex:launches:scrollY";

function emptyMessage(filters: Filters): { title: string; message: string } {
  if (filters.missionName.trim()) {
    return {
      title: `No launches match "${filters.missionName.trim()}"`,
      message: "Try a different search term or clear your filters.",
    };
  }
  if (filters.upcoming) {
    return {
      title: "No upcoming launches scheduled",
      message: "Check back later, or browse past launches.",
    };
  }
  if (filters.result === "failure") {
    return {
      title: "No failed launches found",
      message: "Every launch in this range was a success.",
    };
  }
  if (filters.result === "success") {
    return {
      title: "No successful launches found",
      message: "Try widening your date range or filters.",
    };
  }
  return { title: "No launches found", message: "Try adjusting your filters." };
}

export function LaunchesView() {
  const { filters, queryBody } = useFilters();
  const { isFavorite, toggle } = useFavorites();
  const {
    data,
    status,
    error,
    refetch,
    isFetching,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useLaunches(queryBody);

  const launches = useMemo(
    () => data?.pages.flatMap((p) => p.docs) ?? [],
    [data],
  );
  const totalDocs = data?.pages[0]?.totalDocs ?? 0;

  useEffect(() => {
    if (!launches.length) return;
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (saved) {
      window.scrollTo(0, Number(saved));
      sessionStorage.removeItem(SCROLL_KEY);
    }
  }, [launches.length]);

  useEffect(() => {
    const save = () => sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Launches</h1>
        <p aria-live="polite" className="mt-1 text-sm text-muted">
          {status === "pending"
            ? "Loading launches…"
            : `Showing ${launches.length} of ${totalDocs} launches`}
        </p>
      </div>

      <LaunchFilters />

      <div aria-busy={isFetching}>
        {status === "pending" ? (
          <LaunchListSkeleton />
        ) : status === "error" ? (
          <ErrorState
            title="Couldn't load launches"
            message={isApiError(error) ? error.message : "Please try again."}
            onRetry={() => refetch()}
          />
        ) : launches.length === 0 ? (
          <EmptyState {...emptyMessage(filters)} />
        ) : (
          <LaunchList
            launches={launches}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isFetchNextPageError={isFetchNextPageError}
            fetchNextPage={() => void fetchNextPage()}
            isFavorite={isFavorite}
            onToggleFavorite={toggle}
          />
        )}
      </div>
    </div>
  );
}
