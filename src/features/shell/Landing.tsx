"use client";

import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { SignIn } from "@/features/auth/SignIn";
import { MarketSnapshot } from "@/features/landing/MarketSnapshot";
import { ProcurementCase, WorkflowPreview } from "@/features/landing/WorkflowPreview";
import { landingCopy } from "@/features/landing/copy";
import { useWorkspaceEntry } from "@/features/landing/useWorkspaceEntry";
import { usePreferences } from "@/features/preferences/Preferences";
import home from "@/features/landing/LandingStyles.module.css";
import { COPY } from "./copy";
import s from "./ShellStyles.module.css";

const tools = [
  { title: "chat", detail: "chatDetail", icon: "chat", destination: "/workspace/chat" },
  { title: "briefs", detail: "briefsDetail", icon: "evidence", destination: "/workspace/briefs" },
  { title: "canvas", detail: "canvasDetail", icon: "network", destination: "/workspace/canvas" },
] as const;

function focusEntryError(element: HTMLParagraphElement | null) {
  element?.focus();
}

export function Landing({hasSession}: {hasSession: boolean}) {
  const {locale} = usePreferences();
  const copy = landingCopy[locale];
  const shell = COPY[locale];
  const {enter, pending, failure} = useWorkspaceEntry(hasSession);
  return <main id="main-content" tabIndex={-1} className={home.page}>
    <section className={home.intro} aria-labelledby="landing-title">
      <p className={home.kicker}><span aria-hidden="true"/>{shell.market}</p>
      <h1 id="landing-title">{copy.title}</h1>
      <p className={home.lead}>{copy.intro}</p>
      <div className={home.actions}>
        <button type="button" data-action="demo" data-destination="/workspace" className={home.primary}
          disabled={pending !== null} onClick={() => void enter("/workspace")}>
          {pending === "/workspace" ? copy.busy : hasSession ? copy.resume : copy.demo}<Icon name="arrow-right" size={18}/>
        </button>
        {hasSession ? <Link href="/deck/neth-deck" className={home.secondary}>{copy.pitch}<Icon name="arrow-up-right" size={17}/></Link>
          : <Link href="/login" className={home.secondary}>{shell.signIn}<Icon name="chevron-right" size={17}/></Link>}
      </div>
    </section>
    <div className={home.evidence}><MarketSnapshot locale={locale}/></div>
    {failure && <p role="alert" tabIndex={-1} ref={focusEntryError} className={home.error}><Icon name="alert" size={17}/>{copy[failure]}</p>}
    <WorkflowPreview locale={locale} enter={enter} pending={pending} busy={copy.busy}/>
    <section className={home.tools} aria-labelledby="workflow-title">
      <h2 id="workflow-title">{copy.workflows}</h2>
      <div className={home.toolGrid}>{tools.map(tool => <button key={tool.title} type="button"
        className={home.tool} data-destination={tool.destination} disabled={pending !== null}
        aria-labelledby={`tool-${tool.title}`} aria-describedby={`detail-${tool.title}`}
        onClick={() => void enter(tool.destination)}>
        <span className={home.ring}><Icon name={tool.icon} size={21}/></span>
        <span className={home.toolText}>
          <strong id={`tool-${tool.title}`}>{pending === tool.destination ? copy.busy : copy[tool.title]}</strong>
          <span id={`detail-${tool.title}`}>{copy[tool.detail]}</span>
        </span>
        <span className={home.arrow}><Icon name="arrow-up-right" size={17}/></span>
      </button>)}</div>
    </section>
    <ProcurementCase locale={locale}/>
  </main>;
}

export function Login() {
  const {locale} = usePreferences();
  const copy = COPY[locale];
  return <main id="main-content" tabIndex={-1} className={s.loginPage}><section className={s.loginPanel}>
    <span className={s.circle}><Icon name="login" size={22}/></span>
    <h1>{copy.loginTitle}</h1><p>{copy.loginIntro}</p><SignIn showForm/>
  </section></main>;
}
