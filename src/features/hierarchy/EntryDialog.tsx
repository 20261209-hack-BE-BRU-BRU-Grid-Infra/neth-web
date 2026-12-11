"use client";

import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { Icon, type IconName } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";
import { HIERARCHY_COPY } from "./copy";
import s from "./EntryDialogStyles.module.css";

type Props = {
  title: string;
  description?: string;
  icon: IconName;
  wide?: boolean;
  busy?: boolean;
  children: ReactNode;
  onDismiss: () => void;
};

export function EntryDialog({ title, description, icon, wide, busy, children, onDismiss }: Props) {
  const { locale } = usePreferences();
  const ref = useRef<HTMLDialogElement>(null);
  const backdropPressed = useRef(false);
  const heading = useId();
  const summary = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-entry-focus]")?.focus({ preventScroll: true });
    return () => { dialog.close(); };
  }, []);

  return <dialog ref={ref} className={s.dialog} data-wide={wide || undefined}
    aria-labelledby={heading} aria-describedby={description ? summary : undefined}
    onCancel={event => { event.preventDefault(); if (!busy) onDismiss(); }}
    onPointerDown={event => { backdropPressed.current = event.target === event.currentTarget; }}
    onClick={event => {
      if (!busy && backdropPressed.current && event.target === event.currentTarget) onDismiss();
      backdropPressed.current = false;
    }}>
    <div className={s.surface}>
      <button type="button" className={s.close} aria-label={HIERARCHY_COPY[locale].close}
        onClick={onDismiss} disabled={busy}><Icon name="close" size={18}/></button>
      <header className={s.heading}>
        <span className={s.emblem}><Icon name={icon} size={wide ? 40 : 24}/></span>
        <h2 id={heading} tabIndex={wide ? -1 : undefined} data-entry-focus={wide ? "" : undefined}>{title}</h2>
        {description && <p id={summary}><bdi>{description}</bdi></p>}
      </header>
      {children}
    </div>
  </dialog>;
}
