import { apiFetch } from "./client";
import type { Launchpad } from "@/types/spacex";

export function getLaunchpad(
  id: string,
  signal?: AbortSignal,
): Promise<Launchpad> {
  return apiFetch<Launchpad>(`/launchpads/${id}`, { signal });
}
