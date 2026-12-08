import { Bell, CalendarClock, CheckCheck, Clock, RefreshCw, Undo2, type LucideIcon } from "lucide-react"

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
  /** Time the message reaches the customer in the Yasmin story. */
  at: string
  /** Counts as shown on the board (Arabic, English); computed when absent. */
  counts?: [string, string]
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
    at: "9:05 ص",
    counts: ["138 حرفًا · رسالتان", "152 حرفًا · رسالة واحدة"],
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
    at: "11:00 ص",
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
    at: "1:00 م",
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
    at: "1:00 م",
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
    at: "7:00 ص",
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
    at: "9:15 ص",
  },
]

/** Values for the Yasmin outage, keyed by the token names used in the bodies. */
export const VALUES: Record<string, string> = {
  السبب: "قطع كيبل",
  من: "12:00",
  إلى: "1:00 ظهرًا",
  "التحديث القادم": "11:00",
  "رابط البدائل": "op.example/alt",
  "اسم الحي": "حي الياسمين",
  المدة: "4 ساعات",
  الاستحقاق: "لن تُحتسب مدة الانقطاع في فاتورتك",
  "رابط الشهادة": "op.example/c/4171",
  اليوم: "الخميس 10 ديسمبر",
  cause: "fiber cable cut",
  from: "12:00",
  to: "1:00 pm",
  "next update": "11:00",
  link: "op.example/alt",
  area: "Al Yasmin",
  duration: "4 hours",
  entitlement: "The outage time will not be charged on your bill",
  "certificate link": "op.example/c/4171",
  day: "Thursday 10 December",
}

export type Part = { text: string; token?: boolean }

export function parts(body: string): Part[] {
  return body.split(/(\{[^}]+\})/).filter(Boolean).map((p) => (p.startsWith("{") ? { text: p.slice(1, -1), token: true } : { text: p }))
}

export const fill = (body: string) => body.replace(/\{([^}]+)\}/g, (_, k: string) => VALUES[k] ?? k)

/** Length and SMS segments: UCS-2 for Arabic (70/67), GSM for English (160/153). */
export function countLabel(body: string, arabic: boolean): string {
  const n = fill(body).length
  const [single, multi] = arabic ? [70, 67] : [160, 153]
  const seg = n <= single ? 1 : Math.ceil(n / multi)
  const ar = new Intl.NumberFormat("ar-SA-u-nu-latn").format
  return `${ar(n)} حرفًا · ${seg === 1 ? "رسالة واحدة" : seg === 2 ? "رسالتان" : `${ar(seg)} رسائل`}`
}
