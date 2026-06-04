import { Suspense } from "react";
import type { Metadata } from "next";
import { LaunchesView } from "@/components/launches/LaunchesView";
import { LaunchListSkeleton } from "@/components/launches/LaunchSkeleton";

export const metadata: Metadata = { title: "Launches" };

export default function LaunchesPage() {
  return (
    <Suspense fallback={<LaunchListSkeleton />}>
      <LaunchesView />
    </Suspense>
  );
}
