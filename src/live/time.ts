import type { LiveState } from "./model"

/**
 * Real-clock timeline of the live outage. The outage starts when the presenter reaches step 1; every time on
 * every screen is the real time a step happened (or, before it, a projection from now). Arabic text, English digits.
 */
export const ETA_FROM_MIN = 15
export const ETA_TO_MIN = 25
export const UPDATE_EVERY_MIN = 10
/** Postpaid plan used for the credit: 150 SAR for a 30-day month. */
export const PLAN_SAR = 150
const MONTH_MIN = 30 * 24 * 60

const TIME = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { hour: "numeric", minute: "2-digit" })
const DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const SHORT_DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" })
const MIN = 60_000

/** «4:05 م» */
export const hm = (t: number | Date) => TIME.format(t)
/** «4:05» without ص/م, for ranges */
export const hmBare = (t: number | Date) => TIME.format(t).replace(/\s?[صم]$/, "")
/** «الثلاثاء، 8 ديسمبر 2026» */
export const longDate = (t: number | Date) => DATE.format(t)
/** «8 ديسمبر 2026» */
export const shortDate = (t: number | Date) => SHORT_DATE.format(t)

/** «دقيقة» «دقيقتان» «3 دقائق» «11 دقيقة» «ساعة و5 دقائق». `acc` gives the accusative «دقيقتين / ساعتين». */
export function durationText(min: number, acc = false): string {
  const m = Math.max(0, Math.round(min))
  if (m < 1) return "أقل من دقيقة"
  const h = Math.floor(m / 60)
  const r = m % 60
  const mins = (n: number) =>
    n === 1 ? "دقيقة" : n === 2 ? (acc ? "دقيقتين" : "دقيقتان") : n <= 10 ? `${n} دقائق` : `${n} دقيقة`
  const hours = (n: number) => (n === 1 ? "ساعة" : n === 2 ? (acc ? "ساعتين" : "ساعتان") : n <= 10 ? `${n} ساعات` : `${n} ساعة`)
  if (!h) return mins(r)
  return r ? `${hours(h)} و${mins(r)}` : hours(h)
}

/** «0:07» elapsed h:mm */
export const elapsedClock = (min: number) => {
  const m = Math.max(0, Math.floor(min))
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`
}

/** Postpaid credit for the outage, SAR, at least 0.01 once there is an outage. */
export const creditFor = (min: number) => (min <= 0 ? 0 : Math.max(0.01, Math.round((PLAN_SAR / MONTH_MIN) * min * 100) / 100))

export type LiveTimes = {
  started: boolean
  restored: boolean
  /** epoch ms of the outage start (projected to now before step 1) */
  start: number
  /** real time of step k, or "" when not reached */
  stepTime: (k: number) => string
  detect: string
  etaFrom: string
  etaTo: string
  /** «4:20–4:30 م» */
  eta: string
  nextUpdate: string
  restoredAt: string
  /** minutes the outage lasted (until now while live) */
  minutes: number
  /** «7 دقائق» */
  duration: string
  /** «0:07» */
  elapsed: string
  credit: number
  date: string
  dateShort: string
  now: string
}

export function liveTimes(s: Pick<LiveState, "step" | "at">, now: number): LiveTimes {
  const start = s.at[1] ?? now
  const restoredMs = s.at[5]
  const end = restoredMs ?? now
  const minutes = s.at[1] ? Math.max(0, (end - start) / MIN) : 0
  const step = (k: number) => (s.at[k] ? hm(s.at[k]!) : "")
  const sinceStart = Math.max(0, (now - start) / MIN)
  const nextUpdateMs = start + (Math.floor(sinceStart / UPDATE_EVERY_MIN) + 1) * UPDATE_EVERY_MIN * MIN
  const etaFrom = start + ETA_FROM_MIN * MIN
  const etaTo = start + ETA_TO_MIN * MIN
  return {
    started: s.at[1] !== null,
    restored: restoredMs !== null,
    start,
    stepTime: step,
    detect: hm(start),
    etaFrom: hm(etaFrom),
    etaTo: hm(etaTo),
    eta: `${hmBare(etaFrom)}–${hm(etaTo)}`,
    nextUpdate: hm(nextUpdateMs),
    restoredAt: restoredMs ? hm(restoredMs) : "",
    minutes,
    duration: durationText(Math.max(1, Math.round(minutes))),
    elapsed: elapsedClock(minutes),
    credit: creditFor(Math.max(1, Math.round(minutes))),
    date: longDate(start),
    dateShort: shortDate(start),
    now: hm(now),
  }
}
