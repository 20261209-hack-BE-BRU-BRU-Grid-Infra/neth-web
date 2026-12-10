"use client";

import Link from "next/link";
import { ProjectCanvas, type BoardIconName, type BoardIconRenderer } from "neth-web-ui-canvas";
import { Icon, type IconName } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { CanvasLibrary } from "./CanvasLibrary";
import { canvasCopy } from "./copy";
import s from "./CanvasStyles.module.css";

const canvasIcons: Record<BoardIconName, IconName> = {
  plus: "plus", minus: "minus", fit: "expand", pointer: "pointer", hand: "pan",
  signal: "activity", note: "clipboard", decision: "check", brief: "evidence", connect: "network",
  trash: "trash", close: "close", focus: "search", left: "arrow-left", right: "arrow-right",
  up: "arrow-up", down: "arrow-down", edit: "edit", source: "arrow-up-right", check: "check",
};

const renderIcon: BoardIconRenderer = (name, size) => <Icon name={canvasIcons[name]} size={size}/>;

export function CanvasWorkspace({ canvasId, initialBriefId }: { canvasId?: string; initialBriefId?: string }) {
  const { locale } = usePreferences();
  const { snapshot, customer, project, loading, error, refresh, href, documents } = useWorkspaceScope();
  const t = canvasCopy[locale];

  if (!snapshot || !customer || !project || error === "session" || error === "forbidden") {
    return <section className={s.page} aria-busy={loading && !error}>
      <h1>{t.title}</h1>
      {error ? <div className={s.state}>
        <p role="alert">{t.loadError}</p>
        {error === "session" ? <Link className={s.action} href="/login">{t.signIn}</Link> :
          <button type="button" className={s.action} onClick={() => void refresh().catch(() => undefined)}>{t.retry}</button>}
      </div> : loading ? <p className={s.state} role="status">{t.loading}</p> :
        <div className={s.state}><p>{t.pickProject}</p>
          <Link className={s.action} href={href("/workspace/projects")}>{t.projects}<Icon name="arrow-right" size={16}/></Link>
        </div>}
    </section>;
  }

  const entries = documents.filter(item => item.customer_id === customer.id);
  const canvases = entries.filter(item => item.kind === "canvas");
  const briefs = entries.filter(item => item.kind === "brief");
  const canvas = canvases.find(item => item.id === canvasId);
  return <>
    {error && <div className={s.warning}>
      <p role="status">{t.loadError}</p>
      <button type="button" className={s.action} onClick={() => void refresh()}>{t.retry}</button>
    </div>}
    {!canvasId ? <CanvasLibrary key={[customer.id, project.id, initialBriefId].join("/")}
      project={project} canvases={canvases} initialBriefId={initialBriefId}
      brief={briefs.find(item => item.id === initialBriefId)}/> :
    <section className={s.page} data-artifact-kind="canvas" data-canvas-id={canvas?.id}>
    <Link href={href("/workspace/canvas")} className={s.back}><Icon name="arrow-left" size={16}/>{t.back}</Link>
    {canvas ? <>
      <header className={s.heading}><div><p className={s.context}><bdi>{project.title}</bdi></p>
        <h1 dir="auto">{canvas.title}</h1></div></header>
      <ProjectCanvas key={customer.id + "/" + project.id + "/" + canvas.id} locale={locale} renderIcon={renderIcon}
        customerId={customer.id} projectId={project.id} canvasId={canvas.id} actor={snapshot.actor}
        countryCode={typeof project.body.country === "string" ? project.body.country : customer.country}
        briefs={briefs.map(brief => ({ id: brief.id, title: brief.title,
          href: href("/workspace/briefs/" + encodeURIComponent(brief.id)) }))}/>
    </> : <><h1>{t.title}</h1><p className={s.state} role="status">{loading ? t.loading : t.notFound}</p></>}
    </section>}
  </>;
}
