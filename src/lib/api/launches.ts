import { apiFetch } from "./client";
import type { Launch, LaunchQuery, PaginatedResponse } from "@/types/spacex";

export type LaunchStatsRow = Pick<
  Launch,
  "id" | "date_utc" | "success" | "upcoming"
>;

export async function getAllLaunchesForStats(
  signal?: AbortSignal,
): Promise<LaunchStatsRow[]> {
  const res = await apiFetch<PaginatedResponse<LaunchStatsRow>>(
    "/launches/query",
    {
      method: "POST",
      body: JSON.stringify({
        query: {},
        options: {
          pagination: false,
          sort: { date_utc: 1 },
          select: ["date_utc", "success", "upcoming"],
        },
      }),
      signal,
    },
  );
  return res.docs;
}

export function queryLaunches(
  body: LaunchQuery,
  signal?: AbortSignal,
): Promise<PaginatedResponse<Launch>> {
  return apiFetch<PaginatedResponse<Launch>>("/launches/query", {
    method: "POST",
    body: JSON.stringify(body),
    signal,
  });
}

export function getLaunch(id: string, signal?: AbortSignal): Promise<Launch> {
  return apiFetch<Launch>(`/launches/${id}`, { signal });
}

export async function getLaunchesByIds(
  ids: string[],
  signal?: AbortSignal,
): Promise<Launch[]> {
  if (ids.length === 0) return [];
  const res = await queryLaunches(
    {
      query: { _id: { $in: ids } },
      options: { page: 1, limit: ids.length, sort: { date_utc: -1 } },
    },
    signal,
  );
  return res.docs;
}
