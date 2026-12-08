import { INCIDENT } from "@/data/demo"
import { dayLabel, shortDuration, whenLabel, type Hero } from "@/features/incident/data"
import { hm, longDate, shortDate } from "@/live/time"
import { LINES } from "./lines-data"

/** Certificate rows (board Certificates). Yasmin rows come from the 45 lines; older ones are from the board. */
export type Cert = {
  /** Short id shown in tables (MZC-004171). */
  id: string
  /** Full id on the certificate and in the verify URL (MZC-2026-004171). */
  fullId: string
  phone: string
  incident: string
  incidentRef: string
  place: string
  duration: string
  issued: string
  /** «8 ديسمبر 2026 · 4:14 م», "" before issue */
  issuedOn: string
  checks: number
  today: boolean
  start: string
  end: string
  signature: string
}

/** Stable short fingerprint for the simulated signatures. */
const sig = (i: number) => {
  const h = (Math.imul(i + 1, 2654435761) >>> 0).toString(16).padStart(8, "0")
  return `${h.slice(0, 4)}…${h.slice(4)}`
}

const full = (id: string) => id.replace("MZC-", "MZC-2026-")

/** Verification counts on the board; MZC-004171 was checked once after issue. */
const CHECKS: Record<string, number> = { "MZC-004171": 1 }

const at = (h: Hero, ms: number | null) => (ms === null ? "—" : `${h.date} · ${hm(ms)}`)

/** The 45 Yasmin certificates on the real clock: from the outage start to the restore, issued at step 7. */
export function yasminCerts(h: Hero): Cert[] {
  const issuedMs = h.ms(7)
  return LINES.map((l, i) => ({
    id: l.cert,
    fullId: full(l.cert),
    phone: l.phone,
    incident: INCIDENT.id,
    incidentRef: INCIDENT.ref,
    place: INCIDENT.place,
    duration: h.duration,
    issued: issuedMs === null ? "—" : whenLabel(issuedMs, h.now),
    issuedOn: issuedMs === null ? "" : `${shortDate(issuedMs)} · ${hm(issuedMs)}`,
    checks: CHECKS[l.cert] ?? 0,
    today: true,
    start: at(h, h.ms(1)),
    end: at(h, h.ms(5)),
    signature: i === 0 ? "9f2c…a41b" : sig(i),
  }))
}

type Past = { incident: string; incidentRef: string; place: string; daysAgo: number; h: number; m: number; lasted: number }
/** Earlier incidents, placed relative to today (the Dammam one this morning, Narjis yesterday). */
const DAMMAM: Past = { incident: "INC-1207-001", incidentRef: "INC-2026-1207-001", place: "حي الشاطئ، الدمام", daysAgo: 0, h: -6, m: 0, lasted: 85 }
const NARJIS: Past = { incident: "INC-1206-006", incidentRef: "INC-2026-1206-006", place: "حي النرجس، الرياض", daysAgo: 1, h: 15, m: 10, lasted: 340 }

function past(p: Past, now: number) {
  let start: number
  if (p.h < 0) start = now + p.h * 3_600_000
  else {
    const d = new Date(now)
    d.setDate(d.getDate() - p.daysAgo)
    d.setHours(p.h, p.m, 0, 0)
    start = d.getTime()
  }
  const end = start + p.lasted * 60_000
  const issued = end + 2 * 60_000
  const long = (t: number) => `${longDate(t)} · ${hm(t)}`
  return {
    incident: p.incident,
    incidentRef: p.incidentRef,
    place: p.place,
    duration: shortDuration(p.lasted),
    issued: whenLabel(issued, now),
    issuedOn: `${shortDate(issued)} · ${hm(issued)}`,
    today: dayLabel(issued, now) === "اليوم",
    start: long(start),
    end: long(end),
  }
}

export function olderCerts(now: number): Cert[] {
  const dammam = past(DAMMAM, now)
  const narjis = past(NARJIS, now)
  return [
    { id: "MZC-004126", phone: "057 ••• 6610", checks: 2, signature: "4e81…07c2", ...dammam },
    { id: "MZC-004125", phone: "050 ••• 4093", checks: 0, signature: "b3a0…9d15", ...dammam },
    { id: "MZC-004088", phone: "055 ••• 1750", checks: 3, signature: "71dd…c3e8", ...narjis },
    { id: "MZC-004087", phone: "059 ••• 8324", checks: 1, signature: "0c56…f4a9", ...narjis },
  ].map((c) => ({ ...c, fullId: full(c.id) }))
}

export const INCIDENT_FILTERS = [
  { id: INCIDENT.id, label: `${INCIDENT.place}` },
  { id: "INC-1207-001", label: "حي الشاطئ، الدمام" },
  { id: "INC-1206-006", label: "حي النرجس، الرياض" },
]
