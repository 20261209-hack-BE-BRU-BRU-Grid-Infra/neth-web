import { ArtifactDetail } from "@/features/briefs/Detail";

export default async function BriefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArtifactDetail id={id} kind="brief" />;
}
