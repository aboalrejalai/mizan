import { CERT, INCIDENT } from "@/data/demo"
import { LINES } from "@/features/ops/lines-data"
import { durationText, hm, shortDate } from "@/live/time"
import type { LiveState } from "@/live/model"

/**
 * The certificates this demo issued (simulated operator), on the real clock of the live outage: the three demo
 * customers, the 45 Yasmin lines, and every phone that joined from the stage QR. A certificate is valid once
 * service is back (step 5 reached): from the outage start to the restore, issued at step 7 (or the restore
 * moment while step 7 is not reached yet). Before that, the number is known but the certificate is not issued.
 */
export type CertRecord = { id: string; line: string; area: string; from: string; to: string; duration: string; issued: string; sig: string }

export type CertLookup =
  | { status: "valid"; cert: CertRecord }
  /** known number, outage not over yet: the certificate is issued when service returns */
  | { status: "pending"; id: string; line: string }
  | { status: "invalid" }

const AREA = `${INCIDENT.place}، ${INCIDENT.city}`

/** Demo certificates: نورة (also the Yasmin line 1), سلطان and ريم as the phone app shows them. */
const DEMO: { id: string; line: string; sig: string }[] = [
  { id: CERT.id, line: "055 ••• 4471", sig: "9f2c…a41b" },
  { id: "MZC-2026-004163", line: "050 ••• 2208", sig: "3b7e…0c92" },
  { id: "MZC-2026-004158", line: "053 ••• 1230", sig: "d41a…77f5" },
]

/** Stable short fingerprint for the simulated signatures. */
function sig(id: string) {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const x = (h >>> 0).toString(16).padStart(8, "0")
  return `${x.slice(0, 4)}…${x.slice(4)}`
}

const stamp = (t: number) => `${shortDate(t)} · ${hm(t)}`

/** Look a certificate number up against the live room. */
export function findCert(raw: string | undefined, live: Pick<LiveState, "at" | "visitors">): CertLookup {
  const id = raw?.trim().toUpperCase()
  if (!id) return { status: "invalid" }
  const visitor = live.visitors.find((v) => v.certId.toUpperCase() === id)
  const demo = DEMO.find((d) => d.id === id)
  const line = LINES.find((l) => l.cert.replace("MZC-", "MZC-2026-") === id)
  const known = visitor
    ? { line: visitor.line, sig: sig(visitor.id + visitor.certId) }
    : demo
      ? { line: demo.line, sig: demo.sig }
      : line
        ? { line: line.phone, sig: sig(id) }
        : null
  if (!known) return { status: "invalid" }
  const start = live.at[1] ?? null
  const end = live.at[5] ?? null
  if (start === null || end === null) return { status: "pending", id, line: known.line }
  const issued = live.at[7] ?? live.at[6] ?? end
  return {
    status: "valid",
    cert: {
      id,
      line: known.line,
      area: AREA,
      from: stamp(start),
      to: stamp(end),
      duration: durationText(Math.max(1, Math.round((end - start) / 60_000))),
      issued: stamp(issued),
      sig: known.sig,
    },
  }
}

const TIME = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { hour: "numeric", minute: "2-digit" })
const DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" })

/** «1:04 م» for the moment of the check. */
export const checkedTime = (d: Date) => TIME.format(d)
/** «7 ديسمبر 2026 · 1:06 م». */
export const checkedAt = (d: Date) => `${DATE.format(d)} · ${TIME.format(d)}`
