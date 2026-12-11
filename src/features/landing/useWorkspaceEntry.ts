"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authDestination, readUser, signIn } from "@/features/auth/session";

export type Destination = "/workspace" | "/workspace/chat" | "/workspace/briefs" | "/workspace/canvas" | "/workspace/markets" | "/workspace/presentations";

export function useWorkspaceEntry(hasSession: boolean) {
  const router = useRouter();
  const active = useRef<AbortController | null>(null);
  const [pending, setPending] = useState<Destination | null>(null);
  const [failure, setFailure] = useState<"error" | "rateLimited" | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  function reset(reason: string) {
    active.current = null;
    setPending(null);
    setFailure(reason === "rateLimited" ? "rateLimited" : "error");
  }

  async function enter(path: Destination) {
    if (active.current) return;
    const request = new AbortController();
    active.current = request;
    setPending(path);
    setFailure(null);
    try {
      const user = await readUser(request.signal);
      if (request.signal.aborted) return;
      const fragment = path === "/workspace" ? window.location.hash : "";
      if (!user && hasSession) {
        const login = path === "/workspace" ? authDestination("/login", fragment) : "/login?" + new URLSearchParams({returnTo: path});
        router.push(login);
        return;
      }
      const denied = user ? null : await signIn();
      if (request.signal.aborted) return;
      if (denied) return reset(denied);
      router.push(path === "/workspace" ? authDestination(path, fragment) : path);
    } catch {
      if (!request.signal.aborted) reset("unavailable");
    }
  }

  return { enter, pending, failure };
}
