import { INCIDENT } from "@/data/demo"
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

/** Verification counts on the board; MZC-004171 was checked once at 1:04 pm. */
const CHECKS: Record<string, number> = { "MZC-004171": 1 }

export const YASMIN: Cert[] = LINES.map((l, i) => ({
  id: l.cert,
  fullId: full(l.cert),
  phone: l.phone,
  incident: INCIDENT.id,
  incidentRef: INCIDENT.ref,
  place: INCIDENT.place,
  duration: "4 ساعات",
  issued: "اليوم 1:02 م",
  checks: CHECKS[l.cert] ?? 0,
  today: true,
  start: `${INCIDENT.date} · ${INCIDENT.start}`,
  end: `${INCIDENT.date} · ${INCIDENT.restoredAt}`,
  signature: i === 0 ? "9f2c…a41b" : sig(i),
}))

const DAMMAM = { incident: "INC-1207-001", incidentRef: "INC-2026-1207-001", place: "حي الشاطئ، الدمام", duration: "1 س 25 د", issued: "اليوم 6:12 ص", today: true, start: "الاثنين 7 ديسمبر 2026 · 4:45 ص", end: "الاثنين 7 ديسمبر 2026 · 6:10 ص" }
const NARJIS = { incident: "INC-1206-006", incidentRef: "INC-2026-1206-006", place: "حي النرجس، الرياض", duration: "5 س 40 د", issued: "أمس 8:52 م", today: false, start: "الأحد 6 ديسمبر 2026 · 3:10 م", end: "الأحد 6 ديسمبر 2026 · 8:50 م" }

export const OLDER: Cert[] = [
  { id: "MZC-004126", phone: "057 ••• 6610", checks: 2, signature: "4e81…07c2", ...DAMMAM },
  { id: "MZC-004125", phone: "050 ••• 4093", checks: 0, signature: "b3a0…9d15", ...DAMMAM },
  { id: "MZC-004088", phone: "055 ••• 1750", checks: 3, signature: "71dd…c3e8", ...NARJIS },
  { id: "MZC-004087", phone: "059 ••• 8324", checks: 1, signature: "0c56…f4a9", ...NARJIS },
].map((c) => ({ ...c, fullId: full(c.id) }))

export const INCIDENT_FILTERS = [
  { id: INCIDENT.id, label: `${INCIDENT.place}` },
  { id: "INC-1207-001", label: "حي الشاطئ، الدمام" },
  { id: "INC-1206-006", label: "حي النرجس، الرياض" },
]
