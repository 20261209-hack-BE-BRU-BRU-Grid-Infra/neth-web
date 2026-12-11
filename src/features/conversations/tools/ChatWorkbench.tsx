"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useRef } from "react";
import { Icon, type IconName } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { ToolPanel } from "./ToolPanel";
import { toolsCopy } from "./copy";
import { eventPanel, panelHref, selectedPanel, type PanelSelection, type RoomTool } from "./selection";
import s from "./Tools.module.css";

const modes = [
  ["artifacts", "folder"], ["canvas", "grid"], ["map", "globe"], ["agents", "network"], ["tasks", "clipboard"],
] as const satisfies readonly (readonly [RoomTool, IconName])[];

export function ChatWorkbench({ chatId, children }: { chatId: string; children: ReactNode }) {
  const { locale } = usePreferences();
  const { documents, refresh } = useWorkspaceScope();
  const query = useSearchParams();
  const t = toolsCopy[locale];
  const selected = selectedPanel(query);
  const group = selected.tool === "brief" || selected.tool === "presentation" ? "artifacts" : selected.tool;
  const expanded = selected.tool !== "closed";
  const explicitTool = expanded && query.has("tool");
  const panelId = useId();
  const pane = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const desktopOpen = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"open" | "close" | null>(null);
  const open = useCallback((next: PanelSelection) => {
    const url = new URL(window.location.href);
    const href = panelHref(url, next, chatId);
    if (href !== url.pathname + url.search + url.hash) window.history.pushState(null, "", href);
  }, [chatId]);
  useEffect(() => {
    function result(event: Event) {
      if (!(event instanceof CustomEvent)) return;
      const next = eventPanel(event.detail, chatId);
      if (!next) return;
      if (next.artifact && !documents.some(item => item.id === next.artifact && item.kind === next.tool)) void refresh();
      const active = document.activeElement;
      const typingInChat = !!toggle.current?.offsetWidth && active instanceof HTMLTextAreaElement
        && active.closest("[data-chat-pane]") !== null && active.value.trim().length > 0;
      if (event.detail.automatic && (pane.current?.querySelector('[data-editor-dirty="true"]')
        || typingInChat || (active && pane.current?.contains(active) && active.matches('textarea,input:not([readonly]),[contenteditable="true"]')))) return;
      open(next);
    }
    window.addEventListener("neth:chat-tool", result);
    return () => window.removeEventListener("neth:chat-tool", result);
  }, [chatId, documents, refresh, open]);
  useEffect(() => {
    if (focusAfter.current === "close" && !expanded) {
      (desktopOpen.current?.offsetWidth ? desktopOpen.current : toggle.current)?.focus();
      focusAfter.current = null;
    } else if (focusAfter.current === "open" && expanded && explicitTool) {
      pane.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
      focusAfter.current = null;
    }
  }, [expanded, explicitTool]);
  function close() {
    focusAfter.current = "close";
    open({tool:"closed"});
  }
  function reveal() {
    focusAfter.current = "open";
    open(expanded ? selected : {tool:"artifacts"});
  }

  return <div className={s.workbench} data-chat-workbench={chatId}>
    <div className={s.mobileBar} data-tools-on={explicitTool}>
      <button ref={toggle} type="button" className={s.action} aria-expanded={explicitTool}
        aria-controls={panelId} onClick={() => explicitTool ? close() : reveal()}>
        <Icon name={explicitTool ? "arrow-left" : "layers"} size={17}/>{explicitTool ? t.chat : t.open}
      </button>
    </div>
    <div className={s.grid} data-open={expanded} data-mobile-tools={explicitTool}>
      <div className={s.chat} data-chat-pane>{children}</div>
      {expanded ? <aside id={panelId} ref={pane} aria-label={t.tools} className={s.panel} data-tools-panel={selected.tool}
        onKeyDown={event => {
          if (event.key === "Escape" && !event.defaultPrevented && event.target instanceof Element
            && !event.target.closest('input,select,textarea,[contenteditable="true"],[role="dialog"],dialog')) close();
        }}>
        <div className={s.heading}>
          <h2><Icon name="layers" size={19}/>{t.tools}</h2>
          <button type="button" className={s.desktopClose} aria-label={t.close} title={t.close} onClick={close}>
            <Icon name="close" size={17}/>
          </button>
        </div>
        <nav className={s.modes} aria-label={t.choose}>
          {modes.map(([tool, icon]) => <button type="button" key={tool} data-tool-option={tool} aria-pressed={group === tool}
            onClick={() => open({tool})}><Icon name={icon} size={16}/>{t[tool]}</button>)}
        </nav>
        <div className={s.content}><ToolPanel chatId={chatId} selection={selected} open={open}/></div>
      </aside> : <button ref={desktopOpen} type="button" className={s.desktopOpen} data-tools-open aria-label={t.open}
        onClick={reveal}><Icon name="layers" size={17}/>{t.open}</button>}
    </div>
  </div>;
}
