import { useCallback, useEffect, useRef, useState } from "react";
import { architectureSection, kinds, slideFromHash } from "./story";

function go(index: number) {
  const slide = Math.min(kinds.length, Math.max(1, index + 1));
  const hash = "#" + slide;
  if (location.hash !== hash) location.hash = hash;
}

function onDeckKey(event: KeyboardEvent, toggleFull: () => void) {
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("input,select,textarea,iframe,dialog[open],[contenteditable=true],[data-deck-demo],[data-deck-controls],summary,[role=combobox],[role=listbox]")) return;
  const index = slideFromHash(location.hash);
  const next: Record<string, number> = {
    ArrowLeft: index - 1, ArrowRight: index + 1, PageUp: index - 1, PageDown: index + 1, Home: 0, End: kinds.length - 1,
  };
  const section = architectureSection(index);
  if (section) {
    next.Home = section.start;
    next.End = section.end;
    next.Backspace = index - 1;
    if (!target?.closest("button,a")) { next[" "] = index + 1; next.Enter = index + 1; }
    if (event.key.toLowerCase() === "f") { event.preventDefault(); toggleFull(); return; }
  }
  if (next[event.key] !== undefined) { event.preventDefault(); go(next[event.key]); }
}

export function usePresentation() {
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const [error, setError] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggleFull = useCallback(async () => {
    setError(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setError(true);
    } catch { setError(true); }
  }, []);
  useEffect(() => {
    const sync = () => setIndex(slideFromHash(location.hash));
    const fullscreen = () => setFull(document.fullscreenElement === root.current);
    sync();
    window.addEventListener("hashchange", sync);
    const onKey = (event: KeyboardEvent) => onDeckKey(event, toggleFull);
    document.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, [toggleFull]);
  return { index, setIndex: go, full, toggleFull, root, error };
}
