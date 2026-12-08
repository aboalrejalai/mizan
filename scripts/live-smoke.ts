/**
 * Smoke test for the live demo room on a running dev server.
 * Usage: bun scripts/live-smoke.ts [--local http://localhost:5173] [--lan http://<ip>:5173]
 * Checks: a phone joins and gets a persona; the presenter (localhost) moves the story and the phone socket
 * (LAN address) receives it with real times; the phone socket cannot move the story.
 */
const arg = (k: string, d: string) => {
  const i = process.argv.indexOf(k)
  return i > 0 ? process.argv[i + 1] : d
}
const os = await import("node:os")
const lanIp = Object.values(os.networkInterfaces()).flat().find((a) => a && a.family === "IPv4" && !a.internal)?.address
const LOCAL = arg("--local", "http://localhost:5173")
const LAN = arg("--lan", `http://${lanIp}:5173`)
const ws = (base: string, q = "") => new WebSocket(base.replace(/^http/, "ws") + "/api/live/ws" + q)
type State = { step: number; at: (number | null)[]; visitors: { id: string; kind: string }[] }
const next = (sock: WebSocket, pred: (m: { type: string; state?: State; message?: string }) => boolean) =>
  new Promise<{ type: string; state?: State; message?: string }>((res, rej) => {
    const t = setTimeout(() => rej(new Error("timeout")), 5000)
    sock.addEventListener("message", function on(e) {
      const m = JSON.parse(String(e.data))
      if (pred(m)) {
        clearTimeout(t)
        sock.removeEventListener("message", on)
        res(m)
      }
    })
  })
const fail = (m: string) => {
  console.error("FAIL", m)
  process.exit(1)
}

const joined = (await (await fetch(`${LAN}/api/live/join`, { method: "POST", body: "{}" })).json()) as { visitor: { id: string; kind: string; name: string } }
if (!joined.visitor?.id) fail("join returned no visitor")
console.log("ok: phone joined as", joined.visitor.kind, joined.visitor.name)

const presenter = ws(LOCAL, "?role=presenter")
const phone = ws(LAN, "?role=presenter") // asks, but a LAN address is not trusted
// Listen on both sockets before either can answer, so no first message is missed.
const [first] = await Promise.all([next(presenter, (m) => m.type === "state"), next(phone, (m) => m.type === "state")])
if (!first.state?.visitors.some((v) => v.id === joined.visitor.id)) fail("visitor not in state")

presenter.send(JSON.stringify({ type: "reset" }))
await next(phone, (m) => m.type === "state" && m.state!.step === 0)
const t0 = Date.now()
presenter.send(JSON.stringify({ type: "step", step: 3 }))
const got = await next(phone, (m) => m.type === "state" && m.state!.step === 3)
const at1 = got.state!.at[1]!
if (Math.abs(at1 - t0) > 5000) fail("step 1 time is not the real time")
console.log(`ok: phone followed presenter to step 3 in ${Date.now() - t0} ms, outage started at real time ${new Date(at1).toLocaleTimeString()}`)

phone.send(JSON.stringify({ type: "step", step: 7 }))
const err = await next(phone, (m) => m.type === "error")
console.log("ok: phone cannot drive the story:", err.message)

presenter.send(JSON.stringify({ type: "reset" }))
await next(presenter, (m) => m.type === "state" && m.state!.step === 0)
presenter.close()
phone.close()
console.log("all live checks passed")
process.exit(0)
