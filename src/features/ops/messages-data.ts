import { Bell, CalendarClock, CheckCheck, Clock, RefreshCw, Undo2, type LucideIcon } from "lucide-react"
import type { Hero } from "@/features/incident/data"
import { durationText, ETA_FROM_MIN, ETA_TO_MIN, hm } from "@/live/time"

/**
 * Message templates (board Messages). Bodies use {variable} tokens; the editor shows them as chips
 * and the preview fills them with the Yasmin outage values.
 */
export type TemplateId = "first" | "update" | "restore" | "deferred" | "maintenance" | "correction"

export type Template = {
  id: TemplateId
  icon: LucideIcon
  title: string
  hint: string
  /** Header line under the template title in the editor. */
  lead: string
  ar: string
  en: string
  /** Variables offered under the editor (Arabic names). */
  vars: string[]
}

export const TEMPLATES: Template[] = [
  {
    id: "first",
    icon: Bell,
    title: "الإبلاغ الأول",
    hint: "بعد التحقق من العطل، خلال 5 دقائق",
    lead: "يُرسل من الرقم الرسمي للمشغّل لكل خط متأثر.",
    ar: "نعلم بوجود عطل في حيّك. السبب: {السبب}. الإصلاح المتوقع بين {من} و{إلى}. التحديث القادم {التحديث القادم}. بدائل الاتصال: {رابط البدائل}",
    en: "We know there is an outage in your area. Cause: {cause}. Expected fix between {from} and {to}. Next update at {next update}. Ways to stay connected: {link}",
    vars: ["السبب", "من", "إلى", "التحديث القادم", "رابط البدائل", "اسم الحي"],
  },
  {
    id: "update",
    icon: RefreshCw,
    title: "التحديث الدوري",
    hint: "في الموعد المعلن، حتى دون جديد",
    lead: "يُرسل في الموعد الذي وعدت به الرسالة السابقة.",
    ar: "تحديث عن العطل في {اسم الحي}: الإصلاح جارٍ والموعد المتوقع بين {من} و{إلى} لم يتغير. التحديث القادم {التحديث القادم}.",
    en: "Update on the outage in {area}: repair is under way and the expected fix between {from} and {to} is unchanged. Next update at {next update}.",
    vars: ["اسم الحي", "من", "إلى", "التحديث القادم"],
  },
  {
    id: "restore",
    icon: CheckCheck,
    title: "عودة الخدمة",
    hint: "مع الاستحقاق ورابط الشهادة",
    lead: "يُرسل لكل خط متأثر لحظة عودة الخدمة، ومعه رسالة نصية.",
    ar: "عادت الخدمة في {اسم الحي}. مدة الانقطاع {المدة}. {الاستحقاق}. شهادة الانقطاع: {رابط الشهادة}",
    en: "Service is back in {area}. The outage lasted {duration}. {entitlement}. Outage certificate: {certificate link}",
    vars: ["اسم الحي", "المدة", "الاستحقاق", "رابط الشهادة"],
  },
  {
    id: "deferred",
    icon: Clock,
    title: "الإبلاغ المؤجّل",
    hint: "لمن لم تصله رسالة أثناء العطل",
    lead: "يُرسل برسالة نصية عند عودة الخدمة للخطوط التي لم يصلها الإبلاغ الأول.",
    ar: "انقطعت الخدمة في حيّك من {من} إلى {إلى}، ولم تصلك رسالتنا أثناء العطل. {الاستحقاق}. الشهادة: {رابط الشهادة}",
    en: "Service in your area was down from {from} to {to}, and our message could not reach you. {entitlement}. Certificate: {certificate link}",
    vars: ["من", "إلى", "الاستحقاق", "رابط الشهادة"],
  },
  {
    id: "maintenance",
    icon: CalendarClock,
    title: "صيانة مجدولة",
    hint: "قبل الموعد بست ساعات على الأقل",
    lead: "يُرسل قبل الصيانة بست ساعات على الأقل لكل خط في نطاقها.",
    ar: "صيانة مجدولة في {اسم الحي} يوم {اليوم} من {من} إلى {إلى}. قد تنقطع الخدمة خلالها. بدائل الاتصال: {رابط البدائل}",
    en: "Planned maintenance in {area} on {day} from {from} to {to}. Service may be interrupted. Ways to stay connected: {link}",
    vars: ["اسم الحي", "اليوم", "من", "إلى", "رابط البدائل"],
  },
  {
    id: "correction",
    icon: Undo2,
    title: "تصحيح تنبيه خاطئ",
    hint: "اعتذار وتوضيح خلال 10 دقائق",
    lead: "يُرسل لمن وصله تنبيه خاطئ، خلال 10 دقائق من اكتشافه.",
    ar: "نعتذر: رسالتنا السابقة عن عطل في {اسم الحي} أُرسلت بالخطأ. الخدمة تعمل بشكل طبيعي ولا يلزمك شيء.",
    en: "Our apologies: the earlier outage message for {area} was sent in error. Service is working normally.",
    vars: ["اسم الحي"],
  },
]

const EN_TIME = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" })
const EN_DAY = new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long" })
const AR_DAY = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" })
const enMinutes = (m: number) => (m === 1 ? "1 minute" : m < 60 ? `${m} minutes` : `${Math.floor(m / 60)} h ${m % 60} min`)

/** Values for the live Yasmin outage on the real clock, keyed by the token names used in the bodies. */
export function liveValues(h: Hero): Record<string, string> {
  const from = h.startMs + ETA_FROM_MIN * 60_000
  const to = h.startMs + ETA_TO_MIN * 60_000
  const maintenance = h.now + 2 * 24 * 60 * 60_000
  const minutes = Math.max(1, h.mins)
  return {
    السبب: "قطع كيبل",
    من: hm(from),
    إلى: hm(to),
    "التحديث القادم": h.nextUpdate,
    "رابط البدائل": "op.example/alt",
    "اسم الحي": "حي الياسمين",
    المدة: h.restored ? h.duration : durationText(minutes),
    الاستحقاق: "لن تُحتسب مدة الانقطاع في فاتورتك",
    "رابط الشهادة": "op.example/c/4171",
    اليوم: AR_DAY.format(maintenance),
    cause: "fiber cable cut",
    from: EN_TIME.format(from),
    to: EN_TIME.format(to),
    "next update": EN_TIME.format(h.startMs + (Math.floor(Math.max(0, h.now - h.startMs) / 600_000) + 1) * 600_000),
    link: "op.example/alt",
    area: "Al Yasmin",
    duration: enMinutes(minutes),
    entitlement: "The outage time will not be charged on your bill",
    "certificate link": "op.example/c/4171",
    day: EN_DAY.format(maintenance),
  }
}

/** When each template reaches the customer in the live story: the real step time, or the expected one. */
export function templateAt(id: TemplateId, h: Hero): string {
  const live = h.started ? "" : "—"
  switch (id) {
    case "first":
      return h.at(3) || live || "فور تحديد الخطوط"
    case "update":
      return h.at(4) || live || h.nextUpdate
    case "restore":
    case "deferred":
      return h.at(5) || "عند العودة"
    case "maintenance":
      return "قبل الموعد بست ساعات"
    case "correction":
      return "خلال 10 دقائق"
  }
}

export type Part = { text: string; token?: boolean }

export function parts(body: string): Part[] {
  return body.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { text: p.slice(1, -1), token: true } : { text: p }))
}

export const fill = (body: string, values: Record<string, string>) => body.replace(/\{([^}]+)\}/g, (_, k: string) => values[k] ?? k)

/** Length and SMS segments: UCS-2 for Arabic (70/67), GSM for English (160/153). */
export function countLabel(body: string, arabic: boolean, values: Record<string, string>): string {
  const n = fill(body, values).length
  const [single, multi] = arabic ? [70, 67] : [160, 153]
  const seg = n <= single ? 1 : Math.ceil(n / multi)
  const ar = new Intl.NumberFormat("ar-SA-u-nu-latn").format
  return `${ar(n)} حرفًا · ${seg === 1 ? "رسالة واحدة" : seg === 2 ? "رسالتان" : `${ar(seg)} رسائل`}`
}
