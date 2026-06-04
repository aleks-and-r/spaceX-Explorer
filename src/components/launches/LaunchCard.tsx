"use client";

import { memo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Launch } from "@/types/spacex";
import { LaunchStatusBadge } from "@/components/common/Badge";
import { formatLaunchDate } from "@/lib/format";

export const LAUNCH_CARD_HEIGHT = 116;

function LaunchCardComponent({ launch }: { launch: Launch }) {
  const router = useRouter();
  const href = `/launches/${launch.id}`;
  const prefetch = useCallback(() => router.prefetch(href), [router, href]);

  return (
    <article
      className="group relative flex h-full gap-4 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/50"
      onMouseEnter={prefetch}
      onFocus={prefetch}
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-surface-2">
        {launch.links.patch.small ? (
          <Image
            src={launch.links.patch.small}
            alt=""
            fill
            sizes="80px"
            className="object-contain p-1"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs">
            No image
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold">
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0"
          >
            {launch.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          {formatLaunchDate(launch.date_utc)}
        </p>
        <div className="mt-2">
          <LaunchStatusBadge
            success={launch.success}
            upcoming={launch.upcoming}
          />
        </div>
      </div>
    </article>
  );
}

export const LaunchCard = memo(LaunchCardComponent);
