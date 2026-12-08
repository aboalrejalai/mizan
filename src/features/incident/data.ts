import { INCIDENT, fmt } from "@/data/demo"

/*
 * Demo data for the incident screens (dashboard, incidents list, incident detail, live map),
 * copied from the approved boards. The hero incident (INC-1207-004) follows the story step;
 * every other incident is a fixed record from the boards.
 */

export type Severity = "high" | "medium" | "low"
export type IncidentStatus = "repair" | "verify" | "settled" | "closed" | "closed-none"
export type CauseKey = "cable" | "power" | "equipment" | "maintenance" | "weather" | "software"

export const CAUSES: Record<CauseKey, string> = {
  cable: "قطع كيبل",
  power: "كهرباء",
  equipment: "عطل معدات",
  maintenance: "صيانة",
  weather: "طقس",
  software: "عطل برمجي",
}

/** Most frequent causes over the last 30 days (Incidents board chips). */
export const CAUSE_COUNTS: { key: CauseKey; count: number }[] = [
  { key: "cable", count: 14 },
  { key: "power", count: 9 },
  { key: "equipment", count: 7 },
  { key: "maintenance", count: 5 },
  { key: "weather", count: 3 },
]

export type IncidentRow = {
  id: string
  title: string
  place: string
  city: string
  cause: CauseKey
  thirdParty?: boolean
  severity: Severity
  /** Incidents board: start day and time. */
  started: string
  /** Dashboard board: short start time. */
  startTime: string
  duration: string
  /** Dashboard board: "منذ …" while open, "دام …" once back. */
  since: string
  lines: number
  notified: number
  /** Dashboard board: expected return column. */
  eta: string
  /** Rights column: pending until return, lines settled, or below the minimum. */
  rights: "pending" | "none" | number
  status: IncidentStatus
  /** Which tab the row belongs to. */
  bucket: "active" | "restored" | "closed"
  today?: boolean
}

/** Elapsed outage minutes at each story step (the console opens at 11:05, step 4). */
const ELAPSED = [0, 0, 2, 5, 125, 240, 240, 240] as const

export function elapsedMinutes(step: number) {
  return ELAPSED[Math.max(0, Math.min(7, step))]
}

/** "2 س 5 د", "45 د", "4 س". */
export function shortDuration(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (h === 0) return `${fmt(m)} د`
  return m === 0 ? `${fmt(h)} س` : `${fmt(h)} س ${fmt(m)} د`
}

/** Hours in words: "4 ساعات", "180 ساعة". */
export function hoursWords(h: number) {
  if (h === 1) return "ساعة"
  if (h === 2) return "ساعتان"
  return h >= 3 && h <= 10 ? `${fmt(h)} ساعات` : `${fmt(h)} ساعة`
}

/** Facts about the hero incident at a story step. */
export function heroFacts(step: number) {
  const restored = step >= 5
  const elapsed = elapsedMinutes(step)
  const notified = restored ? INCIDENT.lines : step >= 3 ? INCIDENT.notified : 0
  return {
    restored,
    elapsed,
    notified,
    notifyPct: Math.round((notified / INCIDENT.lines) * 100),
    settled: step >= 6,
    certified: step >= 7,
  }
}

const OTHERS: IncidentRow[] = [
  {
    id: "INC-1207-003",
    title: "انقطاع تغذية كهربائية",
    place: "حي الصفا",
    city: "جدة",
    cause: "power",
    severity: "medium",
    started: "اليوم 8:20 ص",
    startTime: "8:20 ص",
    duration: "2 س 45 د",
    since: "منذ 2 س 45 د",
    lines: 132,
    notified: 127,
    eta: "11:30 ص",
    rights: "pending",
    status: "repair",
    bucket: "active",
    today: true,
  },
  {
    id: "INC-1207-002",
    title: "صيانة طارئة لمحطة",
    place: "حي الريان",
    city: "بريدة",
    cause: "maintenance",
    severity: "low",
    started: "اليوم 7:45 ص",
    startTime: "7:45 ص",
    duration: "3 س 20 د",
    since: "منذ 3 س 20 د",
    lines: 64,
    notified: 64,
    eta: "11:15 ص",
    rights: "pending",
    status: "verify",
    bucket: "active",
    today: true,
  },
  {
    id: "INC-1207-001",
    title: "انقطاع جزئي في الخدمة",
    place: "حي الشاطئ",
    city: "الدمام",
    cause: "equipment",
    severity: "low",
    started: "اليوم 4:45 ص",
    startTime: "4:45 ص",
    duration: "1 س 25 د",
    since: "دام 1 س 25 د",
    lines: 38,
    notified: 38,
    eta: "عادت 6:10 ص",
    rights: 38,
    status: "settled",
    bucket: "restored",
    today: true,
  },
  {
    id: "INC-1206-006",
    title: "قطع كيبل ألياف",
    place: "حي النرجس",
    city: "الرياض",
    cause: "cable",
    thirdParty: true,
    severity: "high",
    started: "أمس 3:10 م",
    startTime: "3:10 م",
    duration: "5 س 40 د",
    since: "دام 5 س 40 د",
    lines: 212,
    notified: 206,
    eta: "",
    rights: 212,
    status: "closed",
    bucket: "closed",
  },
  {
    id: "INC-1206-005",
    title: "عاصفة رملية",
    place: "",
    city: "الخرج",
    cause: "weather",
    severity: "medium",
    started: "أمس 1:30 م",
    startTime: "1:30 م",
    duration: "2 س 10 د",
    since: "دام 2 س 10 د",
    lines: 117,
    notified: 110,
    eta: "",
    rights: 117,
    status: "closed",
    bucket: "closed",
  },
  {
    id: "INC-1206-004",
    title: "تحديث برمجي لم يكتمل",
    place: "حي المنسك",
    city: "أبها",
    cause: "software",
    severity: "low",
    started: "أمس 2:00 ص",
    startTime: "2:00 ص",
    duration: "22 د",
    since: "دام 22 د",
    lines: 58,
    notified: 58,
    eta: "",
    rights: "none",
    status: "closed-none",
    bucket: "closed",
  },
  {
    id: "INC-1205-003",
    title: "انقطاع تغذية كهربائية",
    place: "حي العزيزية",
    city: "المدينة المنورة",
    cause: "power",
    severity: "medium",
    started: "5 ديسمبر 6:40 م",
    startTime: "6:40 م",
    duration: "3 س 5 د",
    since: "دام 3 س 5 د",
    lines: 96,
    notified: 94,
    eta: "",
    rights: 96,
    status: "closed",
    bucket: "closed",
  },
  {
    id: "INC-1205-002",
    title: "قطع كيبل ألياف",
    place: "حي المروج",
    city: "تبوك",
    cause: "cable",
    thirdParty: true,
    severity: "high",
    started: "5 ديسمبر 9:15 ص",
    startTime: "9:15 ص",
    duration: "6 س 30 د",
    since: "دام 6 س 30 د",
    lines: 175,
    notified: 166,
    eta: "",
    rights: 175,
    status: "closed",
    bucket: "closed",
  },
  {
    id: "INC-1204-004",
    title: "عطل في وحدة راديو",
    place: "حي النقرة",
    city: "حائل",
    cause: "equipment",
    severity: "low",
    started: "4 ديسمبر 5:20 م",
    startTime: "5:20 م",
    duration: "1 س 48 د",
    since: "دام 1 س 48 د",
    lines: 44,
    notified: 44,
    eta: "",
    rights: 44,
    status: "closed",
    bucket: "closed",
  },
]

/** Only the hero incident has a detail page in the demo; other rows stay on the list. */
export function incidentPath(row: Pick<IncidentRow, "id">) {
  return row.id === INCIDENT.id ? `/console/incidents/${row.id}` : "/console/incidents"
}

/** The hero incident as a list row, at a story step. */
export function heroRow(step: number): IncidentRow {
  const f = heroFacts(step)
  return {
    id: INCIDENT.id,
    title: INCIDENT.title,
    place: INCIDENT.place,
    city: INCIDENT.city,
    cause: "cable",
    thirdParty: true,
    severity: "high",
    started: `اليوم ${INCIDENT.start}`,
    startTime: INCIDENT.start,
    duration: shortDuration(f.elapsed),
    since: f.restored ? `دام ${shortDuration(f.elapsed)}` : `منذ ${shortDuration(f.elapsed)}`,
    lines: INCIDENT.lines,
    notified: f.notified,
    eta: f.restored ? `عادت ${INCIDENT.restoredAt}` : INCIDENT.eta,
    rights: f.settled ? INCIDENT.lines : "pending",
    status: f.settled ? "settled" : f.restored ? "verify" : "repair",
    bucket: f.restored ? "restored" : "active",
    today: true,
  }
}

/** Every incident shown on page 1 of the Incidents board, hero first. */
export function incidentRows(step: number): IncidentRow[] {
  return [heroRow(step), ...OTHERS]
}

/** Totals behind the Incidents tabs (38 incidents in the last 30 days). */
export function incidentTabCounts(step: number) {
  const restored = step >= 5
  return { all: 38, active: restored ? 2 : 3, restored: restored ? 2 : 1, closed: 34 }
}

/* ---------- Dashboard chart: affected lines vs lines whose rights were settled ---------- */

const AFFECTED_30 = [120, 95, 210, 160, 88, 140, 310, 175, 130, 96, 240, 188, 151, 401, 221, 134, 99, 180, 265, 143, 117, 208, 330, 156, 122, 190, 248, 171, 205, 279]
const SETTLED_30 = [117, 95, 203, 160, 85, 140, 301, 171, 130, 93, 240, 182, 151, 401, 216, 134, 95, 180, 259, 140, 117, 202, 320, 156, 119, 190, 242, 167, 201]

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]

export type ChartPoint = { day: string; affected: number; settled?: number }

/** Daily series ending today (7 Dec 2026). Today's rights are recorded when service returns. */
export function chartSeries(days: 7 | 30 | 90): ChartPoint[] {
  const affected = [...AFFECTED_30]
  const settled: (number | undefined)[] = [...SETTLED_30, undefined]
  // Earlier days for the 90-day view: a steady, deterministic pattern in the same range.
  for (let i = 1; i <= 60; i++) {
    const a = 90 + ((i * 73) % 211) + (i % 9 === 0 ? 140 : 0)
    affected.unshift(a)
    settled.unshift(a - ((i * 5) % 9))
  }
  const today = new Date(2026, 11, 7)
  const all = affected.map((a, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (affected.length - 1 - i))
    const day = i === affected.length - 1 ? "اليوم" : `${fmt(d.getDate())} ${MONTHS[d.getMonth()]}`
    return { day, affected: a, settled: settled[i] }
  })
  return all.slice(-days)
}
