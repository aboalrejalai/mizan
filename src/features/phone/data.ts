import { useEffect, useMemo } from "react"
import type { PersonaKind, Visitor } from "@/live/model"
import { useStory } from "@/story/story"
import { useSearchParams } from "react-router-dom"
import { BILL, CERT, CUSTOMERS, fmt } from "@/data/demo"
import { durationText, hm, UPDATE_EVERY_MIN, type LiveTimes } from "@/live/time"

/**
 * The three demo customers as the phone shows them. Line numbers and plans follow the approved boards
 * (AppBill / AppCertificate for نورة, AppFrozen for سلطان); ريم gets the same postpaid screens.
 */
export type PhoneCustomerId = (typeof CUSTOMERS)[number]["id"]

export type PhoneCustomer = {
  /** demo id (noura / sultan / reem) or the live visitor id */
  id: string
  /** which demo journey this phone follows */
  base: PhoneCustomerId
  kind: PersonaKind
  name: string
  label: string
  prepaid: boolean
  /** works remotely: the certificate is the point */
  remote: boolean
  line: string
  plan: string
  certId: string
  /** joined from the stage QR */
  visitor: boolean
}

const base = Object.fromEntries(CUSTOMERS.map((c) => [c.id, c])) as Record<PhoneCustomerId, (typeof CUSTOMERS)[number]>

export const PHONE_CUSTOMERS: Record<PhoneCustomerId, PhoneCustomer> = {
  noura: { id: "noura", base: "noura", kind: "postpaid", name: base.noura.name, label: base.noura.label, prepaid: false, remote: false, line: "055 ••• 4471", plan: "مفوتر 150", certId: CERT.id, visitor: false },
  sultan: { id: "sultan", base: "sultan", kind: "prepaid", name: base.sultan.name, label: base.sultan.label, prepaid: true, remote: false, line: "050 ••• 2208", plan: "باقة 30 يومًا · 20 جيجا", certId: "MZC-2026-004163", visitor: false },
  reem: { id: "reem", base: "reem", kind: "remote", name: base.reem.name, label: "تعمل عن بُعد", prepaid: false, remote: true, line: "053 ••• 1230", plan: "مفوتر 150", certId: "MZC-2026-004158", visitor: false },
}

export const KIND_LABEL: Record<PersonaKind, string> = { postpaid: "مفوتر", prepaid: "مسبق الدفع", remote: "يعمل عن بُعد" }
const KIND_BASE: Record<PersonaKind, PhoneCustomerId> = { postpaid: "noura", prepaid: "sultan", remote: "reem" }

/** A phone that joined from the stage QR, shown as its own customer. */
export function customerOfVisitor(v: Visitor): PhoneCustomer {
  const b = PHONE_CUSTOMERS[KIND_BASE[v.kind]]
  return { ...b, id: v.id, kind: v.kind, name: v.name, label: KIND_LABEL[v.kind], line: v.line, certId: v.certId, visitor: true }
}

const STORE = "mizan.phone.customer"
export const VISITOR_STORE = "mizan.visitor"

function isId(v: string | null): v is PhoneCustomerId {
  return v === "noura" || v === "sultan" || v === "reem"
}

export function storedVisitor(): Visitor | null {
  try {
    return JSON.parse(localStorage.getItem(VISITOR_STORE) ?? "null") as Visitor | null
  } catch {
    return null
  }
}

/**
 * Which customer the phone shows: `?c=` (a demo customer) wins; then the customer this phone got from the stage QR;
 * then this tab's demo choice; then نورة.
 */
export function useCustomer(): PhoneCustomer {
  const [params] = useSearchParams()
  const { live } = useStory()
  const asked = params.get("c")
  const mine = storedVisitor()
  const visitor = mine ? (live.visitors.find((v) => v.id === mine.id) ?? mine) : null
  useEffect(() => {
    if (isId(asked)) sessionStorage.setItem(STORE, asked)
  }, [asked])
  return useMemo(() => {
    if (isId(asked)) return PHONE_CUSTOMERS[asked]
    if (visitor) return customerOfVisitor(visitor)
    const kept = sessionStorage.getItem(STORE)
    return PHONE_CUSTOMERS[isId(kept) ? kept : "noura"]
  }, [asked, visitor])
}

export function rememberCustomer(id: PhoneCustomerId) {
  sessionStorage.setItem(STORE, id)
  localStorage.removeItem(VISITOR_STORE)
}

const MIN = 60_000
const DAY = 24 * 60 * MIN
const MONTH = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { month: "long" })
const DAY_MONTH = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long" })

/** «ديسمبر» */
export const monthName = (t: number | Date) => MONTH.format(t)
/** «22 ديسمبر» */
export const dayMonth = (t: number | Date) => DAY_MONTH.format(t)

/** Outage length so far (live) or in all (restored): «7 دقائق». `acc` gives «دقيقتين / ساعتين». At least one minute. */
export const outageText = (t: LiveTimes, acc = false) => durationText(Math.max(1, Math.round(t.minutes)), acc)

/** Real time the outage has been running: «أقل من دقيقة», «7 دقائق». */
export const elapsed = (t: LiveTimes, acc = false) => durationText(t.minutes, acc)

/** Arabic counted noun: 1 «ساعة», 2 «ساعتان», 3–10 «ساعات», else «ساعة». */
export function countWord(n: number, one: string, two: string, few: string, many: string) {
  return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? few : many
}

/** The bill month of the real date: «ديسمبر», due on the 1st of the next month. */
export function billPeriod(now: number) {
  const d = new Date(now)
  const y = d.getFullYear()
  const m = d.getMonth()
  return {
    month: monthName(d),
    year: y,
    lastDay: new Date(y, m + 1, 0).getDate(),
    due: dayMonth(new Date(y, m + 1, 1)),
  }
}

/** Bill figures with the real outage credit. Before the rights are settled the credit is not on the bill yet. */
export function billFigures(credited: boolean, credit: number) {
  const c = credited ? credit : 0
  const sub = Math.round((BILL.plan - c) * 100) / 100
  const vat = Math.round(sub * BILL.vatRate * 100) / 100
  const total = Math.round((sub + vat) * 100) / 100
  return { plan: BILL.plan, credit, sub, vat, total }
}

/** First scheduled update after `t`: every UPDATE_EVERY_MIN minutes from the outage start. */
function updateAfter(start: number, t: number) {
  const since = Math.max(0, (t - start) / MIN)
  return hm(start + (Math.floor(since / UPDATE_EVERY_MIN) + 1) * UPDATE_EVERY_MIN * MIN)
}

/** In-app notifications, in story order. The phone lists the ones already sent at this step. */
export type PhoneNote = { step: number; time: string; title: string; body: string; to: string }

/**
 * The messages this line gets, with the real time each step happened. `at` (the live room's step times) gives each
 * update its own «next update»; without it the current one is used.
 */
export function notesFor(c: PhoneCustomer, times: LiveTimes, at?: readonly (number | null)[]): PhoneNote[] {
  const next = (k: number) => (at?.[k] ? updateAfter(times.start, at[k]!) : times.nextUpdate)
  const dur = outageText(times)
  const durAcc = outageText(times, true)
  const month = monthName(at?.[5] ?? times.start)
  return [
    {
      step: 3,
      time: times.stepTime(3),
      title: "عطل في حيّك",
      body: `نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين ${times.etaFrom} و${times.etaTo}. التحديث القادم ${next(3)}.`,
      to: c.prepaid ? "/app" : "/app/service",
    },
    {
      step: 4,
      time: times.stepTime(4),
      title: "تحديث: الإصلاح جارٍ",
      body: `فريقنا في الموقع يلحم الكيبل الآن. الموعد المتوقع لم يتغير: ${times.eta}. التحديث القادم ${next(4)}.`,
      to: "/app/service",
    },
    {
      step: 5,
      time: times.stepTime(5),
      title: "عادت الخدمة",
      body: c.prepaid
        ? `دام الانقطاع ${dur}. مددنا صلاحية باقتك ${durAcc}، دون طلب منك.`
        : `دام الانقطاع ${dur}. لم نحتسب عليك ${durAcc}: خصم ${fmt(times.credit, 2)} ر.س في فاتورة ${month}، دون طلب منك.` +
          (c.remote ? " وتصلك شهادة انقطاع موثّقة لجهة عملك خلال دقائق." : ""),
      to: "/app/restored",
    },
    {
      step: 7,
      time: times.stepTime(7),
      title: "شهادة الانقطاع جاهزة",
      body: "شهادة موثّقة برمز QR تثبت انقطاع الخدمة عن خطك. يمكنك مشاركتها مع جهة عملك.",
      to: "/app/certificate",
    },
  ]
}

/** Prepaid plan validity left when the outage starts (board AppFrozen): 15 days 5 h 35 min. */
const VALIDITY_MS = ((15 * 24 + 5) * 60 + 35) * MIN

/**
 * Prepaid validity on the real clock. The plan ends at a fixed time (outage start + 15 d 5 h 35 min); the counter
 * stops while the service is down and resumes at the restore, so the plan ends later by the outage length.
 */
export function validity(at: readonly (number | null)[], now: number) {
  const started = at[1] ?? null
  const restored = at[5] ?? null
  const start = started ?? now
  const ends = start + VALIDITY_MS
  const extension = started && restored ? restored - started : 0
  const clock = started && !restored ? started : now
  const left = Math.max(0, Math.ceil((ends + extension - clock) / MIN))
  return {
    d: Math.floor(left / (24 * 60)),
    h: Math.floor((left % (24 * 60)) / 60),
    m: left % 60,
    /** original end */
    ends,
    /** end after the outage is added */
    extendedTo: ends + extension,
    /** the 30-day plan began */
    began: ends - 30 * DAY,
  }
}

/** The customer's notifications at the current real times. */
export function useNotes(c: PhoneCustomer) {
  const { times, live } = useStory()
  return notesFor(c, times, live.at)
}
