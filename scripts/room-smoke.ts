/**
 * Smoke test for the live room. Usage:
 *   bun scripts/room-smoke.ts [--url http://localhost:5173] [--cert]
 * Reads PRESENTER_KEY from the environment or .dev.vars.
 */
import { readFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const base = (args.includes("--url") ? args[args.indexOf("--url") + 1] : "http://localhost:5173").replace(/\/$/, "");
const wantCert = args.includes("--cert");
const key =
  process.env.PRESENTER_KEY ??
  (existsSync(".dev.vars") ? readFileSync(".dev.vars", "utf8").match(/^PRESENTER_KEY=(.*)$/m)?.[1]?.trim() : undefined);
if (!key) throw new Error("PRESENTER_KEY missing");

const wsBase = base.replace(/^http/, "ws");
const code = `SMOKE${Math.floor(Math.random() * 1e6)}`;

type Msg = { type: string; state?: any; message?: string };

function open(query: string): Promise<{ ws: WebSocket; msgs: Msg[]; next: (pred: (m: Msg) => boolean, ms?: number) => Promise<Msg> }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${wsBase}/api/room/${code}/ws?${query}`);
    const msgs: Msg[] = [];
    const waiters: { pred: (m: Msg) => boolean; res: (m: Msg) => void }[] = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(String(e.data)) as Msg;
      msgs.push(m);
      for (const w of [...waiters]) if (w.pred(m)) { waiters.splice(waiters.indexOf(w), 1); w.res(m); }
    };
    ws.onerror = () => reject(new Error(`socket failed: ${query}`));
    const next = (pred: (m: Msg) => boolean, ms = 3000) =>
      new Promise<Msg>((res, rej) => {
        const hit = msgs.find(pred);
        if (hit) return res(hit);
        const t = setTimeout(() => rej(new Error("timeout waiting for message")), ms);
        waiters.push({ pred, res: (m) => { clearTimeout(t); res(m); } });
      });
    ws.onopen = () => resolve({ ws, msgs, next });
  });
}

const send = (ws: WebSocket, event: unknown) => ws.send(JSON.stringify({ event }));

// 1. a member cannot cut
const a = await open("member=a");
const b = await open("member=b");
await a.next((m) => m.type === "state");
send(a.ws, { type: "cut" });
await a.next((m) => m.type === "error" && /not allowed/.test(m.message ?? ""));

// 2. presenter without the key is refused at the door
const denied = await fetch(`${base}/api/room/${code}/ws?role=presenter`, { headers: { Upgrade: "websocket" } });
if (denied.status !== 403) throw new Error(`expected 403 without key, got ${denied.status}`);

// 3. presenter with the key cuts; both members get the new state
const p = await open(`role=presenter&key=${encodeURIComponent(key)}`);
const t0 = Date.now();
send(p.ws, { type: "cut" });
await a.next((m) => m.state?.phase === "outage");
await b.next((m) => m.state?.phase === "outage");
const ms = Date.now() - t0;
console.log(`ok: 2 clients got state after cut (${ms} ms); event without key refused`);

if (wantCert) {
  send(p.ws, { type: "restore" });
  const restored = await a.next((m) => m.state?.phase === "restored");
  const certId: string | undefined = restored.state?.certificates?.[0]?.id;
  if (!certId) throw new Error("no certificate issued on restore");
  const res = await fetch(`${base}/api/cert/${certId}`);
  const body = (await res.json()) as { valid?: boolean };
  if (!body.valid) throw new Error(`certificate did not verify: ${JSON.stringify(body)}`);
  const bad = (await (await fetch(`${base}/api/cert/${certId.slice(0, -2)}xx`)).json()) as { valid?: boolean };
  if (bad.valid) throw new Error("tampered certificate id verified");
  console.log("ok: cert verified");
}

for (const c of [a, b, p]) c.ws.close();
process.exit(0);
