import { CanvasWorkspace } from "@/features/canvas/CanvasWorkspace";

export default async function CanvasesPage({ searchParams }: {
  searchParams: Promise<{ brief?: string | string[]; canvas?: string | string[] }>;
}) {
  const query = await searchParams;
  return <CanvasWorkspace initialBriefId={typeof query.brief === "string" ? query.brief : undefined}
    canvasId={typeof query.canvas === "string" ? query.canvas : undefined} />;
}
