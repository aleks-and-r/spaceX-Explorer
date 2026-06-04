"use client";

import { useQuery } from "@tanstack/react-query";
import { getRocket } from "@/lib/api/rockets";
import { queryKeys, STALE_TIME } from "@/lib/queryKeys";
import type { Rocket } from "@/types/spacex";

export function useRocket(id: string | undefined) {
  return useQuery<Rocket>({
    queryKey: queryKeys.rocket(id ?? ""),
    queryFn: ({ signal }) => getRocket(id as string, signal),
    enabled: Boolean(id),
    staleTime: STALE_TIME.rocket,
  });
}
