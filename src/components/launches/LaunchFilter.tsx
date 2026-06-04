"use client";

import { useEffect, useState } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useDebounce } from "@/hooks/useDebounce";
import type { ResultFilter, SortField } from "@/lib/launchQuery";
import { Input } from "@/components/common/Input";
import { DateInput } from "@/components/common/DateInput";
import { Select } from "@/components/common/Select";
import { Button } from "@/components/common/Button";

const SEARCH_DEBOUNCE_MS = 300;

const TIMELINE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "past", label: "Past" },
  { value: "upcoming", label: "Upcoming" },
];

const OUTCOME_OPTIONS = [
  { value: "all", label: "All" },
  { value: "success", label: "Success" },
  { value: "failure", label: "Failure" },
];

const SORT_FIELD_OPTIONS = [
  { value: "date_utc", label: "Date" },
  { value: "name", label: "Name" },
];

export function LaunchFilters() {
  const { filters, setFilters } = useFilters();

  const [search, setSearch] = useState(filters.missionName);
  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedSearch !== filters.missionName)
      void setFilters({ missionName: debouncedSearch || null });
  }, [debouncedSearch, filters.missionName, setFilters]);

  useEffect(() => {
    setSearch(filters.missionName);
  }, [filters.missionName]);

  return (
    <section
      aria-label="Launch filters"
      className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-lg border border-border bg-surface/40 p-4"
    >
      <Select
        label="Timeline"
        id="timeline"
        value={
          filters.upcoming === null
            ? "all"
            : filters.upcoming
              ? "upcoming"
              : "past"
        }
        options={TIMELINE_OPTIONS}
        onChange={(e) => {
          const val = e.target.value;
          setFilters({
            upcoming: val === "upcoming" ? true : val === "past" ? false : null,
            result: val === "upcoming" ? "all" : filters.result,
          });
        }}
      />

      <Select
        label="Outcome"
        id="outcome"
        value={filters.result}
        disabled={filters.upcoming === true}
        options={OUTCOME_OPTIONS}
        onChange={(e) => setFilters({ result: e.target.value as ResultFilter })}
      />

      <Input
        label="Mission name"
        id="search"
        type="search"
        value={search}
        placeholder="Search missions…"
        onChange={(e) => setSearch(e.target.value)}
        className="w-56"
      />

      <DateInput
        label="From"
        id="date-from"
        value={filters.dateFrom ?? ""}
        max={filters.dateTo ?? undefined}
        onChange={(e) => setFilters({ dateFrom: e.target.value || null })}
      />

      <DateInput
        label="To"
        id="date-to"
        value={filters.dateTo ?? ""}
        min={filters.dateFrom ?? undefined}
        onChange={(e) => setFilters({ dateTo: e.target.value || null })}
      />

      <div className="flex items-end gap-2">
        <Select
          label="Sort by"
          id="sort-field"
          value={filters.sortField}
          options={SORT_FIELD_OPTIONS}
          onChange={(e) =>
            setFilters({ sortField: e.target.value as SortField })
          }
        />
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Sort ${filters.sortDir === "asc" ? "ascending" : "descending"}, toggle direction`}
          onClick={() =>
            setFilters({ sortDir: filters.sortDir === "asc" ? "desc" : "asc" })
          }
        >
          <span aria-hidden>{filters.sortDir === "asc" ? "↑" : "↓"}</span>
        </Button>
      </div>
    </section>
  );
}
