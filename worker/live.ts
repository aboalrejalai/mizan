import { DurableObject } from "cloudflare:workers"
import { applyCommand, initialLive, isCommand, join, type LiveState } from "../src/live/model"
import type { Env } from "./env"

type Attachment = { presenter: boolean }

/**
 * The live demo room: one per server. Holds the story step with the real time of every step and the phones
 * that joined from the stage QR, and pushes every change to all sockets (WebSocket Hibernation API).
 * Only presenter sockets (opened from this machine, or with the presenter key) may move the story.
 */
export class Live extends DurableObject<Env> {
  private state?: LiveState

  private async load(): Promise<LiveState> {
    if (!this.state) this.state = (await this.ctx.storage.get<LiveState>("live")) ?? initialLive()
    return this.state
  }

  private async save(next: LiveState) {
    this.state = next
    await this.ctx.storage.put("live", next)
    const msg = JSON.stringify({ type: "state", state: next })
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(msg)
      } catch {
        /* closed socket: the runtime drops it */
      }
    }
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname.endsWith("/state")) return Response.json(await this.load())

    if (url.pathname.endsWith("/join")) {
      if (request.method !== "POST") return Response.json({ error: "POST only" }, { status: 405 })
      const body = (await request.json().catch(() => ({}))) as { id?: unknown }
      const id = typeof body.id === "string" ? body.id.slice(0, 40) : undefined
      const current = await this.load()
      const { state, visitor } = join(current, Date.now(), Math.random, id)
      if (state !== current) await this.save(state)
      return Response.json({ visitor })
    }

    if (request.headers.get("Upgrade") !== "websocket") return new Response("expected websocket", { status: 426 })
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair)
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ presenter: url.searchParams.get("presenter") === "1" } satisfies Attachment)
    server.send(JSON.stringify({ type: "state", state: await this.load(), presenter: url.searchParams.get("presenter") === "1" }))
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    const att = ws.deserializeAttachment() as Attachment
    let data: unknown
    try {
      data = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw))
    } catch {
      return
    }
    if ((data as { type?: unknown })?.type === "ping") return
    if (!att.presenter) {
      ws.send(JSON.stringify({ type: "error", message: "presenter only" }))
      return
    }
    if (!isCommand(data)) {
      ws.send(JSON.stringify({ type: "error", message: "unknown command" }))
      return
    }
    const current = await this.load()
    const next = applyCommand(current, data, Date.now())
    if (next !== current) await this.save(next)
  }

  async webSocketClose(ws: WebSocket, code: number) {
    try {
      ws.close(code, "bye")
    } catch {
      /* already closed */
    }
  }
}
