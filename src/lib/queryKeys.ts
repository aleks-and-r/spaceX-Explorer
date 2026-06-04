import type { LaunchQuery } from "@/types/spacex";

export const STALE_TIME = {
  launches: 1000 * 60 * 5,
  launch: 1000 * 60 * 10,
  rocket: 1000 * 60 * 60,
  launchpad: 1000 * 60 * 60,
};

export const queryKeys = {
  launchesInfinite: (query: LaunchQuery) =>
    ["launches", "infinite", query] as const,
  launch: (id: string) => ["launches", id] as const,
  rocket: (id: string) => ["rockets", id] as const,
  launchpad: (id: string) => ["launchpads", id] as const,
};
