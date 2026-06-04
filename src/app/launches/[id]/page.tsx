import type { Metadata } from "next";
import { getLaunch } from "@/lib/api/launches";
import { LaunchDetailView } from "@/components/launches/LaunchDetailView";

type Params = Promise<{ id: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const launch = await getLaunch(id);
    return {
      title: launch.name,
      description:
        launch.details ?? `Details for the ${launch.name} SpaceX launch.`,
    };
  } catch {
    return { title: "Launch" };
  }
}

export default async function LaunchDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  return <LaunchDetailView id={id} />;
}
