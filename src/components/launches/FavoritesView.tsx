"use client";

import { useQuery } from "@tanstack/react-query";
import { getLaunchesByIds } from "@/lib/api/launches";
import { useFavorites } from "@/hooks/useFavorites";
import { LaunchCard } from "./LaunchCard";
import { EmptyState } from "@/components/common/EmptyState";
import { QueryState } from "@/components/common/QueryState";
import { LaunchCardSkeleton } from "./LaunchSkeleton";

export function FavoritesView() {
  const { favorites, isFavorite, toggle } = useFavorites();

  const query = useQuery({
    queryKey: ["favorites", favorites],
    queryFn: ({ signal }) => getLaunchesByIds(favorites, signal),
    enabled: favorites.length > 0,
  });

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Favorites</h1>
        <p className="mt-1 text-sm text-muted">
          {favorites.length === 0
            ? "No favorites yet"
            : `${favorites.length} saved launch${favorites.length === 1 ? "" : "es"}`}
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          message="Star a launch from the launches list to save it here."
        />
      ) : (
        <QueryState
          query={query}
          errorTitle="Couldn't load favorites"
          pending={
            <div className="space-y-3">
              {favorites.map((id) => (
                <LaunchCardSkeleton key={id} />
              ))}
            </div>
          }
        >
          {(launches) => (
            <ul className="space-y-3 list-none">
              {launches.map((launch) => (
                <li key={launch.id}>
                  <LaunchCard
                    launch={launch}
                    isFavorite={isFavorite(launch.id)}
                    onToggleFavorite={toggle}
                  />
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      )}
    </div>
  );
}
