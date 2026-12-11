"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useWorkspaceScope } from "@/features/scope/WorkspaceScope";
import { relativePoint } from "./model";
import { useRoomPresence } from "./useRoomPresence";
import styles from "./Presence.module.css";

interface Props {
  kind: "brief" | "presentation";
  id: string;
  slide?: number;
  children: ReactNode;
}

export function DocumentPresence({kind, id, slide = 0, children}: Props) {
  const {snapshot, documents} = useWorkspaceScope();
  const allowed = snapshot && documents.some(item => item.id === id && item.kind === kind);
  const {peers, track, leave} = useRoomPresence({
    actor:allowed ? snapshot.actor : "", customer:allowed ? snapshot.customer.id : "", id, surface:kind,
  });
  const trackBox = useRef<HTMLDivElement>(null);
  useEffect(() => { return () => leave(); }, [slide, leave]);
  const visible = kind === "presentation" ? peers.filter(peer => peer.slide === slide) : peers;
  return <div ref={trackBox} className={styles.surface} data-presence-surface={kind} data-presence-slide={kind === "presentation" ? slide : undefined}
    onPointerMove={event => {
      if (event.pointerType === "touch" || !trackBox.current) return;
      const rect = trackBox.current.getBoundingClientRect();
      const point = relativePoint(event.clientX, event.clientY, rect);
      if (point) track(kind === "presentation" ? {...point, slide} : point);
    }} onPointerLeave={leave} onPointerCancel={leave}>
    {children}
    <div className={styles.cursors} aria-hidden="true">{visible.map(peer =>
      <span key={peer.actor} data-peer-cursor={peer.actor} className={styles.pointer}
        ref={node => {
          if (!node) return;
          // The browser applies numeric CSSOM coordinates without an inline stylesheet or markup injection.
          node.style.left = (peer.x * 100) + "%";
          node.style.top = (peer.y * 100) + "%";
        }}>
        <span className={styles.tip}/>
        <bdi className={peer.x > .68 ? styles.labelLeft : styles.label}>{peer.label}</bdi>
      </span>)}</div>
  </div>;
}
