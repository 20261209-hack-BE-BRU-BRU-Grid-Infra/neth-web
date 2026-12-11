"use client";

import { useSearchParams } from "next/navigation";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon, IconButton, type IconName } from "neth-web-ui-components";
import { resolveMarketCountry, useSelectedMarketCountry } from "@/features/market-map/selectedCountry";
import { usePreferences } from "@/features/preferences/Preferences";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { ToolDivider } from "./ToolDivider";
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

export function ChatWorkbench({ chatId, children, embedded = false }: { chatId?: string; children: ReactNode; embedded?: boolean }) {
  const { locale } = usePreferences();
  const { documents, refresh, project, customer } = useWorkspaceScope();
  const roomCountry = useSelectedMarketCountry();
  const defaultCountry = resolveMarketCountry(roomCountry, project?.body.country, customer?.country);
  const query = useSearchParams();
  const t = toolsCopy[locale];
  // A browser Back/Forward traversal may restore a query before the framework router rerenders.
  const search = useSyncExternalStore(subscribeToHistory, browserSearch, () => query.toString());
  const params = new URLSearchParams(search);
  const [documentTool, setDocumentTool] = useState<PanelSelection>({ tool: "closed" });
  const selected = embedded ? documentTool : selectedPanel(params, !chatId);
  const availableModes = chatId ? modes : modes.filter(([tool]) => tool === "map");
  const group = selected.tool === "brief" || selected.tool === "presentation" ? "artifacts" : selected.tool;
  const expanded = selected.tool !== "closed";
  const panelId = useId();
  const workbench = useRef<HTMLDivElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const revealCall = useRef(false);
  const pane = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(50);
  const [fullWidth, setFullWidth] = useState(false);
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const focusAfter = useRef<"open" | "close" | null>(null);
  useEffect(() => { if (!embedded) setToolbar(document.getElementById("neth-chat-inspector-control")); }, [embedded]);
  function singlePane() {
    return !!layout.current && getComputedStyle(layout.current).getPropertyValue("--single-chat-pane").trim() === "1";
  }
  const open = useCallback((next: PanelSelection) => {
    revealCall.current = next.tool !== "closed" && singlePane() && !pane.current
      && !!workbench.current?.querySelector("[data-chat-pane] [data-active-call]");
    if (embedded) {
      setDocumentTool(next.tool === "map" && !next.country ? { ...next, country: defaultCountry } : next);
      return;
    }
    const url = new URL(window.location.href);
    const href = panelHref(url, next, chatId, defaultCountry);
    if (href === url.pathname + url.search + url.hash) return;
    window.history.pushState(null, "", href);
    window.dispatchEvent(new Event(historyChanged));
  }, [chatId, defaultCountry, embedded]);
  useEffect(() => {
    if (embedded || selected.tool !== "map" || selected.country) return;
    const url = new URL(window.location.href);
    if (url.search.slice(1) !== search) return;
    // Give pasted bare map links the same restorable country as an in-app map selection.
    const href = panelHref(url, { tool: "map" }, chatId, defaultCountry);
    window.history.replaceState(null, "", href);
    window.dispatchEvent(new Event(historyChanged));
  }, [chatId, defaultCountry, embedded, search, selected.country, selected.tool]);
  useEffect(() => {
    function result(event: Event) {
      if (!chatId || !(event instanceof CustomEvent)) return;
      const next = eventPanel(event.detail, chatId);
      if (!next) return;
      if (next.artifact && !documents.some(item => item.id === next.artifact && item.kind === next.tool)) void refresh();
      const active = document.activeElement;
      const typingInChat = singlePane() && active instanceof HTMLTextAreaElement
        && active.closest("[data-chat-pane]") !== null && active.value.trim().length > 0;
      if (event.detail.automatic && (pane.current?.querySelector('[data-editor-dirty="true"]')
        || typingInChat || (active && pane.current?.contains(active) && active.matches('textarea,input:not([readonly]),[contenteditable="true"]')))) return;
      open(next);
    }
    if (!chatId) return;
    window.addEventListener("neth:chat-tool", result);
    return () => window.removeEventListener("neth:chat-tool", result);
  }, [chatId, documents, refresh, open]);
  useEffect(() => {
    if (!expanded) setFullWidth(false);
    if (revealCall.current && expanded) {
      revealCall.current = false;
      // The mobile chat can be scrolled down to the microphone when its spoken result opens.
      workbench.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    if (focusAfter.current === "close" && !expanded) {
      toggle.current?.querySelector("button")?.focus();
      focusAfter.current = null;
    } else if (focusAfter.current === "open" && expanded) {
      pane.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
      focusAfter.current = null;
    }
  }, [expanded]);
  function close() {
    focusAfter.current = "close";
    open({tool:"closed"});
  }
  function reveal() {
    focusAfter.current = "open";
    open({ tool: chatId ? "artifacts" : "map" });
  }

  const control = <div ref={toggle} className={s.inspectorControl}>
    <IconButton className={s.panelToggle} icon={expanded ? "panel-right-close" : "panel-right-open"}
      label={expanded ? t.close : t.open} aria-expanded={expanded} aria-controls={expanded ? panelId : undefined}
      data-tools-open={expanded ? undefined : ""} onClick={expanded ? close : reveal}/>
  </div>;
  return <div ref={workbench} className={s.workbench} data-chat-workbench={chatId ?? ""}>
    {toolbar ? createPortal(control, toolbar) : control}
    <div ref={layout} className={s.grid} data-open={expanded} data-mobile-tools={expanded} data-full-width={fullWidth}
      style={{ "--tools-width": width + "%" } as CSSProperties}>
      <div className={s.chat} data-chat-pane onClick={event => {
        if (!expanded || !singlePane() || !(event.target instanceof Element)
          || !event.target.closest('[data-voice-action="end"]')) return;
        // Ending a compact call removes its controls. Hand keyboard focus to the open tool.
        pane.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: event.detail > 0 });
      }}>{children}</div>
      {expanded && !fullWidth && <ToolDivider panelId={panelId} width={width} onResize={setWidth}
        label={t.resize} hint={t.resizeHint}/>}
      {expanded ? <aside id={panelId} ref={pane} aria-label={t.tools} className={s.panel} data-tools-panel={selected.tool}
        onKeyDown={event => {
          if (event.key === "Escape" && !event.defaultPrevented && event.target instanceof Element
            && !event.target.closest('input,select,textarea,[contenteditable="true"],[role="dialog"],dialog')) {
            if (fullWidth) setFullWidth(false);
            else close();
          }
        }}>
        <div className={s.heading}>
          <h2><Icon name="layers" size={19}/>{t.tools}</h2>
          <div className={s.widthControl}>
            <IconButton icon={fullWidth ? "panel-right-open" : "expand"} label={fullWidth ? t.restore : t.expand}
              aria-controls={panelId} placement="left" data-action="toggle-tools-width" onClick={() => setFullWidth(value => !value)}/>
          </div>
        </div>
        <nav className={s.modes} aria-label={t.choose}>
          {availableModes.map(([tool, icon]) => <button type="button" key={tool} data-tool-option={tool} aria-pressed={group === tool}
            onClick={() => open({tool})}><Icon name={icon} size={16}/>{t[tool]}</button>)}
        </nav>
        <div className={s.content}><ToolPanel chatId={chatId} selection={selected} open={open}/></div>
      </aside> : null}
    </div>
  </div>;
}
