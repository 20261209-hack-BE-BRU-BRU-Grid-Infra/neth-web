"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Select } from "neth-web-ui-components";
import { marketName } from "@/features/geography/markets";
import { isMarket, MARKETS } from "@/features/geography/model";
import { usePreferences } from "@/features/preferences/Preferences";
import { fetchDocument, WorkspaceRequestError } from "@/features/scope/client";
import { validWorkspaceTitle } from "@/features/scope/selection";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCommandResult, WorkspaceCustomer, WorkspaceItem } from "@/features/scope/types";
import { HIERARCHY_COPY, type HierarchyCopy } from "./copy";
import { EntryDialog } from "./EntryDialog";
import d from "./EntryDialogStyles.module.css";
import s from "./HierarchyStyles.module.css";

const labels = {
  customer: ["createCustomer", "newCustomerHint"],
  project: ["createProject", "newProjectHint"],
  folder: ["createFolder", "newFolderHint"],
  chat: ["createChat", "newChatHint"],
} as const;

export function hierarchyError(status: unknown, copy: HierarchyCopy) {
  switch (status) {
    case 400: case 422: return copy.errorInvalid;
    case 401: return copy.sessionExpiry;
    case 403: return copy.errorForbidden;
    case 404: return copy.errorMissing;
    case 409: return copy.errorConflict;
    default: return copy.unavailable;
  }
}

export function ScopeStatus() {
  const { locale } = usePreferences();
  const { error, loading, refresh } = useWorkspaceScope();
  const c = HIERARCHY_COPY[locale];
  if (!error) return <p className={s.notice} role="status">{loading ? c.loading : c.noCustomerSelected}</p>;
  return <div className={s.notice}>
    <p role="alert">{error === "session" ? c.sessionExpiry : error === "forbidden" ? c.errorForbidden : c.unavailable}</p>
    <button className={s.secondary} type="button" onClick={() => void refresh()}>{c.retry}</button>
  </div>;
}

type EntryProps = {
  kind: keyof typeof labels;
  customer: WorkspaceCustomer;
  parentId?: string;
  item?: WorkspaceItem;
  onCancel: () => void;
  onSaved: (result: WorkspaceCommandResult) => void;
};

export function EntryForm({ kind, customer, parentId, item, onCancel, onSaved }: EntryProps) {
  const { locale } = usePreferences();
  const { command, refresh } = useWorkspaceScope();
  const c = HIERARCHY_COPY[locale];
  const [base, setBase] = useState(item);
  const [name, setName] = useState(item?.title ?? "");
  const [country, setCountry] = useState(() => kind === "customer" ? customer.country :
    isMarket(item?.body.country) ? item.body.country : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const mounted = useRef(false);
  const pending = useRef(false);
  const requestId = useRef<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = name.trim();
    if (pending.current || conflict) return;
    if (!validWorkspaceTitle(title)) { setError(c.errorInvalid); return; }
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const id = requestId.current ??= crypto.randomUUID();
      let result: WorkspaceCommandResult;
      if (base) {
        const countryChanged = kind === "project" && country !== (base.body.country ?? "");
        let body: Record<string, unknown> | undefined;
        if (countryChanged) {
          // The directory snapshot contains only a project's market. Preserve its full stored configuration.
          const current = await fetchDocument(customer.id, base.id);
          if (!mounted.current) return;
          if (current.revision !== base.revision) throw new WorkspaceRequestError(409);
          body = { ...current.body };
          if (country) body.country = country;
          else delete body.country;
        }
        result = await command({ action: "update_item", customer_id: customer.id, id: base.id,
          revision: base.revision, title, ...(body && { body }) });
      } else if (kind === "customer") {
        result = await command({ action: "create_customer", id, name: title, country });
      } else {
        result = await command({ action: "create_item", id, customer_id: customer.id, kind, title,
          ...(kind !== "project" && { parent_id: parentId }), ...(kind === "project" && country && { body: { country } }) });
      }
      if (kind === "customer" ? !result.customer : !result.item) throw new Error();
      if (mounted.current) onSaved(result);
    } catch (exception) {
      if (!mounted.current) return;
      const status = typeof exception === "object" && exception && "status" in exception ? exception.status : null;
      setError(hierarchyError(status, c));
      if (status === 409 && base) {
        setConflict(true);
        void refresh();
      }
    } finally {
      pending.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  const newer = item && base && item.revision !== base.revision ? item : undefined;
  function resolveConflict(keepEdits: boolean) {
    if (!newer || !base) return;
    if (!keepEdits || name.trim() === base.title) setName(newer.title);
    if (!keepEdits || country === (base.body.country ?? "")) {
      setCountry(isMarket(newer.body.country) ? newer.body.country : "");
    }
    setBase(newer);
    setConflict(false);
    setError("");
  }

  const [actionLabel, hint] = labels[kind];
  const modal = kind === "customer" || kind === "project";
  const heading = item ? (kind === "project" ? c.manage : c.rename) + " · " + base?.title : c[actionLabel];
  const nameLabel = kind === "project" ? c.projectName : c.name;
  const form = <form className={modal ? d.form : s.form} onSubmit={save} aria-busy={busy}>
    {!modal && <h2 className={s.formTitle}>{heading}</h2>}
    <div className={modal ? d.fields : s.fieldRow}>
      <label className={modal ? d.field : s.field}>{nameLabel}
        <input name="name" autoFocus={!modal} data-entry-focus="" required value={name} onChange={event => setName(event.target.value)}
          maxLength={240} placeholder={c[hint]} disabled={busy}/>
      </label>
      {modal && <Select label={c.country} caption={c.country} icon="globe" className={d.market}
        value={country} onChange={setCountry} disabled={busy}
        options={[
          ...(kind === "project" ? [{ value: "", label: c.customerCountry + " · " + marketName(customer.country, locale) }] : []),
          ...MARKETS.map(code => ({ value: code, label: marketName(code, locale) })),
        ]}/>}
    </div>
    {error && <p role="alert" className={s.error}>{error}</p>}
    {conflict && newer && <div className={s.notice}>
      <strong>{c.latestVersion}</strong>
      <p><bdi>{newer.title}</bdi>{kind === "project" && " · " + marketName(
        isMarket(newer.body.country) ? newer.body.country : customer.country, locale)}</p>
    </div>}
    {conflict && <div className={modal ? d.conflictActions : s.formActions}>{newer ? <>
        <button type="button" className={s.secondary} onClick={() => resolveConflict(true)}>{c.keepEdits}</button>
        <button type="button" className={s.secondary} onClick={() => resolveConflict(false)}>{c.useLatest}</button>
      </> : <button type="button" className={s.secondary} onClick={() => void refresh()}>{c.retry}</button>}</div>}
    <div className={modal ? d.actions : s.formActions}>
      {modal && <button type="button" disabled={busy} onClick={onCancel}>{c.cancel}</button>}
      <button type="submit" className={modal ? undefined : s.button} disabled={busy || conflict || !validWorkspaceTitle(name)}>
        {item ? c.save : modal ? c.create : c[actionLabel]}
      </button>
      {!modal && <button type="button" className={s.secondary} disabled={busy} onClick={onCancel}>{c.cancel}</button>}
    </div>
  </form>;
  return modal ? <EntryDialog icon={kind === "project" ? "project" : "members"} title={heading} busy={busy}
    onDismiss={onCancel}>{form}</EntryDialog> : form;
}
