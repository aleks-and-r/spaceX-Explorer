"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { queryLaunches } from "@/lib/api/launches";
import { queryKeys, STALE_TIME } from "@/lib/queryKeys";
import type { LaunchQuery, PaginatedResponse, Launch } from "@/types/spacex";

export function useLaunches(queryBody: LaunchQuery) {
  return useInfiniteQuery<PaginatedResponse<Launch>>({
    queryKey: queryKeys.launchesInfinite(queryBody),
    queryFn: ({ pageParam, signal }) =>
      queryLaunches(
        {
          ...queryBody,
          options: { ...queryBody.options, page: pageParam as number },
        },
        signal,
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.hasNextPage ? lastPage.nextPage : undefined,
    staleTime: STALE_TIME.launches,
  });
}
