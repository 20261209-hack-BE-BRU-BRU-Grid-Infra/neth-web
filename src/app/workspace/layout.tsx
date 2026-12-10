import type { ReactNode } from "react";
import { Workspace } from "@/features/shell/Workspace";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <Workspace>{children}</Workspace>;
}
