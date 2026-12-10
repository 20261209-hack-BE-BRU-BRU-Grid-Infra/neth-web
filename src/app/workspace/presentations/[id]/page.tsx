import { ArtifactDetail } from "@/features/briefs/Detail";

export default async function PresentationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArtifactDetail id={id} kind="presentation" />;
}
