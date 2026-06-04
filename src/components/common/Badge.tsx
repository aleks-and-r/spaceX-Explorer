import { clsx } from "@/lib/clsx";

interface LaunchStatusBadgeProps {
  success: boolean | null;
  upcoming: boolean;
}

export function LaunchStatusBadge({ success, upcoming }: LaunchStatusBadgeProps) {
  if (upcoming) {
    return (
      <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", "bg-accent/15 text-accent")}>
        Upcoming
      </span>
    );
  }
  if (success === true) {
    return (
      <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", "bg-green-500/15 text-green-400")}>
        Success
      </span>
    );
  }
  if (success === false) {
    return (
      <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", "bg-danger/15 text-danger")}>
        Failure
      </span>
    );
  }
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", "bg-surface-2 text-muted")}>
      Unknown
    </span>
  );
}
