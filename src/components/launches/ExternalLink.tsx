import type { ReactNode } from "react";
import { clsx } from "@/lib/clsx";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  emphasis?: boolean;
}

export function ExternalLink({ href, children, emphasis }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-md text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        emphasis
          ? "bg-surface-2 px-3 py-1.5 text-fg hover:bg-surface-2/70"
          : "text-accent hover:underline",
      )}
    >
      {children}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
