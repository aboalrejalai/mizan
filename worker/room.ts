import { DurableObject } from "cloudflare:workers";
import { initialState, isRoomEvent, reduce, ROLE_EVENTS, type RoomState } from "../src/core/room";
import type { Env } from "./env";
import { issueCertificates } from "./cert";

export type Role = keyof typeof ROLE_EVENTS;

interface Attachment {
  role: Role;
  memberId?: string;
}

/**
 * One demo room. Holds the event-sourced state, applies events allowed for the
 * sender's role, and broadcasts the new state to every socket.
 * Uses the WebSocket Hibernation API so idle rooms cost nothing.
 */
export class Room extends DurableObject<Env> {
  private state?: RoomState;

  private async load(): Promise<RoomState> {
    if (!this.state) this.state = (await this.ctx.storage.get<RoomState>("state")) ?? initialState();
    return this.state;
  }

  private async save(next: RoomState) {
    this.state = next;
    await this.ctx.storage.put("state", next);
  }

  private broadcast(state: RoomState) {
    const msg = JSON.stringify({ type: "state", state });
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(msg);
      } catch {
        /* closed socket: the runtime drops it */
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.endsWith("/state")) return Response.json(await this.load());
    if (request.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 });

    const role = (url.searchParams.get("role") ?? "member") as Role;
    const memberId = url.searchParams.get("member") ?? undefined;
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role, memberId } satisfies Attachment);
    server.send(JSON.stringify({ type: "state", state: await this.load() }));
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const att = ws.deserializeAttachment() as Attachment;
    let data: unknown;
    try {
      data = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    } catch {
      ws.send(JSON.stringify({ type: "error", message: "bad json" }));
      return;
    }
    const event = (data as { event?: unknown })?.event;
    if (!isRoomEvent(event)) {
      ws.send(JSON.stringify({ type: "error", message: "unknown event" }));
      return;
    }
    if (!ROLE_EVENTS[att.role]?.includes(event.type)) {
      ws.send(JSON.stringify({ type: "error", message: `not allowed: ${event.type}` }));
      return;
    }
    // A member can only join as itself.
    const safe = event.type === "join" && att.role === "member" ? { ...event, memberId: att.memberId ?? "" } : event;
    const current = await this.load();
    let next = reduce(current, safe);
    if (next !== current && next.phase === "restored" && current.phase !== "restored") {
      next = { ...next, certificates: await issueCertificates(this.env, next) };
    }
    if (next !== current) {
      await this.save(next);
      this.broadcast(next);
    }
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try {
      ws.close(code, "bye");
    } catch {
      /* already closed */
    }
  }
}
