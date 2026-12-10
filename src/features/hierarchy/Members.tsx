"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "neth-web-ui-components";
import { memberInviteToken } from "@/features/auth/session";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import type { WorkspaceCommand, WorkspaceCommandResult, WorkspaceCustomer, WorkspaceMember } from "@/features/scope/types";
import { HIERARCHY_COPY, type HierarchyCopy } from "./copy";
import { hierarchyError, ScopeStatus } from "./EntryForm";
import s from "./HierarchyStyles.module.css";

type Feedback = { error?: string; notice?: string };
type Action = ReturnType<typeof useMemberAction>;
type Controls = { copy: HierarchyCopy; action: Action };
type Issued = { token: string; expiresAt?: string | number };
type JoinReceipt = { actor: string; customerId: string; expiresAt: number };

const confirmationLifetimeMs = 30_000;
const pendingJoins = new Map<string, JoinReceipt>();

function rememberJoin(receipt: JoinReceipt) {
  pendingJoins.set(receipt.actor, receipt);
  window.setTimeout(() => {
    if (pendingJoins.get(receipt.actor) === receipt) pendingJoins.delete(receipt.actor);
  }, confirmationLifetimeMs);
}

function takeJoin(actor: string, customerId: string): JoinReceipt | null {
  const receipt = pendingJoins.get(actor);
  if (!receipt || receipt.customerId !== customerId) return null;
  pendingJoins.delete(actor);
  return Date.now() < receipt.expiresAt ? receipt : null;
}

function useJoinConfirmation() {
  const { snapshot, selectCustomer } = useWorkspaceScope();
  const actor = snapshot?.actor;
  const customerId = snapshot?.customer.id;
  const member = snapshot?.members.some(person => person.actor === actor) ?? false;
  const [shown, setShown] = useState<JoinReceipt | null>(null);
  useEffect(() => {
    if (!member || !actor || !customerId) return;
    const receipt = takeJoin(actor, customerId);
    if (receipt) setShown(receipt);
  }, [actor, customerId, member]);
  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(() => setShown(null), Math.max(0, shown.expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [shown]);
  function confirm(id: string) {
    if (!actor) return;
    const receipt = { actor, customerId: id, expiresAt: Date.now() + confirmationLifetimeMs };
    if (id === customerId) return setShown(receipt);
    rememberJoin(receipt);
    selectCustomer(id);
  }
  return { visible: member && !!shown && shown.actor === actor && shown.customerId === customerId, confirm };
}

function useMemberAction(copy: HierarchyCopy) {
  const { command } = useWorkspaceScope();
  const lock = useRef(false);
  const active = useRef(true);
  const [busy, setBusy] = useState(false);
  const [feedback, inform] = useState<Feedback>({});
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  async function run(payload: WorkspaceCommand, accepted: (result: WorkspaceCommandResult) => void) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    inform({});
    try {
      const result = await command(payload);
      if (active.current) accepted(result);
    } catch (error) {
      const status = typeof error === "object" && error && "status" in error ? error.status : undefined;
      if (active.current) inform({ error: payload.action === "join" && status === 404 ? copy.codeMissing : hierarchyError(status, copy) });
    } finally {
      lock.current = false;
      if (active.current) setBusy(false);
    }
  }
  return { busy, run, feedback, inform };
}

function MemberRow({ person, self, owner, copy, busy, onRemove }: {
  person: WorkspaceMember; self: boolean; owner: boolean; copy: HierarchyCopy; busy: boolean; onRemove: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const handle = person.actor.slice(0, 10);
  const label = person.label?.trim();
  return <li className={s.tableRow}>
    <div className={s.cardMain}>
      <span className={s.avatar}><Icon name="user" size={18}/></span>
      <div className={s.cardBody}>
        <strong className={s.itemTitle}><bdi>{label || (self ? copy.you : copy.member)}</bdi></strong>
        <div className={s.detail}>{self && label && <>{copy.you} · </>}{copy.memberHandle} · <bdi>{handle}</bdi></div>
      </div>
      <span className={s.badge}>{person.role === "owner" ? copy.owner : copy.editor}</span>
    </div>
    {owner && !self && person.role === "editor" && (confirm
      ? <div className={s.rowActions}>
          <p className={s.detail}>{copy.revokeConfirm}</p>
          <button type="button" className={s.secondary} disabled={busy} onClick={() => setConfirm(false)}>{copy.cancel}</button>
          <button type="button" className={s.danger} disabled={busy} onClick={onRemove}>{copy.revoke}</button>
        </div>
      : <button type="button" className={s.secondary} disabled={busy} aria-label={[copy.revoke, label, handle].filter(Boolean).join(" · ")}
          onClick={() => setConfirm(true)}>{copy.revoke}</button>)}
  </li>;
}

function Roster({ customer, copy, action, onRemoved }: Controls & {customer: WorkspaceCustomer; onRemoved: () => void}) {
  const { members, snapshot } = useWorkspaceScope();
  function remove(actor: string) {
    void action.run({ action: "remove_member", customer_id: customer.id, member: actor }, result => {
      if (!result.ok) throw Error("Workspace membership removal was not acknowledged");
      onRemoved();
      action.inform({ notice: copy.removed });
    });
  }
  return <section className={s.section} aria-labelledby="members-list-title">
    <div className={s.sectionHead}>
      <h2 className={s.sectionTitle} id="members-list-title">{copy.roster}</h2>
      <span className={s.count}>{members.length}</span>
    </div>
    {!members.length && <p className={s.empty}>{copy.noMembers}</p>}
    <ul className={s.memberList}>
      {members.map(person => <MemberRow key={person.actor} person={person} self={person.actor === snapshot?.actor}
        owner={customer.role === "owner"} copy={copy} busy={action.busy} onRemove={() => remove(person.actor)}/>)}
    </ul>
  </section>;
}

function SharedCode({ copy, issued, inform }: {copy: HierarchyCopy; issued: Issued; inform: (feedback: Feedback) => void}) {
  const { locale } = usePreferences();
  const date = new Date(typeof issued.expiresAt === "number" ? issued.expiresAt * 1000 : issued.expiresAt ?? "");
  async function copyInvitation(link: boolean) {
    try {
      const value = link ? new URL(`/workspace/members#invite=${issued.token}`, window.location.origin).href : issued.token;
      await navigator.clipboard.writeText(value);
      inform({ notice: link ? copy.linkCopied : copy.copied });
    } catch {
      inform({ notice: copy.inviteCopiedFallback });
    }
  }
  return <>
    <label className={s.field}>{copy.invitationCode}
      <input className={s.inviteCode} value={issued.token} readOnly spellCheck={false} autoComplete="off"
        onFocus={event => event.currentTarget.select()}/>
    </label>
    {Number.isFinite(date.getTime()) && <p className={s.detail}>{copy.expires} · <time dateTime={date.toISOString()}>
      {date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}</time></p>}
    <div className={s.formActions}>
      <button type="button" className={s.button} onClick={() => void copyInvitation(true)}>
        <Icon name="clipboard" size={17}/>{copy.copyLink}
      </button>
      <button type="button" className={s.secondary} onClick={() => void copyInvitation(false)}>{copy.copyCode}</button>
    </div>
  </>;
}

function IssueInvitation({ customer, action, copy }: Controls & {customer: WorkspaceCustomer}) {
  const [issued, setIssued] = useState<Issued | null>(null);
  function create() {
    void action.run({ action: "create_invite", customer_id: customer.id }, result => {
      const token = memberInviteToken(`#invite=${result.token ?? ""}`);
      if (!token) throw Error("Workspace invitation response lacked a valid token");
      setIssued({ token, expiresAt: result.expires_at });
      action.inform({ notice: copy.inviteReady });
    });
  }
  return <section className={s.form} aria-labelledby="members-invite-title">
    <h2 className={s.formTitle} id="members-invite-title">{copy.inviteTitle}</h2>
    <p className={s.muted}>{copy.shareHint}</p>
    {issued && <SharedCode copy={copy} issued={issued} inform={action.inform}/>}
    <div className={s.formActions}>
      <button type="button" className={issued ? s.secondary : s.button} disabled={action.busy} onClick={create}>
        <Icon name="plus" size={17}/>{copy.createInvite}
      </button>
    </div>
  </section>;
}

function useInvitationField() {
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  useEffect(() => {
    function receive() {
      const token = memberInviteToken(window.location.hash);
      if (!token) return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setCode(token);
      input.current?.focus();
    }
    receive();
    window.addEventListener("hashchange", receive);
    return () => window.removeEventListener("hashchange", receive);
  }, []);
  return { code, setCode, input };
}

function JoinWorkspace({ action, copy, onJoined }: Controls & {onJoined: (id: string) => void}) {
  const { code, setCode, input } = useInvitationField();
  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = memberInviteToken(`#invite=${code.trim()}`);
    if (!token) return action.inform({ error: copy.codeMissing });
    void action.run({ action: "join", token }, result => {
      if (!result.customer) throw Error("Workspace invitation response lacked a customer");
      setCode("");
      onJoined(result.customer.id);
    });
  }
  return <form className={s.form} onSubmit={join} aria-labelledby="members-join-title">
    <h2 className={s.formTitle} id="members-join-title">{copy.joinTitle}</h2>
    <label className={s.field}>{copy.invitationCode}
      <input ref={input} type="text" value={code} onChange={event => setCode(event.currentTarget.value)}
        placeholder={copy.codePlaceholder} spellCheck={false} autoComplete="off" autoCapitalize="none"
        autoCorrect="off" required maxLength={96}/>
    </label>
    <div className={s.formActions}>
      <button className={s.secondary} disabled={action.busy || !code.trim()} type="submit">{copy.join}</button>
    </div>
  </form>;
}

function MembershipActions({ customer, copy, onJoined }: { customer: WorkspaceCustomer; copy: HierarchyCopy; onJoined: (id: string) => void }) {
  const action = useMemberAction(copy);
  const [revocations, setRevocations] = useState(0);
  return <>
    <Roster customer={customer} copy={copy} action={action} onRemoved={() => setRevocations(count => count + 1)}/>
    <div className={s.gridSections}>
      {customer.role === "owner" && <IssueInvitation key={revocations} customer={customer} copy={copy} action={action}/>}
      <JoinWorkspace action={action} copy={copy} onJoined={onJoined}/>
    </div>
    {action.feedback.error && <p role="alert" className={s.error}>{action.feedback.error}</p>}
    {action.feedback.notice && <p role="status" className={s.success}>{action.feedback.notice}</p>}
  </>;
}

export function Members() {
  const { locale } = usePreferences();
  const { customer, error } = useWorkspaceScope();
  const joined = useJoinConfirmation();
  const c = HIERARCHY_COPY[locale];
  return <section className={s.page}>
    <header className={s.header}>
      <div className={s.titleGroup}>
        {customer && <p className={s.crumb}>{customer.name}</p>}
        <h1>{c.members}</h1>
        <p className={s.intro}>{c.membersHint}</p>
      </div>
    </header>
    {!error && joined.visible && <p role="status" className={s.success}>{c.joined}</p>}
    {customer && !error
      ? <MembershipActions key={`${customer.id}:${customer.role}`} customer={customer} copy={c}
          onJoined={joined.confirm}/>
      : <ScopeStatus/>}
  </section>;
}
