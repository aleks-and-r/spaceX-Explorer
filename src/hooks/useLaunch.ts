"use client";

import { useQuery } from "@tanstack/react-query";
import { getLaunch } from "@/lib/api/launches";
import { isApiError } from "@/lib/api/client";
import { queryKeys, STALE_TIME } from "@/lib/queryKeys";
import type { Launch } from "@/types/spacex";

export function useLaunch(id: string) {
  return useQuery<Launch>({
    queryKey: queryKeys.launch(id),
    queryFn: ({ signal }) => getLaunch(id, signal),
    staleTime: STALE_TIME.launch,
    retry: (failureCount, error) =>
      isApiError(error) && error.status === 404 ? false : failureCount < 1,
  });
}
