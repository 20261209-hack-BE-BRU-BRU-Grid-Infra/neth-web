"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "neth-web-ui-components";
import { marketName } from "@/features/geography/markets";
import { isMarket } from "@/features/geography/model";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCommandResult, WorkspaceCustomer, WorkspaceItem } from "@/features/scope/types";
import { HIERARCHY_COPY } from "./copy";
import { EntryForm, ScopeStatus } from "./EntryForm";
import { ProjectCreated } from "./ProjectCreated";
import s from "./HierarchyStyles.module.css";

type DirectoryMode = "customers" | "projects";
type Panel = { mode: "create" } | { mode: "details"; id: string } |
  { mode: "created" | "manage"; project: WorkspaceItem };

function DirectoryBody({ mode, customer }: { mode: DirectoryMode; customer: WorkspaceCustomer }) {
  const { locale } = usePreferences();
  const { customers, projects, project, href } = useWorkspaceScope();
  const router = useRouter();
  const c = HIERARCHY_COPY[locale];
  const organizations = mode === "customers";
  const createLabel = organizations ? c.createCustomer : c.createProject;
  const [filter, setFilter] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null);
  const editItem = panel?.mode === "details" ? projects.find(item => item.id === panel.id) : undefined;
  const matches = (value: string) => value.toLocaleLowerCase(locale).includes(filter.trim().toLocaleLowerCase(locale));
  const visibleCustomers = customers.filter(entry => matches(entry.name));
  const visibleProjects = projects.filter(entry => matches(entry.title));
  const total = organizations ? customers.length : projects.length;
  const count = organizations ? visibleCustomers.length : visibleProjects.length;

  function created(result: WorkspaceCommandResult) {
    if (result.item?.kind === "project") {
      setPanel({ mode: panel?.mode === "details" ? "manage" : "created", project: result.item });
    } else if (result.customer) {
      setPanel(null);
      router.push(href("/workspace/projects", { customer: result.customer.id, project: null }));
    }
  }

  return <>
    <header className={s.header}>
      <div className={s.titleGroup}>
        {!organizations && <p className={s.crumb}><Link href={href("/workspace/customers")}>{customer.name}</Link></p>}
        <h1>{c[mode]}</h1>
        <p className={s.intro}>{organizations ? c.customersHint : c.projectsHint}</p>
      </div>
      <div className={s.actions}>
        <button type="button" className={s.button} aria-haspopup="dialog"
          onClick={event => { event.currentTarget.focus(); setPanel({ mode: "create" }); }}>
          <Icon name="plus" size={18}/>{createLabel}
        </button>
        <Link className={s.secondary} href={href("/workspace/members")}><Icon name="user" size={17}/>{c.members}</Link>
      </div>
    </header>

    {(panel?.mode === "create" || editItem) && <EntryForm key={editItem?.id ?? "create"}
      kind={organizations ? "customer" : "project"} customer={customer} item={editItem}
      onCancel={() => setPanel(editItem ? { mode: "manage", project: editItem } : null)} onSaved={created}/>}
    {panel?.mode === "details" && !editItem && <p className={s.notice} role="status">{c.errorMissing}</p>}
    {(panel?.mode === "created" || panel?.mode === "manage") &&
      <ProjectCreated key={panel.project.id} project={panel.project} mode={panel.mode}
        onEditDetails={() => setPanel({ mode: "details", id: panel.project.id })} onClose={() => setPanel(null)}/>}

    <section className={s.section} aria-label={c[mode]}>
      <div className={s.sectionHead}>
        <div className={s.inline}>
          <h2 className={s.sectionTitle}>{organizations ? c.customers : c.allProjects}</h2>
          <span className={s.count}>{count}</span>
        </div>
        {total > 1 && <label className={s.filter}>{c.search}
          <input type="search" value={filter} onChange={event => setFilter(event.target.value)}/>
        </label>}
      </div>
      {count === 0 ? <p className={s.empty}>{total ? c.noMatches : organizations ? c.noCustomers : c.noProjects}</p> :
        <div className={s.cards}>
          {organizations ? visibleCustomers.map(entry => {
            const target = href("/workspace/projects", { customer: entry.id, project: null });
            return <article key={entry.id} className={s.card} data-active={entry.id === customer.id}>
              <div className={s.cardMain}>
                <span className={s.cardIcon}><Icon name="network" size={22}/></span>
                <div className={s.cardBody}>
                  <h3 className={s.cardTitle}><Link className={s.titleLink} href={target}>{entry.name}</Link></h3>
                  <p className={s.detail}>{marketName(entry.country, locale)} · {entry.role === "owner" ? c.owner : c.editor}</p>
                </div>
              </div>
              <div className={s.rowActions}>
                <Link className={s.secondary} href={target}>{c.openCustomer}<Icon name="arrow-right" size={16}/></Link>
                {entry.id === customer.id && <span className={s.activeBadge}>{c.active}</span>}
              </div>
            </article>;
          }) : visibleProjects.map(entry => {
            const target = href("/workspace/folders", { project: entry.id });
            const country = isMarket(entry.body.country) ? entry.body.country : customer.country;
            return <article key={entry.id} className={s.card} data-active={entry.id === project?.id}>
              <div className={s.cardMain}>
                <span className={s.cardIcon}><Icon name="layers" size={22}/></span>
                <div className={s.cardBody}>
                  <h3 className={s.cardTitle}><Link className={s.titleLink} href={target}>{entry.title}</Link></h3>
                  <p className={s.detail}>{marketName(country, locale)}</p>
                </div>
                {entry.id === project?.id && <span className={s.activeBadge}>{c.active}</span>}
              </div>
              <div className={s.rowActions}>
                <Link className={s.secondary} href={target}>{c.openProject}<Icon name="arrow-right" size={16}/></Link>
                <button className={s.secondary} type="button" aria-haspopup="dialog" aria-label={c.manage + " · " + entry.title}
                  onClick={event => { event.currentTarget.focus(); setPanel({ mode: "manage", project: entry }); }}>
                  <Icon name="settings" size={16}/>{c.manage}
                </button>
              </div>
            </article>;
          })}
        </div>}
    </section>
  </>;
}

export function Directory({ mode }: { mode: DirectoryMode }) {
  const { customer, error, snapshot } = useWorkspaceScope();
  const { locale } = usePreferences();
  return <section className={s.page}>
    {customer && snapshot && !error ? <DirectoryBody key={[snapshot.actor, customer.id, mode].join("/")} mode={mode} customer={customer}/> :
      <><header className={s.titleGroup}><h1>{HIERARCHY_COPY[locale][mode]}</h1></header><ScopeStatus/></>}
  </section>;
}
