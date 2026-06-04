"use client";

import { useQuery } from "@tanstack/react-query";
import { getLaunchpad } from "@/lib/api/launchpads";
import { queryKeys, STALE_TIME } from "@/lib/queryKeys";
import type { Launchpad } from "@/types/spacex";

export function useLaunchpad(id: string | undefined) {
  return useQuery<Launchpad>({
    queryKey: queryKeys.launchpad(id ?? ""),
    queryFn: ({ signal }) => getLaunchpad(id as string, signal),
    enabled: Boolean(id),
    staleTime: STALE_TIME.launchpad,
  });
}
