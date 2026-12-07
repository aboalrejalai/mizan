import type { Env } from "./env";
import type { Role } from "./room";
export { Room } from "./room";
import { handleCert } from "./cert";

const enc = new TextEncoder();

/** Constant-time compare so the key cannot be guessed by timing. */
function keyMatches(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false;
  const a = enc.encode(given);
  const b = enc.encode(expected);
  if (a.byteLength !== b.byteLength) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return Response.json({ ok: true, name: "mizan" });

    const room = url.pathname.match(/^\/api\/room\/([A-Za-z0-9_-]{1,32})\/(ws|state)$/);
    if (room) {
      const [, code, kind] = room;
      const stub = env.ROOM.get(env.ROOM.idFromName(code.toUpperCase()));
      if (kind === "state") return stub.fetch(request);
      // Role is decided here, never trusted from the client: controls need the presenter key.
      const asked = url.searchParams.get("role");
      const keyed = keyMatches(url.searchParams.get("key"), env.PRESENTER_KEY);
      let role: Role = "member";
      if (asked === "presenter" || asked === "operator") {
        if (!keyed) return Response.json({ error: "presenter key required" }, { status: 403 });
        role = asked;
      }
      const fwd = new URL(request.url);
      fwd.searchParams.delete("key");
      fwd.searchParams.set("role", role);
      return stub.fetch(new Request(fwd, request));
    }

    const cert = url.pathname.match(/^\/api\/cert\/([A-Za-z0-9_.-]{10,2000})$/);
    if (cert) return handleCert(env, cert[1]);

    if (url.pathname.startsWith("/api/")) return Response.json({ error: "not found" }, { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
