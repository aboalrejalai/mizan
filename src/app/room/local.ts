import { initialState, isRoomEvent, reduce, type RoomEvent, type RoomState } from "../../core/room";
import type { Status } from "./client";

/**
 * Offline mode (RISK-001): the same reducer runs in the browser. The big-screen
 * tab is the authority; other tabs on the laptop send events to it over a
 * BroadcastChannel and receive its state back. No server, no internet.
 */
type Wire = { kind: "event"; event: RoomEvent } | { kind: "state"; state: RoomState } | { kind: "hello" };

export class LocalRoom {
  private ch: BroadcastChannel;
  private state: RoomState | null;

  constructor(
    code: string,
    private authority: boolean,
    private onState: (s: RoomState) => void,
    onStatus: (s: Status) => void,
  ) {
    this.ch = new BroadcastChannel(`mizan-local-${code}`);
    this.state = authority ? initialState() : null;
    this.ch.onmessage = (e: MessageEvent<Wire>) => this.receive(e.data);
    onStatus("open");
    if (this.state) this.onState(this.state);
    else this.ch.postMessage({ kind: "hello" } satisfies Wire);
  }

  private receive(m: Wire) {
    if (this.authority) {
      if (m.kind === "hello" && this.state) this.ch.postMessage({ kind: "state", state: this.state } satisfies Wire);
      if (m.kind === "event" && isRoomEvent(m.event)) this.apply(m.event);
    } else if (m.kind === "state") {
      this.state = m.state;
      this.onState(m.state);
    }
  }

  private apply(event: RoomEvent) {
    if (!this.state) return;
    const next = reduce(this.state, event);
    if (next === this.state) return;
    this.state = next;
    this.onState(next);
    this.ch.postMessage({ kind: "state", state: next } satisfies Wire);
  }

  send(event: RoomEvent): boolean {
    if (this.authority) this.apply(event);
    else this.ch.postMessage({ kind: "event", event } satisfies Wire);
    return true;
  }

  stop() {
    this.ch.close();
  }
}
