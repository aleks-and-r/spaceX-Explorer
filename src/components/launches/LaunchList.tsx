"use client";

import { useEffect, useRef } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import type { Launch } from "@/types/spacex";
import { LaunchCard, LAUNCH_CARD_HEIGHT } from "./LaunchCard";
import { LaunchCardSkeleton } from "./LaunchSkeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/common/Button";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const GAP = 12;
const ROW_HEIGHT = LAUNCH_CARD_HEIGHT + GAP;

export interface LaunchListProps {
  launches: Launch[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: () => void;
  isFavorite?: (id: string) => boolean;
  onToggleFavorite?: (id: string) => void;
}

export function LaunchList({
  launches,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
  isFavorite,
  onToggleFavorite,
}: LaunchListProps) {
  const reducedMotion = useReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const virtualizer = useWindowVirtualizer({
    count: launches.length,
    estimateSize: () => ROW_HEIGHT,
    overscan: 6,
    scrollMargin: listRef.current?.offsetTop ?? 0,
  });

  useEffect(() => {
    if (
      reducedMotion ||
      !hasNextPage ||
      isFetchingNextPage ||
      isFetchNextPageError
    )
      return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) fetchNextPage();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    reducedMotion,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    launches.length,
  ]);

  const items = virtualizer.getVirtualItems();

  return (
    <div>
      <ul
        ref={listRef}
        aria-label="Launches"
        className="relative w-full list-none"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {items.map((item) => {
          const launch = launches[item.index];
          if (!launch) return null;
          return (
            <li
              key={launch.id}
              className="absolute left-0 top-0 w-full"
              style={{
                height: LAUNCH_CARD_HEIGHT,
                transform: `translateY(${item.start - virtualizer.options.scrollMargin}px)`,
              }}
            >
              <LaunchCard
                launch={launch}
                isFavorite={isFavorite?.(launch.id)}
                onToggleFavorite={onToggleFavorite}
              />
            </li>
          );
        })}
      </ul>

      <div className="mt-3">
        {isFetchNextPageError ? (
          <ErrorState
            title="Couldn't load more launches"
            message="The next page failed to load. Your current results are still here."
            onRetry={fetchNextPage}
          />
        ) : isFetchingNextPage ? (
          <div aria-hidden>
            <LaunchCardSkeleton />
          </div>
        ) : hasNextPage && reducedMotion ? (
          <div className="flex justify-center">
            <Button variant="secondary" onClick={fetchNextPage}>
              Load more
            </Button>
          </div>
        ) : null}

        {hasNextPage && !reducedMotion && (
          <div ref={sentinelRef} aria-hidden className="h-px w-full" />
        )}
      </div>
    </div>
  );
}
