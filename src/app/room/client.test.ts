import { describe, expect, test } from "bun:test";
import { backoff, RoomClient, roomUrl } from "./client";

class FakeSocket {
  readyState = 0;
  sent: string[] = [];
  onopen: ((e: Event) => void) | null = null;
  onmessage: ((e: MessageEvent) => void) | null = null;
  onclose: ((e: CloseEvent) => void) | null = null;
  onerror: ((e: Event) => void) | null = null;
  send(s: string) { this.sent.push(s); }
  close() { this.readyState = 3; this.onclose?.({} as CloseEvent); }
  open() { this.readyState = 1; this.onopen?.({} as Event); }
  msg(m: unknown) { this.onmessage?.({ data: JSON.stringify(m) } as MessageEvent); }
}

describe("room client", () => {
  test("url carries role, key and member", () => {
    expect(roomUrl("https://x.dev", { code: "AB", role: "presenter", key: "k" })).toBe("wss://x.dev/api/room/AB/ws?role=presenter&key=k");
    expect(roomUrl("http://l:5173", { code: "AB", member: "m1" })).toBe("ws://l:5173/api/room/AB/ws?member=m1");
  });

  test("backoff grows and caps", () => {
    expect([0, 1, 2, 3, 10].map(backoff)).toEqual([500, 1000, 2000, 4000, 5000]);
  });

  test("reconnects after a drop and reports status", () => {
    const sockets: FakeSocket[] = [];
    const timers: (() => void)[] = [];
    const statuses: string[] = [];
    const states: unknown[] = [];
    const c = new RoomClient({
      url: "ws://x",
      onState: (s) => states.push(s),
      onStatus: (s) => statuses.push(s),
      makeSocket: () => { const s = new FakeSocket(); sockets.push(s); return s; },
      setTimer: (fn) => { timers.push(fn); return timers.length; },
      clearTimer: () => {},
    });
    sockets[0].open();
    sockets[0].msg({ type: "state", state: { version: 1 } });
    expect(c.send({ type: "update" })).toBe(true);
    sockets[0].close();
    expect(statuses.at(-1)).toBe("reconnecting");
    expect(c.send({ type: "update" })).toBe(false);
    timers.shift()!();
    sockets[1].open();
    sockets[1].msg({ type: "state", state: { version: 2 } });
    expect(statuses).toEqual(["connecting", "open", "reconnecting", "reconnecting", "open"]);
    expect(states).toEqual([{ version: 1 }, { version: 2 }]);
    c.stop();
    expect(timers.length).toBe(0);
  });
});
