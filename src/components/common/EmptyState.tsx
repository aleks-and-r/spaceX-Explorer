interface EmptyStateProps {
  title: string;
  message: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface/40 px-6 py-12 text-center">
      <p className="font-semibold text-fg">{title}</p>
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}
