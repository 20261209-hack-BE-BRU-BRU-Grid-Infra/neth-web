const RECHECK_MS = 60_000;
const MAX_RECONNECT_MS = 30_000;
export const MARKET_CHANGE = "neth:market-changed";

/** Keep the current market screen in sync with decisions made in another session tab. */
export function watchMarket(refresh: () => void) {
  let socket: WebSocket | undefined;
  let retry: ReturnType<typeof setTimeout>;
  let deferred: ReturnType<typeof setTimeout>;
  let stopped = false;
  let retryCount = 0;
  let reconnect = false;
  const recheck = () => { if (document.visibilityState === "visible") refresh(); };
  const scheduleRefresh = () => {
    clearTimeout(deferred);
    deferred = setTimeout(recheck, 250);
  };
  function connect() {
    if (stopped || document.visibilityState !== "visible" || socket) return;
    const url = new URL("/api/chat/ws?live=true", window.location.origin);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    try { socket = new WebSocket(url); } catch { return; }
    socket.onopen = () => {
      if (reconnect) scheduleRefresh();
      reconnect = true;
      retryCount = 0;
    };
    socket.onmessage = message => {
      if (typeof message.data !== "string") return;
      try {
        const data: unknown = JSON.parse(message.data);
        if (data && typeof data === "object" && "type" in data &&
            (data.type === "answer" || data.type === "review")) scheduleRefresh();
      } catch { /* Other messages cannot invalidate a dashboard snapshot. */ }
    };
    socket.onclose = () => {
      socket = undefined;
      if (!stopped) retry = setTimeout(connect, Math.min(1000 * 2 ** retryCount++, MAX_RECONNECT_MS));
    };
  }
  const onVisibility = () => { if (document.visibilityState === "visible") { connect(); recheck(); } };
  connect();
  const heartbeat = setInterval(recheck, RECHECK_MS);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener(MARKET_CHANGE, scheduleRefresh);
  return () => {
    stopped = true;
    clearInterval(heartbeat);
    clearTimeout(retry);
    clearTimeout(deferred);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener(MARKET_CHANGE, scheduleRefresh);
    if (socket) { socket.onclose = null; socket.onmessage = null; socket.onopen = null; socket.close(); }
  };
}
