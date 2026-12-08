/**
 * Mizan on a plain server (Hostinger, any VPS): one process that serves the built app from `dist/client`
 * and runs the live demo room in memory. Screens follow the room over plain HTTP: `GET /api/live/state`
 * to follow (every 1.5 s) and `POST /api/live/cmd` to drive; phones join with `POST /api/live/join`.
 * There is no WebSocket here: the client tries `/api/live/ws` twice, then switches to HTTP on its own.
 *
 * It uses `node:http` because Hostinger starts apps through its own loader, which waits for a Node-style
 * `listen()` call and hands the app its socket (`Bun.serve` never reaches it, so the site answered 503).
 *
 * Who may drive the story (the presenter):
 * - a screen opened on this machine or by LAN address (`localhost:3000`, `192.168.x.x:3000`), or
 * - one carrying `PRESENTER_KEY` (env) as `key`, or
 * - the first stage or console screen that asks, when no presenter screen was seen for 2 minutes. It gets a
 *   random token that it keeps in the browser and sends back. Phones never ask, so the QR cannot take over.
 *
 * Run: `bun run build && bun server/index.ts` (PORT defaults to 3000).
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http"
import { readFile, stat } from "node:fs/promises"
import { extname, join as joinPath, normalize } from "node:path"
import { applyCommand, initialLive, isCommand, join, type LiveState } from "../src/live/model"

const ROOT = normalize(joinPath(import.meta.dirname, "..", "dist", "client"))
const PORT = Number(process.env.PORT) || 3000
const KEY = process.env.PRESENTER_KEY ?? ""
/** A presenter screen that has not been seen this long gives up its place (a polling stage checks in every 1.5 s). */
const CLAIM_AFTER_MS = 2 * 60_000

let live: LiveState = initialLive()
let presenterToken = ""
let presenterSeen = 0

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  // The MapLibre worker (public/maplibre-gl-worker.mjs): a module worker refuses any other type, and the map stays blank.
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
}

/** Opened by address, not by the public name: the presenter laptop on the local network. */
const isLocalHost = (host: string | undefined) => !!host && /^(localhost|127\.|\[::1\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)
const newToken = () => crypto.randomUUID().replaceAll("-", "")

/** Decide whether this caller may drive the story, and hand out a token on a first claim. */
function presenterOf(url: URL, host: string | undefined): { presenter: boolean; token?: string } {
  const now = Date.now()
  const token = url.searchParams.get("token") ?? ""
  if (presenterToken && token === presenterToken) {
    presenterSeen = now
    return { presenter: true, token }
  }
  if (url.searchParams.get("role") !== "presenter") return { presenter: false }
  const keyOk = KEY.length > 0 && url.searchParams.get("key") === KEY
  const free = !presenterToken || now - presenterSeen > CLAIM_AFTER_MS
  if (keyOk || isLocalHost(host) || free) {
    if (!presenterToken || keyOk || free) presenterToken = newToken()
    presenterSeen = now
    return { presenter: true, token: presenterToken }
  }
  return { presenter: false }
}

function command(data: unknown): string | undefined {
  if (!isCommand(data)) return "unknown command"
  live = applyCommand(live, data, Date.now())
}

function send(res: ServerResponse, status: number, body: string | Buffer, headers: Record<string, string>) {
  res.writeHead(status, headers)
  res.end(body)
}

const json = (res: ServerResponse, body: unknown, status = 200) =>
  send(res, status, JSON.stringify(body), { "content-type": "application/json", "cache-control": "no-store" })

async function readBody(req: IncomingMessage): Promise<unknown> {
  let raw = ""
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 10_000) break
  }
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

async function serveFile(res: ServerResponse, pathname: string) {
  let clean = ""
  try {
    clean = normalize(joinPath(ROOT, decodeURIComponent(pathname)))
  } catch {
    return send(res, 400, "bad path", { "content-type": "text/plain" })
  }
  if (clean.startsWith(ROOT) && clean !== ROOT) {
    const info = await stat(clean).catch(() => null)
    if (info?.isFile()) {
      const immutable = pathname.startsWith("/assets/")
      return send(res, 200, await readFile(clean), {
        "content-type": TYPES[extname(clean)] ?? "application/octet-stream",
        "cache-control": immutable ? "public, max-age=31536000, immutable" : "no-cache",
      })
    }
  }
  if (pathname.startsWith("/assets/")) return send(res, 404, "not found", { "content-type": "text/plain" })
  // Single-page app: every route (/stage, /join, /app/…, /verify/…) is index.html.
  send(res, 200, await readFile(joinPath(ROOT, "index.html")), { "content-type": TYPES[".html"], "cache-control": "no-cache" })
}

const server = createServer(async (req, res) => {
  try {
    const host = req.headers.host
    const url = new URL(req.url ?? "/", `http://${host ?? "localhost"}`)
    const path = url.pathname

    if (path === "/api/live/ws") return json(res, { error: "no websocket here, use /api/live/state" }, 426)
    if (path === "/api/live/state") {
      const who = presenterOf(url, host)
      return json(res, { type: "state", state: live, presenter: who.presenter, token: who.token })
    }
    if (path === "/api/live/join") {
      if (req.method !== "POST") return json(res, { error: "POST only" }, 405)
      const body = (await readBody(req)) as { id?: unknown } | null
      const id = typeof body?.id === "string" ? body.id.slice(0, 40) : undefined
      const out = join(live, Date.now(), Math.random, id)
      live = out.state
      return json(res, { visitor: out.visitor })
    }
    if (path === "/api/live/cmd") {
      if (req.method !== "POST") return json(res, { error: "POST only" }, 405)
      if (!presenterOf(url, host).presenter) return json(res, { error: "presenter only" }, 403)
      const err = command(await readBody(req))
      return err ? json(res, { error: err }, 400) : json(res, { type: "state", state: live, presenter: true })
    }
    if (path.startsWith("/api/")) return json(res, { error: "not found" }, 404)
    await serveFile(res, path)
  } catch (e) {
    console.error(e)
    if (!res.headersSent) send(res, 500, "server error", { "content-type": "text/plain" })
  }
})

server.listen(PORT, () => console.log(`Mizan on port ${PORT} (static: ${ROOT}, presenter key: ${KEY ? "set" : "not set"})`))
