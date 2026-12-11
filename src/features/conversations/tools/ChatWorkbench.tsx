"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useId, useRef, useSyncExternalStore } from "react";
import { Icon, type IconName } from "neth-web-ui-components";
import { resolveMarketCountry, useSelectedMarketCountry } from "@/features/market-map/selectedCountry";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { ToolPanel } from "./ToolPanel";
import { toolsCopy } from "./copy";
import { eventPanel, panelHref, selectedPanel, type PanelSelection, type RoomTool } from "./selection";
import s from "./Tools.module.css";

const modes = [
  ["artifacts", "folder"], ["canvas", "grid"], ["map", "globe"], ["agents", "network"], ["tasks", "clipboard"],
] as const satisfies readonly (readonly [RoomTool, IconName])[];

const historyChanged = "neth:room-history";
const browserSearch = () => window.location.search.slice(1);
function subscribeToHistory(change: () => void) {
  window.addEventListener("popstate", change);
  window.addEventListener(historyChanged, change);
  return () => {
    window.removeEventListener("popstate", change);
    window.removeEventListener(historyChanged, change);
  };
}

export function ChatWorkbench({ chatId, children }: { chatId: string; children: ReactNode }) {
  const { locale } = usePreferences();
  const { documents, refresh, project, customer } = useWorkspaceScope();
  const roomCountry = useSelectedMarketCountry();
  const defaultCountry = resolveMarketCountry(roomCountry, project?.body.country, customer?.country);
  const query = useSearchParams();
  const t = toolsCopy[locale];
  // A browser Back/Forward traversal may restore a query before the framework router rerenders.
  const search = useSyncExternalStore(subscribeToHistory, browserSearch, () => query.toString());
  const params = new URLSearchParams(search);
  const selected = selectedPanel(params);
  const group = selected.tool === "brief" || selected.tool === "presentation" ? "artifacts" : selected.tool;
  const expanded = selected.tool !== "closed";
  const explicitTool = expanded && params.has("tool");
  const panelId = useId();
  const workbench = useRef<HTMLDivElement>(null);
  const revealCall = useRef(false);
  const pane = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const desktopOpen = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"open" | "close" | null>(null);
  const open = useCallback((next: PanelSelection) => {
    const url = new URL(window.location.href);
    const href = panelHref(url, next, chatId, defaultCountry);
    if (href === url.pathname + url.search + url.hash) return;
    revealCall.current = next.tool !== "closed" && !!toggle.current?.offsetWidth
      && toggle.current.getAttribute("aria-expanded") === "false"
      && !!workbench.current?.querySelector("[data-chat-pane] [data-active-call]");
    window.history.pushState(null, "", href);
    window.dispatchEvent(new Event(historyChanged));
  }, [chatId, defaultCountry]);
  useEffect(() => {
    if (selected.tool !== "map" || selected.country) return;
    const url = new URL(window.location.href);
    if (url.search.slice(1) !== search) return;
    // Give pasted bare map links the same restorable country as an in-app map selection.
    const href = panelHref(url, { tool: "map" }, chatId, defaultCountry);
    window.history.replaceState(null, "", href);
    window.dispatchEvent(new Event(historyChanged));
  }, [chatId, defaultCountry, search, selected.country, selected.tool]);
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
    if (revealCall.current && explicitTool) {
      revealCall.current = false;
      // The mobile chat can be scrolled down to the microphone when its spoken result opens.
      workbench.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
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

  return <div ref={workbench} className={s.workbench} data-chat-workbench={chatId}>
    <div className={s.mobileBar} data-tools-on={explicitTool}>
      <button ref={toggle} type="button" className={s.action} aria-expanded={explicitTool}
        aria-controls={panelId} onClick={() => explicitTool ? close() : reveal()}>
        <Icon name={explicitTool ? "arrow-left" : "layers"} size={17}/>{explicitTool ? t.chat : t.open}
      </button>
    </div>
    <div className={s.grid} data-open={expanded} data-mobile-tools={explicitTool}>
      <div className={s.chat} data-chat-pane onClick={event => {
        if (!explicitTool || !toggle.current?.offsetWidth || !(event.target instanceof Element)
          || !event.target.closest('[data-voice-action="end"]')) return;
        // Ending a compact call removes its controls. Hand keyboard focus to the open tool.
        pane.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: event.detail > 0 });
      }}>{children}</div>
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
