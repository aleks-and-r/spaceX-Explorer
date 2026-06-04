import { apiFetch } from "./client";
import type { Rocket } from "@/types/spacex";

export function getRocket(id: string, signal?: AbortSignal): Promise<Rocket> {
  return apiFetch<Rocket>(`/rockets/${id}`, { signal });
}
