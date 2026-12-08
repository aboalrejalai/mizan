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

/** Today's audit chain for the Yasmin outage (board Compliance), newest first. `step` = story step it happens at. */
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

export const AUDIT: AuditEvent[] = [
  { time: "1:04 م", at: "13:04", event: "تحقق من شهادة", icon: ScanLine, tone: "info", category: "certificates", ref: "MZC-004171", actor: "زائر صفحة التحقق", actorKind: "visitor", detail: "النتيجة: موثّقة", hash: "c41e…7d02", step: 7 },
  { time: "1:02 م", at: "13:02", event: "إصدار الشهادات", icon: FileBadge, tone: "success", category: "certificates", ref: INC, actor: "ميزان", actorKind: "system", detail: "45 شهادة موقّعة رقميًا", hash: "9f2c…a41b", step: 7 },
  { time: "1:01 م", at: "13:01", event: "قيد استحقاق · مسبق الدفع", icon: Wallet, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "تمديد صلاحية 17 باقة · 68 ساعة", hash: "5b77…e390", step: 6 },
  { time: "1:01 م", at: "13:01", event: "قيد استحقاق · مفوتر", icon: ReceiptText, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "28 خطًا · 112 ساعة غير محتسبة · فاتورة ديسمبر", hash: "e80a…1c5f", step: 6 },
  { time: "1:00 م", at: "13:00", event: "رسالة عودة الخدمة", icon: MessageSquare, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "45 مستلمًا · وصلت 45", hash: "2d19…b6aa", step: 5 },
  { time: "1:00 م", at: "13:00", event: "عودة الخدمة", icon: CheckCircle2, tone: "success", category: "incidents", ref: INC, actor: "نظام مراقبة الشبكة", actorKind: "system", detail: "مدة الانقطاع 4 ساعات", hash: "71f3…0e84", step: 5 },
  { time: "11:00 ص", at: "11:00", event: "رسالة تحديث", icon: RefreshCw, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "45 مستلمًا · وصلت 37", hash: "a6c2…94d1", step: 4 },
  { time: "9:12 ص", at: "09:12", event: "كشف رقم كامل", icon: Eye, tone: "warning", category: "access", ref: "055 ••• 4471", actor: "خالد الدوسري", actorRole: "دعم العملاء", actorKind: "person", detail: "السبب المسجّل: اتصال من صاحب الخط", hash: "08be…f217", step: 3 },
  { time: "9:05 ص", at: "09:05", event: "رسالة الإبلاغ الأول", icon: Bell, tone: "info", category: "messages", ref: INC, actor: "ميزان", actorKind: "system", detail: "بعد تأكيد العطل من مصدرين · وصلت 37 من 45", hash: "f402…6c3e", step: 3 },
  { time: "9:02 ص", at: "09:02", event: "تحديد الخطوط وتجميد الصلاحية", icon: Snowflake, tone: "success", category: "entitlements", ref: INC, actor: "محرك الاستحقاق", actorKind: "system", detail: "45 خطًا · 17 باقة مجمّدة · القاعدة: الإصدار 3", hash: "3a95…d7b0", step: 2 },
  { time: "9:00 ص", at: "09:00", event: "رصد العطل", icon: TriangleAlert, tone: "destructive", category: "incidents", ref: INC, actor: "نظام مراقبة الشبكة", actorKind: "system", detail: "توقف 3 مواقع خلوية · قطع كيبل", hash: "b1d8…42f6", step: 1 },
]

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
