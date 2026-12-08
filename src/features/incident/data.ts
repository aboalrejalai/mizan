import { useMemo } from "react"
import { INCIDENT, fmt } from "@/data/demo"
import { creditFor, durationText, elapsedClock, ETA_FROM_MIN, ETA_TO_MIN, hm, hmBare, longDate, shortDate, type LiveTimes } from "@/live/time"
import { useStory } from "@/story/story"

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

const MIN = 60_000
const MONTH = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { month: "long", year: "numeric" })
const DAY_MONTH = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long" })

/** "2 س 5 د", "45 د", "4 س". */
export function shortDuration(min: number) {
  const m0 = Math.max(0, Math.round(min))
  const h = Math.floor(m0 / 60)
  const m = m0 % 60
  if (h === 0) return `${fmt(m)} د`
  return m === 0 ? `${fmt(h)} س` : `${fmt(h)} س ${fmt(m)} د`
}

/** «ديسمبر 2026»: the bill month of a moment. */
export const monthOf = (t: number) => MONTH.format(t)
/** «8 ديسمبر» */
export const dayMonth = (t: number) => DAY_MONTH.format(t)

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

/** «اليوم» / «أمس» / «5 ديسمبر» for a moment relative to now. */
export function dayLabel(t: number, now: number) {
  if (sameDay(t, now)) return "اليوم"
  if (sameDay(t, now - 24 * 60 * MIN)) return "أمس"
  return dayMonth(t)
}

/** LTR-isolated «4:20–4:30» then «م»: reads left to right inside Arabic text instead of flipping. */
export function etaRange(start: number) {
  const from = start + ETA_FROM_MIN * MIN
  const to = start + ETA_TO_MIN * MIN
  const suffix = hm(to).match(/[صم]$/)?.[0] ?? ""
  return `\u2066${hmBare(from)}–${hmBare(to)}\u2069${suffix ? ` ${suffix}` : ""}`
}

/** «اليوم 4:05 م» */
export const whenLabel = (t: number, now: number) => `${dayLabel(t, now)} ${hm(t)}`

/**
 * The live hero incident (INC-1207-004) on the real clock of the demo: the outage starts when the presenter
 * reaches step 1, and every time below is the real time a step happened, or a projection before it.
 */
export type Hero = {
  step: number
  started: boolean
  restored: boolean
  settled: boolean
  certified: boolean
  notified: number
  notifyPct: number
  /** outage minutes: whole minutes so far while live, the rounded total (≥ 1) once restored, 0 before */
  mins: number
  /** «0:07» */
  clock: string
  /** «7 دقائق» */
  duration: string
  /** «7 د» */
  short: string
  /** postpaid credit for the outage, SAR */
  credit: number
  /** «4:05 م»: outage start (projected to now before step 1) */
  start: string
  /** «4:20–4:30 م» */
  eta: string
  etaFrom: string
  etaTo: string
  nextUpdate: string
  /** «4:12 م», "" before restore */
  restoredAt: string
  /** real time step k was reached, "" if not */
  at: (k: number) => string
  /** epoch ms step k was reached, null if not */
  ms: (k: number) => number | null
  /** whole minutes from the outage start to step k, null if not reached */
  after: (k: number) => number | null
  /** whole minutes between steps a and b, null if either is not reached */
  between: (a: number, b: number) => number | null
  /** «الثلاثاء، 8 ديسمبر 2026» of the outage */
  date: string
  /** «8 ديسمبر 2026» */
  day: string
  /** «ديسمبر 2026», the bill month */
  month: string
  startMs: number
  now: number
}

export function heroFacts(step: number, t: LiveTimes, at: readonly (number | null)[], now: number): Hero {
  const restored = step >= 5
  const started = step >= 1 && t.started
  const mins = !started ? 0 : t.restored ? Math.max(1, Math.round(t.minutes)) : Math.floor(t.minutes)
  const notified = restored ? INCIDENT.lines : step >= 3 ? INCIDENT.notified : 0
  const ms = (k: number) => at[k] ?? null
  return {
    step,
    started,
    restored,
    settled: step >= 6,
    certified: step >= 7,
    notified,
    notifyPct: Math.round((notified / INCIDENT.lines) * 100),
    mins,
    clock: elapsedClock(mins),
    duration: started ? durationText(mins) : "—",
    short: shortDuration(mins),
    credit: creditFor(mins),
    start: t.detect,
    eta: etaRange(t.start),
    etaFrom: t.etaFrom,
    etaTo: t.etaTo,
    nextUpdate: t.nextUpdate,
    restoredAt: t.restoredAt,
    at: (k) => t.stepTime(k),
    ms,
    after: (k) => {
      const v = ms(k)
      return v === null ? null : Math.max(0, Math.round((v - t.start) / MIN))
    },
    between: (a, b) => {
      const x = ms(a)
      const y = ms(b)
      return x === null || y === null ? null : Math.max(0, Math.round((y - x) / MIN))
    },
    date: longDate(t.start),
    day: shortDate(t.start),
    month: monthOf(t.start),
    startMs: t.start,
    now,
  }
}

/** The hero incident at the current step, on the real clock. */
export function useHero(): Hero {
  const { step, times, live, now } = useStory()
  return useMemo(() => heroFacts(step, times, live.at, now), [step, times, live.at, now])
}

/** A count of (line-)minutes, never folded into hours: «دقيقة», «دقيقتان», «7 دقائق», «315 دقيقة». */
export function minutesCount(n: number) {
  const m = Math.max(0, Math.round(n))
  if (m === 1) return "دقيقة"
  if (m === 2) return "دقيقتان"
  return m >= 3 && m <= 10 ? `${fmt(m)} دقائق` : `${fmt(m)} دقيقة`
}

/** «7 دقائق» after a number of minutes, or a fallback when unknown. */
export const minutesText = (m: number | null, fallback = "—") => (m === null ? fallback : m < 1 ? "أقل من دقيقة" : durationText(m))

type Other = Omit<IncidentRow, "started" | "startTime" | "duration" | "since" | "eta"> & {
  /** Active rows: minutes since start, and minutes left to the expected return. */
  live?: { ago: number; left: number }
  /** Finished rows: days before today, start hour and minute, and how long it lasted. */
  past?: { days: number; h: number; m: number; lasted: number }
}

/** Every other incident: fixed records from the boards, placed relative to now so they never contradict today. */
const OTHERS: Other[] = [
  { id: "INC-1207-003", title: "انقطاع تغذية كهربائية", place: "حي الصفا", city: "جدة", cause: "power", severity: "medium", live: { ago: 165, left: 25 }, lines: 132, notified: 127, rights: "pending", status: "repair", bucket: "active", today: true },
  { id: "INC-1207-002", title: "صيانة طارئة لمحطة", place: "حي الريان", city: "بريدة", cause: "maintenance", severity: "low", live: { ago: 200, left: 15 }, lines: 64, notified: 64, rights: "pending", status: "verify", bucket: "active", today: true },
  { id: "INC-1207-001", title: "انقطاع جزئي في الخدمة", place: "حي الشاطئ", city: "الدمام", cause: "equipment", severity: "low", past: { days: 0, h: -6, m: 0, lasted: 85 }, lines: 38, notified: 38, rights: 38, status: "settled", bucket: "restored", today: true },
  { id: "INC-1206-006", title: "قطع كيبل ألياف", place: "حي النرجس", city: "الرياض", cause: "cable", thirdParty: true, severity: "high", past: { days: 1, h: 15, m: 10, lasted: 340 }, lines: 212, notified: 206, rights: 212, status: "closed", bucket: "closed" },
  { id: "INC-1206-005", title: "عاصفة رملية", place: "", city: "الخرج", cause: "weather", severity: "medium", past: { days: 1, h: 13, m: 30, lasted: 130 }, lines: 117, notified: 110, rights: 117, status: "closed", bucket: "closed" },
  { id: "INC-1206-004", title: "تحديث برمجي لم يكتمل", place: "حي المنسك", city: "أبها", cause: "software", severity: "low", past: { days: 1, h: 2, m: 0, lasted: 22 }, lines: 58, notified: 58, rights: "none", status: "closed-none", bucket: "closed" },
  { id: "INC-1205-003", title: "انقطاع تغذية كهربائية", place: "حي العزيزية", city: "المدينة المنورة", cause: "power", severity: "medium", past: { days: 3, h: 18, m: 40, lasted: 185 }, lines: 96, notified: 94, rights: 96, status: "closed", bucket: "closed" },
  { id: "INC-1205-002", title: "قطع كيبل ألياف", place: "حي المروج", city: "تبوك", cause: "cable", thirdParty: true, severity: "high", past: { days: 3, h: 9, m: 15, lasted: 390 }, lines: 175, notified: 166, rights: 175, status: "closed", bucket: "closed" },
  { id: "INC-1204-004", title: "عطل في وحدة راديو", place: "حي النقرة", city: "حائل", cause: "equipment", severity: "low", past: { days: 4, h: 17, m: 20, lasted: 108 }, lines: 44, notified: 44, rights: 44, status: "closed", bucket: "closed" },
]

/** Start of an earlier incident: a day offset and a clock time; a negative hour means hours before now. */
function pastStart(p: NonNullable<Other["past"]>, now: number) {
  if (p.h < 0) return now + p.h * 60 * MIN
  const d = new Date(now)
  d.setDate(d.getDate() - p.days)
  d.setHours(p.h, p.m, 0, 0)
  return d.getTime()
}

function otherRow(o: Other, now: number): IncidentRow {
  const { live, past, ...row } = o
  if (live) {
    const start = now - live.ago * MIN
    return {
      ...row,
      started: whenLabel(start, now),
      startTime: hm(start),
      duration: shortDuration(live.ago),
      since: `منذ ${shortDuration(live.ago)}`,
      eta: hm(now + live.left * MIN),
      today: sameDay(start, now),
    }
  }
  const p = past!
  const start = pastStart(p, now)
  return {
    ...row,
    started: whenLabel(start, now),
    startTime: hm(start),
    duration: shortDuration(p.lasted),
    since: `دام ${shortDuration(p.lasted)}`,
    eta: row.bucket === "restored" ? `عادت ${hm(start + p.lasted * MIN)}` : "",
    today: sameDay(start, now) && row.today,
  }
}

/** Only the hero incident has a detail page in the demo; other rows stay on the list. */
export function incidentPath(row: Pick<IncidentRow, "id">) {
  return row.id === INCIDENT.id ? `/console/incidents/${row.id}` : "/console/incidents"
}

/** The hero incident as a list row, on the real clock. */
export function heroRow(h: Hero): IncidentRow {
  return {
    id: INCIDENT.id,
    title: INCIDENT.title,
    place: INCIDENT.place,
    city: INCIDENT.city,
    cause: "cable",
    thirdParty: true,
    severity: "high",
    started: whenLabel(h.startMs, h.now),
    startTime: h.start,
    duration: h.short,
    since: h.restored ? `دام ${h.short}` : `منذ ${h.short}`,
    lines: INCIDENT.lines,
    notified: h.notified,
    eta: h.restored ? `عادت ${h.restoredAt}` : h.eta,
    rights: h.settled ? INCIDENT.lines : "pending",
    status: h.settled ? "settled" : h.restored ? "verify" : "repair",
    bucket: h.restored ? "restored" : "active",
    today: true,
  }
}

/** Every incident shown on page 1 of the Incidents board, hero first. */
export function incidentRows(h: Hero): IncidentRow[] {
  return [heroRow(h), ...OTHERS.map((o) => otherRow(o, h.now))]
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

/** Daily series ending today (the real date of the demo). Today's rights are recorded when service returns. */
export function chartSeries(days: 7 | 30 | 90, now: number = Date.now()): ChartPoint[] {
  const affected = [...AFFECTED_30]
  const settled: (number | undefined)[] = [...SETTLED_30, undefined]
  // Earlier days for the 90-day view: a steady, deterministic pattern in the same range.
  for (let i = 1; i <= 60; i++) {
    const a = 90 + ((i * 73) % 211) + (i % 9 === 0 ? 140 : 0)
    affected.unshift(a)
    settled.unshift(a - ((i * 5) % 9))
  }
  const today = new Date(now)
  today.setHours(12, 0, 0, 0)
  const all = affected.map((a, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (affected.length - 1 - i))
    const day = i === affected.length - 1 ? "اليوم" : `${fmt(d.getDate())} ${MONTHS[d.getMonth()]}`
    return { day, affected: a, settled: settled[i] }
  })
  return all.slice(-days)
}
