"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "@/lib/clsx";

const NAV_OPTIONS = [
  { href: "/launches", label: "Launches" },
  { href: "/favorites", label: "Favorites" },
  { href: "/stats", label: "Stats" },
] as const;

export function NavigationHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link
          href="/launches"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span>SpaceX Explorer</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1 text-sm">
          {NAV_OPTIONS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "rounded-md px-3 py-1.5 transition-colors",
                  active
                    ? "bg-surface-2 text-fg"
                    : "text-muted hover:bg-surface hover:text-fg",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
