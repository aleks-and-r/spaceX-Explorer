import Image from "next/image";
import Link from "next/link";
import type { Launch } from "@/types/spacex";
import { LaunchStatusBadge } from "@/components/common/Badge";
import { formatLaunchDateTime } from "@/lib/format";
import { ExternalLink } from "./ExternalLink";
import { LaunchGallery } from "./LaunchGallery";
import { RelatedRocket } from "./RelatedRocket";
import { RelatedLaunchpad } from "./RelatedLaunchpad";

function externalLinks(launch: Launch): { href: string; label: string }[] {
  const { links } = launch;
  const webcast =
    links.webcast ??
    (links.youtube_id ? `https://youtu.be/${links.youtube_id}` : null);
  return [
    { href: webcast, label: "Watch webcast" },
    { href: links.article, label: "Article" },
    { href: links.wikipedia, label: "Wikipedia" },
    { href: links.reddit.launch, label: "Reddit thread" },
  ].filter((l): l is { href: string; label: string } => Boolean(l.href));
}

export function LaunchDetail({ launch }: { launch: Launch }) {
  const patch = launch.links.patch.large ?? launch.links.patch.small;
  const links = externalLinks(launch);
  const gallery = launch.links.flickr.original;

  return (
    <article className="space-y-8 pb-16">
      <Link
        href="/launches"
        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        ← Back to launches
      </Link>

      <header className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-surface-2">
          {patch ? (
            <Image
              src={patch}
              alt={`${launch.name} mission patch`}
              fill
              sizes="112px"
              className="object-contain p-2"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted">
              No patch
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {launch.name}
          </h1>
          <p className="text-sm text-muted">
            {formatLaunchDateTime(launch.date_utc)}
            <span aria-hidden> · </span>
            Flight #{launch.flight_number}
          </p>
          <div>
            <LaunchStatusBadge
              success={launch.success}
              upcoming={launch.upcoming}
            />
          </div>
          {links.length > 0 && (
            <nav aria-label="External links" className="flex flex-wrap gap-2 pt-2">
              {links.map((link) => (
                <ExternalLink key={link.href} href={link.href} emphasis>
                  {link.label}
                </ExternalLink>
              ))}
            </nav>
          )}
        </div>
      </header>

      {launch.success === false && launch.failures.length > 0 && (
        <section
          aria-label="Failure details"
          className="rounded-lg border border-danger/30 bg-danger/10 p-5"
        >
          <h2 className="mb-2 font-semibold text-danger">What went wrong</h2>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {launch.failures.map((f, i) => (
              <li key={i}>{f.reason}</li>
            ))}
          </ul>
        </section>
      )}

      {launch.details && (
        <section aria-label="Mission details">
          <h2 className="mb-2 text-lg font-semibold tracking-tight">Details</h2>
          <p className="leading-relaxed text-fg/90">{launch.details}</p>
        </section>
      )}

      {gallery.length > 0 && (
        <LaunchGallery images={gallery} missionName={launch.name} />
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <RelatedRocket rocketId={launch.rocket} />
        <RelatedLaunchpad launchpadId={launch.launchpad} />
      </div>
    </article>
  );
}
