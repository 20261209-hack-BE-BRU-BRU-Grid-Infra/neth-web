import { Folders } from "@/features/hierarchy/Folders";

export default async function FoldersPage({ searchParams }: {
  searchParams: Promise<{ folder?: string | string[] }>;
}) {
  const { folder } = await searchParams;
  return <Folders requestedFolder={Array.isArray(folder) ? "" : folder ?? null}/>;
}
