import type { ApiErrorShape } from "@/types/spacex";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_SPACEX_API_URL ?? "https://api.spacexdata.com/v4";

export class ApiError extends Error implements ApiErrorShape {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

const MAX_RETRIES = 3;

function backoffMs(attempt: number): number {
  return 1000 * 2 ** attempt;
}

function retryAfterMs(header: string | null): number {
  if (!header) return 1000;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(header);
  if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  return 1000;
}

function delay(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (init?.signal?.aborted) {
      throw init.signal.reason ?? new DOMException("Aborted", "AbortError");
    }

    let response: Response;
    try {
      response = await fetch(url, { ...init, headers });
    } catch (error) {
      // Network failures (not aborts) are retryable like 5xx.
      if (error instanceof DOMException && error.name === "AbortError")
        throw error;
      lastError = error;
      if (attempt < MAX_RETRIES) {
        await delay(backoffMs(attempt), init?.signal);
        continue;
      }
      throw new ApiError(
        0,
        error instanceof Error ? error.message : "Network error",
      );
    }

    if (response.ok) {
      const text = await response.text();
      return (text ? JSON.parse(text) : null) as T;
    }

    if (isRetryableStatus(response.status) && attempt < MAX_RETRIES) {
      const waitMs =
        response.status === 429
          ? retryAfterMs(response.headers.get("Retry-After"))
          : backoffMs(attempt);
      await delay(waitMs, init?.signal);
      continue;
    }

    const message = await safeErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  throw new ApiError(
    0,
    lastError instanceof Error
      ? lastError.message
      : "Request failed after retries",
  );
}

async function safeErrorMessage(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text)
      return response.statusText || `Request failed (${response.status})`;
    const parsed: unknown = JSON.parse(text);
    if (
      parsed &&
      typeof parsed === "object" &&
      "error" in parsed &&
      typeof (parsed as { error: unknown }).error === "string"
    ) {
      return (parsed as { error: string }).error;
    }
    return text;
  } catch {
    return response.statusText || `Request failed (${response.status})`;
  }
}
