import type { ReactNode } from "react";

interface DetailCardProps {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}

export function DetailCard({ title, aside, children }: DetailCardProps) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export interface Stat {
  label: string;
  value: ReactNode;
}

export function StatList({ stats }: { stats: Stat[] }) {
  const visible = stats.filter(
    (s) => s.value !== null && s.value !== undefined && s.value !== "",
  );
  if (visible.length === 0) return null;
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
      {visible.map((stat) => (
        <div key={stat.label} className="flex flex-col">
          <dt className="text-xs uppercase tracking-wide text-muted">
            {stat.label}
          </dt>
          <dd className="mt-0.5 text-sm font-medium">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
