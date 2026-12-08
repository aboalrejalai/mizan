import { useEffect, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { BILL, CERT, CUSTOMERS, INCIDENT, fmt } from "@/data/demo"

/**
 * The three demo customers as the phone shows them. Line numbers and plans follow the approved boards
 * (AppBill / AppCertificate for نورة, AppFrozen for سلطان); ريم gets the same postpaid screens.
 */
export type PhoneCustomerId = (typeof CUSTOMERS)[number]["id"]

export type PhoneCustomer = {
  id: PhoneCustomerId
  name: string
  label: string
  prepaid: boolean
  line: string
  plan: string
  certId: string
}

const base = Object.fromEntries(CUSTOMERS.map((c) => [c.id, c])) as Record<PhoneCustomerId, (typeof CUSTOMERS)[number]>

export const PHONE_CUSTOMERS: Record<PhoneCustomerId, PhoneCustomer> = {
  noura: { id: "noura", name: base.noura.name, label: base.noura.label, prepaid: false, line: "055 ••• 4471", plan: "مفوتر 150", certId: CERT.id },
  sultan: { id: "sultan", name: base.sultan.name, label: base.sultan.label, prepaid: true, line: "050 ••• 2208", plan: "باقة 30 يومًا · 20 جيجا", certId: "MZC-2026-004163" },
  reem: { id: "reem", name: base.reem.name, label: "مفوتر", prepaid: false, line: "053 ••• 1230", plan: "مفوتر 150", certId: "MZC-2026-004158" },
}

const STORE = "mizan.phone.customer"

function isId(v: string | null): v is PhoneCustomerId {
  return v === "noura" || v === "sultan" || v === "reem"
}

/** Which customer the phone shows: `?c=` wins, then this tab's sessionStorage, then نورة. */
export function useCustomer(): PhoneCustomer {
  const [params] = useSearchParams()
  const asked = params.get("c")
  const id: PhoneCustomerId = isId(asked) ? asked : (() => {
    const kept = sessionStorage.getItem(STORE)
    return isId(kept) ? kept : "noura"
  })()
  useEffect(() => {
    if (isId(asked)) sessionStorage.setItem(STORE, asked)
  }, [asked])
  return useMemo(() => PHONE_CUSTOMERS[id], [id])
}

export function rememberCustomer(id: PhoneCustomerId) {
  sessionStorage.setItem(STORE, id)
}

/** Time the outage has been running at each live step (step 3 = 9:05, step 4 = 11:05). */
export function elapsed(step: number, accusative = false): string {
  if (step <= 3) return `${fmt(5)} دقائق`
  return accusative ? `ساعتين و${fmt(5)} دقائق` : `ساعتان و${fmt(5)} دقائق`
}

export const ETA = INCIDENT.eta // 12:00–1:00 م
export const ETA_LONG = "12:00–1:00 ظهرًا"

/** Bill figures. Before the restore the outage credit is not on the bill yet. */
export function billFigures(credited: boolean) {
  const sub = credited ? BILL.plan - BILL.credit : BILL.plan
  const vat = Math.round(sub * BILL.vatRate * 100) / 100
  const total = Math.round((sub + vat) * 100) / 100
  return { plan: BILL.plan, credit: BILL.credit, sub, vat, total }
}

/** In-app notifications, in story order. The phone lists the ones already sent at this step. */
export type PhoneNote = { step: number; time: string; title: string; body: string; to: string }

export function notesFor(c: PhoneCustomer): PhoneNote[] {
  return [
    {
      step: 3,
      time: "9:05 ص",
      title: "عطل في حيّك",
      body: "نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين 12:00 و1:00 ظهرًا. التحديث القادم 11:00.",
      to: c.prepaid ? "/app" : "/app/service",
    },
    {
      step: 4,
      time: "11:00 ص",
      title: "تحديث: الإصلاح جارٍ",
      body: "فريقنا في الموقع يلحم الكيبل الآن. الموعد المتوقع لم يتغير: 12:00–1:00 ظهرًا. التحديث القادم 12:00.",
      to: "/app/service",
    },
    {
      step: 5,
      time: "1:00 م",
      title: "عادت الخدمة",
      body: c.prepaid
        ? "دام الانقطاع 4 ساعات. مددنا صلاحية باقتك 4 ساعات، دون طلب منك."
        : "دام الانقطاع 4 ساعات. لم نحتسب عليك 4 ساعات في فاتورة ديسمبر، دون طلب منك.",
      to: "/app/restored",
    },
    {
      step: 7,
      time: "1:20 م",
      title: "شهادة الانقطاع جاهزة",
      body: "شهادة موثّقة برمز QR تثبت انقطاع الخدمة عن خطك. يمكنك مشاركتها مع جهة عملك.",
      to: "/app/certificate",
    },
  ]
}

/** Prepaid validity (board AppFrozen): ends 22 Dec 2:30 pm, +4 h after the restore. */
export function validity(step: number) {
  if (step <= 0) return { d: 15, h: 5, m: 35 }
  if (step <= 5) return { d: 15, h: 5, m: 30 }
  if (step === 6) return { d: 15, h: 5, m: 25 }
  return { d: 15, h: 5, m: 10 }
}
