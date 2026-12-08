import {
  Bell,
  CheckCircle2,
  Eye,
  FileBadge,
  MessageSquare,
  ReceiptText,
  RefreshCw,
  ScanLine,
  Snowflake,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { INCIDENT, fmt } from "@/data/demo"
import { minutesCount, type Hero } from "@/features/incident/data"
import { hm } from "@/live/time"

/** Audit events (board Compliance). `step` = story step it happens at. */
export type AuditCategory = "incidents" | "messages" | "entitlements" | "certificates" | "rules" | "access"
export type Tone = "info" | "success" | "warning" | "destructive" | "primary"

export type AuditEvent = {
  time: string
  /** Same time in Latin for the CSV. */
  at: string
  event: string
  icon: LucideIcon
  tone: Tone
  category: AuditCategory
  ref: string
  actor: string
  actorRole?: string
  actorKind: "system" | "person" | "visitor"
  detail: string
  hash: string
  step: number
}

const INC = "INC-1207-004"

/** «13:04» for the CSV. */
const latin = (t: number) => {
  const d = new Date(t)
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
}

type Seed = Omit<AuditEvent, "time" | "at">

const SEEDS: Seed[] = [
  { event: "تحقق من شهادة", icon: ScanLine, tone: "info", category: "certificates", ref: "MZC-004171", actor: "زائر صفحة التحقق", actorKind: "visitor", detail: "النتيجة: موثّقة", hash: "c41e…7d02", step: 7 },
  { event: "إصدار الشهادات", icon: FileBadge, tone: "success", category: "certificates", ref: INC, actor: "ميزان", actorKind: "system", detail: `${fmt(INCIDENT.certificates)} شهادة موقّعة رقميًا`, hash: "9f2c…a41b", step: 7 },
  { event: "قيد استحقاق · مسبق الدفع", icon: Wallet, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "", hash: "5b77…e390", step: 6 },
  { event: "قيد استحقاق · مفوتر", icon: ReceiptText, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "", hash: "e80a…1c5f", step: 6 },
  { event: "رسالة عودة الخدمة", icon: MessageSquare, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "45 مستلمًا · وصلت 45", hash: "2d19…b6aa", step: 5 },
  { event: "عودة الخدمة", icon: CheckCircle2, tone: "success", category: "incidents", ref: INC, actor: "نظام مراقبة الشبكة", actorKind: "system", detail: "", hash: "71f3…0e84", step: 5 },
  { event: "رسالة تحديث", icon: RefreshCw, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "45 مستلمًا · وصلت 37", hash: "a6c2…94d1", step: 4 },
  { event: "كشف رقم كامل", icon: Eye, tone: "warning", category: "access", ref: "055 ••• 4471", actor: "خالد الدوسري", actorRole: "دعم العملاء", actorKind: "person", detail: "السبب المسجّل: اتصال من صاحب الخط", hash: "08be…f217", step: 3 },
  { event: "رسالة الإبلاغ الأول", icon: Bell, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "بعد تأكيد العطل من مصدرين · وصلت 37 من 45", hash: "f402…6c3e", step: 3 },
  { event: "تحديد الخطوط وتجميد الصلاحية", icon: Snowflake, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "45 خطًا · 17 باقة مجمّدة · القاعدة: الإصدار 3", hash: "3a95…d7b0", step: 2 },
  { event: "رصد العطل", icon: TriangleAlert, tone: "destructive", category: "incidents", ref: INC, actor: "نظام مراقبة الشبكة", actorKind: "system", detail: "توقف 3 مواقع خلوية · قطع كيبل", hash: "b1d8…42f6", step: 1 },
]

/** Today's audit chain for the live outage, newest first: only the steps reached so far, each at its real time. */
export function auditEvents(h: Hero): AuditEvent[] {
  const detail: Record<string, string> = {
    "قيد استحقاق · مسبق الدفع": `تمديد صلاحية ${fmt(INCIDENT.prepaid)} باقة · ${minutesCount(INCIDENT.prepaid * h.mins)}`,
    "قيد استحقاق · مفوتر": `${fmt(INCIDENT.postpaid)} خطًا · ${minutesCount(INCIDENT.postpaid * h.mins)} غير محتسبة · فاتورة ${h.month}`,
    "عودة الخدمة": `مدة الانقطاع ${h.duration}`,
  }
  return SEEDS.flatMap((e) => {
    const t = h.ms(e.step)
    if (t === null || e.step > h.step) return []
    return [{ ...e, detail: detail[e.event] ?? e.detail, time: hm(t), at: latin(t) }]
  })
}

/** Events of the live chain in all (for the totals line). */
export const AUDIT_CHAIN_LENGTH = SEEDS.length

export const AUDIT_TABS: { id: "all" | AuditCategory; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "incidents", label: "الأعطال" },
  { id: "messages", label: "الرسائل" },
  { id: "entitlements", label: "الاستحقاقات" },
  { id: "certificates", label: "الشهادات" },
  { id: "rules", label: "القواعد" },
  { id: "access", label: "الوصول للبيانات" },
]

/** Board total for the day, 11 events of which are the Yasmin chain above. */
export const AUDIT_TODAY_TOTAL = 2840

/** The regulator report (board: closed incidents 1–7 Dec). */
export const REPORT = {
  evidence: [
    { label: "أعطال مغلقة موثقة", value: "35", n: 35 },
    { label: "خطوط متأثرة", value: "5,572", n: 5572 },
    { label: "رسائل بأدلة الوصول", value: "17,420", n: 17420 },
    { label: "استحقاقات مقيّدة", value: "5,207", n: 5207 },
    { label: "شهادات صادرة", value: "5,207", n: 5207 },
    { label: "خطوط دون الحد الأدنى، مع السبب", value: "124", n: 124 },
  ],
  clauses: [
    { id: "البند 14-1", text: "لا تُحتسب رسوم خلال فترة العطل", proof: "3,240 قيدًا", n: 3240 },
    { id: "البند 14-3", text: "رسالة برقم الحالة ووقت الإصلاح المتوقع", proof: "17,420 رسالة", n: 17420 },
    { id: "البند 29-2", text: "تسوية المقابل المالي عند الانقطاع", proof: "5,207 خطوط", n: 5207 },
  ],
}

/** Escalated complaints per 100k subscriptions (illustrative, inside the regulator's published range). */
export const RANKING = [
  { name: "مشغّل أ", value: 2 },
  { name: "مشغّل ب", value: 6 },
  { name: "مشغّل تجريبي", value: 9, ours: true },
  { name: "مشغّل ج", value: 14 },
  { name: "مشغّل د", value: 33 },
  { name: "مشغّل هـ", value: 231, clipped: true },
]
