import type { RoomEvent, RoomState } from "../../core/room";

export type Status = "connecting" | "open" | "reconnecting";

export interface RoomParams {
  code: string;
  role?: "presenter" | "operator" | "member";
  key?: string;
  member?: string;
}

export function roomUrl(origin: string, p: RoomParams): string {
  const ws = origin.replace(/^http/, "ws");
  const q = new URLSearchParams();
  if (p.role && p.role !== "member") q.set("role", p.role);
  if (p.key) q.set("key", p.key);
  if (p.member) q.set("member", p.member);
  return `${ws}/api/room/${encodeURIComponent(p.code)}/ws?${q}`;
}

/** 0.5 s, 1 s, 2 s … capped at 5 s. */
export function backoff(attempt: number): number {
  return Math.min(5000, 500 * 2 ** attempt);
}

type SocketLike = Pick<WebSocket, "send" | "close"> & {
  readonly readyState: number;
  onopen: ((e: Event) => void) | null;
  onmessage: ((e: MessageEvent) => void) | null;
  onclose: ((e: CloseEvent) => void) | null;
  onerror: ((e: Event) => void) | null;
};

export interface ClientOptions {
  url: string;
  onState: (s: RoomState) => void;
  onStatus: (s: Status) => void;
  onError?: (message: string) => void;
  makeSocket?: (url: string) => SocketLike;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (t: unknown) => void;
}

/** A WebSocket that reconnects by itself and replays nothing: the room sends full state on every connect. */
export class RoomClient {
  private ws?: SocketLike;
  private attempt = 0;
  private timer: unknown;
  private stopped = false;
  private o: Required<ClientOptions>;

  constructor(opts: ClientOptions) {
    this.o = {
      makeSocket: (u) => new WebSocket(u) as unknown as SocketLike,
      setTimer: (fn, ms) => setTimeout(fn, ms),
      clearTimer: (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
      onError: () => {},
      ...opts,
    };
    this.connect();
  }

  private connect() {
    if (this.stopped) return;
    this.o.onStatus(this.attempt === 0 ? "connecting" : "reconnecting");
    const ws = this.o.makeSocket(this.o.url);
    this.ws = ws;
    ws.onopen = () => {
      this.attempt = 0;
      this.o.onStatus("open");
    };
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(String(e.data));
        if (m.type === "state") this.o.onState(m.state);
        else if (m.type === "error") this.o.onError(m.message);
      } catch {
        /* ignore malformed */
      }
    };
    ws.onclose = () => {
      if (this.stopped || this.ws !== ws) return;
      this.o.onStatus("reconnecting");
      this.timer = this.o.setTimer(() => this.connect(), backoff(this.attempt++));
    };
    ws.onerror = () => {
      try {
        ws.close();
      } catch {
        /* noop */
      }
    };
  }

  send(event: RoomEvent): boolean {
    if (!this.ws || this.ws.readyState !== 1) return false;
    this.ws.send(JSON.stringify({ event }));
    return true;
  }

  stop() {
    this.stopped = true;
    this.o.clearTimer(this.timer);
    this.ws?.close();
  }
}
