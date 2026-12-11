"use client";

import dynamic from "next/dynamic";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { COPY } from "@/features/shell/copy";
import { ToolDocuments } from "./ToolDocuments";
import { toolsCopy } from "./copy";
import { isDocumentTool, type PanelSelection } from "./selection";
import s from "./Tools.module.css";

function LoadingPanel() {
  const { locale } = usePreferences();
  return <p role="status" className={s.empty}>{COPY[locale].loading}</p>;
}

const ArtifactDetail = dynamic(() => import("@/features/briefs/Detail").then(module => module.ArtifactDetail), { loading: LoadingPanel });
const CanvasWorkspace = dynamic(() => import("@/features/canvas/CanvasWorkspace").then(module => module.CanvasWorkspace), { loading: LoadingPanel });
const MarketMap = dynamic(() => import("@/features/market-map/MarketMap").then(module => module.MarketMap), { loading: LoadingPanel });
const WorkBoard = dynamic(() => import("@/features/conversations/workbench/WorkBoard").then(module => module.WorkBoard), { loading: LoadingPanel });

export function ToolPanel({ chatId, selection, open }: {
  chatId?: string; selection: PanelSelection; open: (next: PanelSelection) => void;
}) {
  const scope = useWorkspaceScope();
  const { locale } = usePreferences();
  const t = toolsCopy[locale];
  const { tool, artifact } = selection;
  if (tool === "closed") return null;
  if (tool === "map") return <MarketMap compact initialCountry={selection.country} onCountryChange={country => open({tool:"map",country})}/>;
  if (!chatId) return null;
  if (tool === "agents" || tool === "tasks") return <WorkBoard key={chatId} chatId={chatId} view={tool} agentId={selection.agent}/>;
  const canvasOptions = { embedded:true, onOpenCanvas:(id?: string) => open({tool:"canvas",artifact:id}),
    onOpenBrief:(id: string) => open({tool:"brief",artifact:id}) };
  if (tool === "canvas" && !artifact) return <CanvasWorkspace {...canvasOptions} initialBriefId={selection.sourceBrief}/>;
  if (!isDocumentTool(tool) || !artifact) return <ToolDocuments selection={selection} open={open}/>;

  const allowed = scope.documents.some(doc => doc.customer_id === scope.customer?.id && doc.id === artifact && doc.kind === tool);
  return <>
    <button type="button" className={s.back} onClick={() => open({tool})}><Icon name="arrow-left" size={16}/>{t.back}</button>
    {!allowed ? <p className={s.empty} role="status">{t.unavailable}</p>
      : tool === "canvas" ? <CanvasWorkspace key={artifact} canvasId={artifact} {...canvasOptions}/>
      : <ArtifactDetail key={tool + "/" + artifact} embedded id={artifact} kind={tool}
        onOpenCanvas={sourceBrief => open({tool:"canvas",sourceBrief})}
        onOpenDocument={(kind, id) => open({tool:kind,artifact:id})}/>}
  </>;
}
