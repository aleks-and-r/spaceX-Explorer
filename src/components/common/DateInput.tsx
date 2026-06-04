import { type InputHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

export interface DateInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function DateInput({ label, className, id, ...props }: DateInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      <input
        id={id}
        type="date"
        className={clsx(
          "h-9 rounded-md border border-border bg-surface px-3 text-sm focus:border-accent focus:outline-none [color-scheme:dark]",
          className,
        )}
        {...props}
      />
    </div>
  );
}
