"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { presenceTTL, readPeers, roomURL, type Peer, type Room, type Update } from "./model";

const idle: Peer[] = [];
const interval = 1450;
const touchInterval = 450;
const timeout = 5000;
const permissions: RequestInit = {credentials:"same-origin", mode:"same-origin", cache:"no-store", redirect:"error"};
// Order writes across same-tab remounts so an old leave cannot erase a new pointer.
const writes = new Map<string, Promise<void>>();
function sequence(key: string, task: () => Promise<void>) {
  const result = (writes.get(key) ?? Promise.resolve()).then(task);
  const tail = result.catch(() => {}); // Retry via polling; a lost departure expires server-side.
  writes.set(key, tail);
  void tail.then(() => { if (writes.get(key) === tail) writes.delete(key); });
  return tail;
}

class PresenceRoom {
  private url: string | null;
  private channel: string;
  private peers = idle;
  private listeners = new Set<() => void>();
  private active = false;
  private sent = false;
  private lastUpdate = 0;
  private lastTouch = 0;
  private update: Update | null = null;
  private job: ReturnType<typeof setTimeout> | undefined;
  private expiry: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | null = null;

  constructor(private room: Room) {
    this.url = roomURL(room);
    this.channel = room.actor + "/" + this.url;
  }
  snapshot = () => this.peers;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private receive(rows: Peer[]) {
    if (rows.length === this.peers.length && rows.every((row, index) => {
      const previous = this.peers[index];
      return row.actor === previous.actor && row.label === previous.label
        && row.x === previous.x && row.y === previous.y && row.slide === previous.slide;
    })) return;
    this.peers = rows;
    this.listeners.forEach(listener => listener());
  }
  private schedule(delay: number) {
    clearTimeout(this.job);
    if (this.active && document.visibilityState !== "hidden") this.job = setTimeout(this.exchange, delay);
  }
  track = (value: Update) => {
    if (!this.active || document.visibilityState === "hidden") return;
    this.update = value;
    this.lastUpdate = Date.now();
    if (!this.controller) this.schedule(Math.max(0, this.lastTouch + touchInterval - Date.now()));
  };
  leave = () => {
    this.update = null;
    if (!this.url || !this.sent) return;
    this.sent = false;
    const url = this.url;
    void sequence(this.channel, async () => {
      await fetch(url, {...permissions, method:"DELETE", signal:AbortSignal.timeout(timeout), keepalive:true});
    });
  };
  private deny() {
    this.active = false;
    this.sent = false;
    this.update = null;
    clearTimeout(this.job);
    clearTimeout(this.expiry);
    this.receive(idle);
  }
  private exchange = async () => {
    const url = this.url;
    if (!url || !this.active || this.controller || document.visibilityState === "hidden") return;
    // A held draft is private and does not imply that its author is still typing.
    if (this.room.surface === "chat" && this.update && Date.now() - this.lastUpdate > 3000) this.leave();
    const update = this.update;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(timeout)]);
    this.controller = controller;
    const perform = async () => {
      if (signal.aborted || !this.active) return;
      // A leave may have been queued while a pointer write was waiting.
      if (update && this.update !== update) return;
      const sentAt = Date.now();
      if (update) {this.sent = true; this.lastTouch = sentAt;}
      const response = await fetch(url, {...permissions, signal, ...(update && {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(update)
      })});
      if (signal.aborted || this.controller !== controller) return;
      if ([401,403,404,410].includes(response.status)) {this.deny();return;}
      if (!response.ok) return;
      const peers = readPeers(await response.json(), this.room);
      if (signal.aborted || this.controller !== controller || document.visibilityState === "hidden") return;
      clearTimeout(this.expiry);
      this.receive(peers);
      this.expiry = setTimeout(() => this.receive(idle), Math.max(0, sentAt + presenceTTL - Date.now()));
    };
    try { await (update ? sequence(this.channel, perform) : perform()); }
    catch { /* Do not extend the last confirmed roster when offline. */ }
    finally {
      if (this.controller === controller) {
        this.controller = null;
        this.schedule(this.update && this.update !== update ? touchInterval : interval);
      }
    }
  };
  private pause = () => {
    clearTimeout(this.job);
    clearTimeout(this.expiry);
    this.controller?.abort();
    this.controller = null;
    this.leave();
    this.receive(idle);
  };
  private visibility = () => {
    if (document.visibilityState === "hidden") this.pause(); else this.schedule(0);
  };
  connect = () => {
    if (!this.url) return;
    this.active = true;
    document.addEventListener("visibilitychange", this.visibility);
    window.addEventListener("pagehide", this.pause);
    this.schedule(0);
    return () => {
      this.active = false;
      document.removeEventListener("visibilitychange", this.visibility);
      window.removeEventListener("pagehide", this.pause);
      this.pause();
    };
  };
}

export function useRoomPresence({ actor, customer, id, surface }: Room) {
  const connection = useMemo(() => new PresenceRoom({actor, customer, id, surface}), [actor, customer, id, surface]);
  const peers = useSyncExternalStore(connection.subscribe, connection.snapshot, () => idle);
  useEffect(connection.connect, [connection]);
  return {peers, track: connection.track, leave: connection.leave};
}
