import { type InputHTMLAttributes } from "react";
import { clsx } from "@/lib/clsx";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Input({ label, className, id, ...props }: InputProps) {
  const input = (
    <input
      id={id}
      className={clsx(
        "h-9 rounded-md border border-border bg-surface px-3 text-sm placeholder:text-muted/60 focus:border-accent focus:outline-none",
        className,
      )}
      {...props}
    />
  );

  if (!label) return input;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted">
        {label}
      </label>
      {input}
    </div>
  );
}
