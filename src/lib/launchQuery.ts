import type { LaunchQuery } from "@/types/spacex";

export type ResultFilter = "all" | "success" | "failure";
export type SortField = "date_utc" | "name";
export type SortDir = "asc" | "desc";

export interface LaunchFilters {
  upcoming: boolean | null;
  result: ResultFilter;
  dateFrom: string | null;
  dateTo: string | null;
  missionName: string;
  sortField: SortField;
  sortDir: SortDir;
}

export const DEFAULT_FILTERS: LaunchFilters = {
  upcoming: null,
  result: "all",
  dateFrom: null,
  dateTo: null,
  missionName: "",
  sortField: "date_utc",
  sortDir: "desc",
};

export const PAGE_SIZE = 20;

export function buildLaunchQuery(
  filters: LaunchFilters,
  page: number,
  limit = PAGE_SIZE,
): LaunchQuery {
  const query: Record<string, unknown> = {};
  if (filters.upcoming !== null) query.upcoming = filters.upcoming;

  if (filters.upcoming !== true && filters.result !== "all") {
    query.success = filters.result === "success";
  }

  const dateBounds: Record<string, string> = {};
  if (filters.dateFrom)
    dateBounds.$gte = new Date(filters.dateFrom).toISOString();
  if (filters.dateTo) {
    const end = new Date(filters.dateTo);
    end.setUTCHours(23, 59, 59, 999);
    dateBounds.$lte = end.toISOString();
  }
  if (Object.keys(dateBounds).length > 0) query.date_utc = dateBounds;

  const trimmed = filters.missionName.trim();
  if (trimmed) query.name = { $regex: trimmed, $options: "i" };

  return {
    query,
    options: {
      page,
      limit,
      sort: { [filters.sortField]: filters.sortDir === "asc" ? 1 : -1 },
    },
  };
}
