"use client";

import Link from "next/link";
import { Icon } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { MarketMap } from "@/features/market-map/MarketMap";
import { Market } from "@/features/market/Market";
import { COPY } from "./copy";
import { navigation } from "./workspaceNav";
import { overviewCopy } from "./overviewCopy";
import s from "./WorkspaceStyles.module.css";

export function WorkspaceOverview() {
  const {locale} = usePreferences();
  const c = COPY[locale], t = navigation[locale], copy = overviewCopy[locale];
  const {project, customer, href} = useWorkspaceScope();
  return <>
    <div className={s.overviewHead}>
      <div className={s.overviewPhoto} aria-hidden="true"/>
      <div className={s.headCopy}>
        <p className={s.breadcrumb}><Icon name="layers" size={16}/>{project?.title || customer?.name || copy.active}</p>
        <h1>{c.overview}</h1>
        <p className={s.overviewIntro}>{copy.intro}</p>
        <div className={s.overviewActions}>
          <Link className={s.primaryLink} href={href("/workspace/chat")}><Icon name="chat" size={17}/>{copy.start}</Link>
          <Link href={href("/workspace/briefs")}><Icon name="evidence" size={17}/>{t.briefs}</Link>
          <Link href={href("/workspace/canvas")}><Icon name="network" size={17}/>{t.canvas}</Link>
        </div>
      </div>
    </div>
    <MarketMap/>
    <Market/>
  </>;
}
