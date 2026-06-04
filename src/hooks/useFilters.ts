"use client";

import { useCallback, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  DEFAULT_FILTERS,
  buildLaunchQuery,
  type LaunchFilters,
  type ResultFilter,
  type SortDir,
  type SortField,
} from "@/lib/launchQuery";

type FilterPatch = Partial<{
  [K in keyof LaunchFilters]: LaunchFilters[K] | null;
}>;

const RESULTS: ResultFilter[] = ["all", "success", "failure"];
const SORT_FIELDS: SortField[] = ["date_utc", "name"];
const SORT_DIRS: SortDir[] = ["asc", "desc"];

function parseFilters(searchParams: URLSearchParams): LaunchFilters {
  const result = searchParams.get("result") ?? "";
  const sortField = searchParams.get("sortField") ?? "";
  const sortDir = searchParams.get("sortDir") ?? "";
  const upcomingRaw = searchParams.get("upcoming");
  return {
    upcoming:
      upcomingRaw === "true" ? true : upcomingRaw === "false" ? false : null,
    result: (RESULTS.includes(result as ResultFilter)
      ? result
      : DEFAULT_FILTERS.result) as ResultFilter,
    dateFrom: searchParams.get("dateFrom"),
    dateTo: searchParams.get("dateTo"),
    missionName: searchParams.get("missionName") ?? DEFAULT_FILTERS.missionName,
    sortField: (SORT_FIELDS.includes(sortField as SortField)
      ? sortField
      : DEFAULT_FILTERS.sortField) as SortField,
    sortDir: (SORT_DIRS.includes(sortDir as SortDir)
      ? sortDir
      : DEFAULT_FILTERS.sortDir) as SortDir,
  };
}

function toSearchParams(filters: LaunchFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.upcoming !== null)
    params.set("upcoming", String(filters.upcoming));
  if (filters.result !== DEFAULT_FILTERS.result)
    params.set("result", filters.result);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.missionName !== DEFAULT_FILTERS.missionName)
    params.set("missionName", filters.missionName);
  if (filters.sortField !== DEFAULT_FILTERS.sortField)
    params.set("sortField", filters.sortField);
  if (filters.sortDir !== DEFAULT_FILTERS.sortDir)
    params.set("sortDir", filters.sortDir);
  return params;
}

export function useFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const setFilters = useCallback(
    (patch: FilterPatch) => {
      const next = { ...filters };
      (Object.keys(patch) as (keyof LaunchFilters)[]).forEach((key) => {
        const val = patch[key];
        (next as Record<string, unknown>)[key] = val ?? DEFAULT_FILTERS[key];
      });
      const params = toSearchParams(next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    },
    [filters, pathname, router],
  );

  const queryBody = useMemo(() => buildLaunchQuery(filters, 1), [filters]);

  return { filters, setFilters, queryBody };
}
