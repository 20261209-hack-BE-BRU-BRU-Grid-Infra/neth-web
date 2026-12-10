import { CanvasWorkspace } from "@/features/canvas/CanvasWorkspace";

export default async function CanvasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CanvasWorkspace canvasId={id} />;
}
