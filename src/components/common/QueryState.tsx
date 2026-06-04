import type { ReactNode } from "react";
import { isApiError } from "@/lib/api/client";
import { ErrorState } from "./ErrorState";

interface QueryLike<T> {
  status: "pending" | "error" | "success";
  data: T | undefined;
  error: unknown;
  refetch: () => unknown;
}

interface QueryStateProps<T> {
  query: QueryLike<T>;
  /** What to render while the query is loading (e.g. a skeleton). */
  pending: ReactNode;
  /** Title for the default error UI. Ignored when `renderError` is set. */
  errorTitle: string;
  /** Optional custom error UI (e.g. a 404 empty state). */
  renderError?: (error: unknown, retry: () => void) => ReactNode;
  /** Renders the successful result. */
  children: (data: T) => ReactNode;
}

/**
 * Collapses the pending / error / success ladder shared by every
 * React Query-backed view into a single declarative wrapper.
 */
export function QueryState<T>({
  query,
  pending,
  errorTitle,
  renderError,
  children,
}: QueryStateProps<T>) {
  if (query.status === "pending") return <>{pending}</>;

  if (query.status === "error") {
    const retry = () => query.refetch();
    if (renderError) return <>{renderError(query.error, retry)}</>;
    return (
      <ErrorState
        title={errorTitle}
        message={
          isApiError(query.error) ? query.error.message : "Please try again."
        }
        onRetry={retry}
      />
    );
  }

  return <>{children(query.data as T)}</>;
}
