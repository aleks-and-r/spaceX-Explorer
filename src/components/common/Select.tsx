import { type SelectHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  label?: string;
}

export function Select({ options, label, className, id, ...props }: SelectProps) {
    const select = (
      <select
        id={id}
        className={clsx(
          "h-9 rounded-md border border-border bg-surface px-2 text-sm focus:border-accent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 [&>option]:text-base",
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );

    if (!label) return select;

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          {label}
        </label>
        {select}
      </div>
    );
}
