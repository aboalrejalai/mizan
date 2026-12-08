/**
 * Mizan on a plain server (Hostinger, any VPS): one Bun process that serves the built app from `dist/client`
 * and runs the live demo room in memory. It speaks the same protocol as the Cloudflare `Live` Durable Object
 * (`/api/live/ws`, `/api/live/state`, `/api/live/join`) and adds plain HTTP for hosts whose proxy drops
 * WebSockets: `GET /api/live/state` to follow, `POST /api/live/cmd` to drive.
 *
 * Who may drive the story (the presenter):
 * - a request from this machine (localhost), or
 * - one carrying `PRESENTER_KEY` (env) as `key`, or
 * - the first stage or console screen that asks, when no presenter screen was seen for 2 minutes. It gets a
 *   random token that it keeps in the browser and sends back. Phones never ask, so the QR cannot take over.
 *
 * Run: `bun run build && bun server/index.ts` (PORT defaults to 3000).
 */
import { join as joinPath, normalize } from "node:path"
import type { ServerWebSocket } from "bun"
import { applyCommand, initialLive, isCommand, join, type LiveState } from "../src/live/model"

const ROOT = normalize(joinPath(import.meta.dir, "..", "dist", "client"))
const PORT = Number(process.env.PORT) || 3000
const KEY = process.env.PRESENTER_KEY ?? ""
/** A presenter screen that has not been seen this long gives up its place (an open stage checks in every 25 s). */
const CLAIM_AFTER_MS = 2 * 60_000

let live: LiveState = initialLive()
let presenterToken = ""
let presenterSeen = 0

type Sock = { presenter: boolean; token?: string }
const sockets = new Set<ServerWebSocket<Sock>>()

const isLocal = (host: string | undefined) => !!host && /^(127\.|::1$|::ffff:127\.|localhost$)/.test(host)
const newToken = () => crypto.randomUUID().replaceAll("-", "")

/** Decide whether this caller may drive the story, and hand out a token on a first claim. */
function presenterOf(url: URL, ip: string | undefined): { presenter: boolean; token?: string } {
  const now = Date.now()
  const token = url.searchParams.get("token") ?? ""
  if (presenterToken && token === presenterToken) {
    presenterSeen = now
    return { presenter: true, token }
  }
  if (url.searchParams.get("role") !== "presenter") return { presenter: false }
  const keyOk = KEY.length > 0 && url.searchParams.get("key") === KEY
  const free = !presenterToken || now - presenterSeen > CLAIM_AFTER_MS
  if (keyOk || isLocal(ip) || free) {
    if (!presenterToken || keyOk || free) presenterToken = newToken()
    presenterSeen = now
    return { presenter: true, token: presenterToken }
  }
  return { presenter: false }
}

function publish(next: LiveState) {
  live = next
  const msg = JSON.stringify({ type: "state", state: live })
  for (const ws of sockets) ws.send(msg)
}

function command(data: unknown): string | undefined {
  if (!isCommand(data)) return "unknown command"
  const next = applyCommand(live, data, Date.now())
  if (next !== live) publish(next)
}

async function serveFile(pathname: string): Promise<Response> {
  const clean = normalize(joinPath(ROOT, decodeURIComponent(pathname)))
  if (clean.startsWith(ROOT) && clean !== ROOT) {
    const file = Bun.file(clean)
    if (await file.exists()) {
      const immutable = pathname.startsWith("/assets/")
      return new Response(file, { headers: { "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache" } })
    }
  }
  if (pathname.startsWith("/assets/")) return new Response("not found", { status: 404 })
  // Single-page app: every route (/stage, /join, /app/…, /verify/…) is index.html.
  return new Response(Bun.file(joinPath(ROOT, "index.html")), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } })
}

const server = Bun.serve<Sock>({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req, srv) {
    const url = new URL(req.url)
    // Behind a proxy (Hostinger) every request comes from 127.0.0.1; the last forwarded address is the real caller.
    const forwarded = req.headers.get("x-forwarded-for")?.split(",").pop()?.trim()
    const ip = forwarded || srv.requestIP(req)?.address
    const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } })

    if (url.pathname === "/api/live/ws") {
      const who = presenterOf(url, ip)
      if (srv.upgrade(req, { data: { presenter: who.presenter, token: who.token } })) return undefined
      return json({ error: "expected websocket" }, 426)
    }
    if (url.pathname === "/api/live/state") {
      const who = presenterOf(url, ip)
      return json({ type: "state", state: live, presenter: who.presenter, token: who.token })
    }
    if (url.pathname === "/api/live/join") {
      if (req.method !== "POST") return json({ error: "POST only" }, 405)
      const body = (await req.json().catch(() => ({}))) as { id?: unknown }
      const id = typeof body.id === "string" ? body.id.slice(0, 40) : undefined
      const { state, visitor } = join(live, Date.now(), Math.random, id)
      if (state !== live) publish(state)
      return json({ visitor })
    }
    if (url.pathname === "/api/live/cmd") {
      if (req.method !== "POST") return json({ error: "POST only" }, 405)
      if (!presenterOf(url, ip).presenter) return json({ error: "presenter only" }, 403)
      const err = command(await req.json().catch(() => null))
      return err ? json({ error: err }, 400) : json({ type: "state", state: live, presenter: true })
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "not found" }, 404)
    return serveFile(url.pathname)
  },
  websocket: {
    open(ws) {
      sockets.add(ws)
      ws.send(JSON.stringify({ type: "state", state: live, presenter: ws.data.presenter, token: ws.data.token }))
    },
    message(ws, raw) {
      let data: unknown
      try {
        data = JSON.parse(String(raw))
      } catch {
        return
      }
      if ((data as { type?: unknown })?.type === "ping") {
        if (ws.data.presenter) presenterSeen = Date.now()
        return
      }
      if (!ws.data.presenter) return void ws.send(JSON.stringify({ type: "error", message: "presenter only" }))
      const err = command(data)
      if (err) ws.send(JSON.stringify({ type: "error", message: err }))
    },
    close(ws) {
      sockets.delete(ws)
    },
  },
})

console.log(`Mizan on http://localhost:${server.port} (static: ${ROOT}, presenter key: ${KEY ? "set" : "not set"})`)
