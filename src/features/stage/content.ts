import { BILL, CUSTOMERS, INCIDENT, fmt } from "@/data/demo"
import type { Tone } from "./theme"

/**
 * What the stage says at each story step (0–7). Steps 4 and 7 are the approved boards
 * (design/Stage.dc.html, design/StageDone.dc.html) word for word; the others follow the STEPS
 * descriptions in src/story/story.tsx: before the cut nothing is red, 1–2 the area turns red,
 * 3 notifications counted, 4 update, 5 restored, 6 rights settled, 7 certificates.
 */

/** Short stepper labels and times, as on the boards' footer (steps 1–7). */
export const STEPPER = [
  { id: 1, label: "الرصد", time: "9:00 ص" },
  { id: 2, label: "المتأثرون", time: "9:02 ص" },
  { id: 3, label: "الإبلاغ", time: "9:05 ص" },
  { id: 4, label: "التحديث", time: "11:00 ص" },
  { id: 5, label: "عودة الخدمة", time: "1:00 م" },
  { id: 6, label: "الحقوق", time: "1:01 م" },
  { id: 7, label: "الشهادات", time: "1:02 م" },
] as const

export type Kpi = { label: string; value: string; sub: string; tone?: "danger" | "success" }
export type CustomerState = { sub: string; badge: string; tone: Tone }
export type StatusPill = { text: string; tone: Tone }

export type StageContent = {
  eyebrow: string
  headline: string
  status: StatusPill
  kpis: [Kpi, Kpi, Kpi, Kpi]
  /** Keyed by CUSTOMERS[].id */
  customers: Record<(typeof CUSTOMERS)[number]["id"], CustomerState>
  qr: "app" | "verify"
}

const N = (n: number) => fmt(n)
const LINES = N(INCIDENT.lines)
const SPLIT = `${N(INCIDENT.postpaid)} مفوترًا و${N(INCIDENT.prepaid)} مسبق الدفع`
const ETA = "12:00–1:00"
const LIVE: StatusPill = { text: "العطل قائم", tone: "danger" }
const DONE: StatusPill = { text: `عادت الخدمة · دام العطل ${N(INCIDENT.durationHours)} ساعات`, tone: "success" }

const settledKpis = (certs: Kpi): StageContent["kpis"] => [
  { label: "خطًا أُبلغ وسُوّي", value: LINES, sub: "لا شكوى ولا اتصال", tone: "success" },
  { label: "ساعات لم تُحتسب", value: N(INCIDENT.durationHours), sub: "من 9:00 ص إلى 1:00 م" },
  {
    label: "ساعة خطّ أُعيدت",
    value: N(INCIDENT.lineHours),
    sub: `${N(INCIDENT.postpaid * INCIDENT.durationHours)} للمفوتر و${N(INCIDENT.prepaid * INCIDENT.durationHours)} تمديدًا للمسبق`,
    tone: "success",
  },
  certs,
]

const settledCustomers = (reem: CustomerState): StageContent["customers"] => ({
  noura: { sub: "سطر في فاتورة ديسمبر", badge: `خصم ${fmt(BILL.credit, 2)} ر.س`, tone: "success" },
  sultan: { sub: "تنتهي الباقة 22 ديسمبر 6:30 م", badge: `+${N(INCIDENT.durationHours)} ساعات صلاحية`, tone: "info" },
  reem,
})

export const STAGE: Record<number, StageContent> = {
  0: {
    eyebrow: "قبل العطل · 8:55 ص",
    headline: "الشبكة تعمل كالمعتاد. ميزان يراقب الأبراج قبل أن يشعر بها أحد.",
    status: { text: "الشبكة تعمل", tone: "success" },
    kpis: [
      { label: "خطًا متأثرًا", value: "—", sub: "الأبراج الثلاثة تعمل" },
      { label: "وصلهم الإبلاغ", value: "—", sub: "لا شيء يستدعي الإبلاغ" },
      { label: "ساعة منذ الانقطاع", value: "—", sub: "لا انقطاع" },
      { label: "العودة المتوقعة", value: "—", sub: "الخدمة قائمة" },
    ],
    customers: {
      noura: { sub: "الخدمة تعمل", badge: "طبيعي", tone: "neutral" },
      sultan: { sub: "باقة 30 يومًا", badge: "طبيعي", tone: "neutral" },
      reem: { sub: "اجتماع عن بُعد 10:00", badge: "طبيعي", tone: "neutral" },
    },
    qr: "app",
  },
  1: {
    eyebrow: "المرحلة 1 من 7 · رصد العطل",
    headline: "توقفت ثلاثة أبراج. ميزان رصد العطل قبل أن يتصل أحد.",
    status: { ...LIVE, text: "العطل قائم · بدأ الآن" },
    kpis: [
      { label: "برجًا متوقفًا", value: N(INCIDENT.towers.length), sub: "رصدها نظام المراقبة 9:00 ص", tone: "danger" },
      { label: "وصلهم الإبلاغ", value: "—", sub: "يبدأ بعد تحديد الخطوط" },
      { label: "ساعة منذ الانقطاع", value: "—", sub: "بدأ العطل 9:00 ص" },
      { label: "العودة المتوقعة", value: "—", sub: "قيد التقدير" },
    ],
    customers: {
      noura: { sub: "انقطعت الخدمة 9:00", badge: "متأثرة", tone: "danger" },
      sultan: { sub: "انقطعت الخدمة 9:00", badge: "متأثر", tone: "danger" },
      reem: { sub: "اجتماع 10:00 بعد ساعة", badge: "متأثرة", tone: "danger" },
    },
    qr: "app",
  },
  2: {
    eyebrow: "المرحلة 2 من 7 · تحديد الخطوط",
    headline: `${LINES} خطًا متأثرًا، وفُتحت حالة لكل خط دون أن يطلبها أحد.`,
    status: { ...LIVE, text: "العطل قائم · دقيقتان" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: "—", sub: `${LINES} حالة فُتحت · الإبلاغ يبدأ الآن` },
      { label: "ساعة منذ الانقطاع", value: "0:02", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "قدّرها فريق الألياف" },
    ],
    customers: {
      noura: { sub: "فُتحت حالة لخطها 9:02", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة 30 يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "اجتماع 10:00 بعد ساعة", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  3: {
    eyebrow: "المرحلة 3 من 7 · الإبلاغ",
    headline: `في 5 دقائق عرف ${N(INCIDENT.notified)} خطًا السبب وموعد العودة.`,
    status: { ...LIVE, text: "العطل قائم · 5 دقائق" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: N(INCIDENT.notified), sub: `في 5 دقائق · ${N(INCIDENT.unreached)} يصلهم عند العودة` },
      { label: "ساعة منذ الانقطاع", value: "0:05", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "التحديث القادم 11:00 ص" },
    ],
    customers: {
      noura: { sub: "وصلها الإبلاغ 9:05", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة 30 يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "وصلها الإبلاغ · اجتماع 10:00", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  4: {
    eyebrow: "المرحلة 4 من 7 · التحديث الدوري",
    headline: `انقطع الكيبل. ${LINES} خطًا عرفت السبب وموعد العودة قبل أن تتصل.`,
    status: { ...LIVE, text: "العطل قائم · ساعتان و5 دقائق" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: N(INCIDENT.notified), sub: `في 5 دقائق · ${N(INCIDENT.unreached)} يصلهم عند العودة` },
      { label: "ساعة منذ الانقطاع", value: "2:05", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "التحديث القادم 12:00 م" },
    ],
    customers: {
      noura: { sub: "وصلها الإبلاغ 9:05", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة 30 يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "اجتماع 10:00 فاتها", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  5: {
    eyebrow: "المرحلة 5 من 7 · عودة الخدمة",
    headline: "لُحم الكيبل وعادت الأبراج الثلاثة. العدّاد توقف عند 4 ساعات.",
    status: DONE,
    kpis: [
      { label: "خطًا عادت إليه الخدمة", value: LINES, sub: "الأبراج الثلاثة تعمل", tone: "success" },
      { label: "وصلهم الإبلاغ", value: LINES, sub: `بلغ الـ${N(INCIDENT.unreached)} فور العودة` },
      { label: "ساعات لم تُحتسب", value: N(INCIDENT.durationHours), sub: "من 9:00 ص إلى 1:00 م" },
      { label: "عادت الخدمة", value: "1:00", sub: "ضمن الموعد المتوقع" },
    ],
    customers: {
      noura: { sub: "وصلها إشعار العودة 1:00", badge: "عادت الخدمة", tone: "success" },
      sultan: { sub: "وصله إشعار العودة 1:00", badge: "التمديد قيد الحساب", tone: "info" },
      reem: { sub: "وصلها إشعار العودة 1:00", badge: "شهادة قيد الإصدار", tone: "warning" },
    },
    qr: "app",
  },
  6: {
    eyebrow: "المرحلة 6 من 7 · أداء الحقوق",
    headline: `لم تُحتسب المدة على ${N(INCIDENT.postpaid)} خطًا مفوترًا، ومُدّدت ${N(INCIDENT.prepaid)} باقة.`,
    status: DONE,
    kpis: settledKpis({ label: "شهادة انقطاع", value: "—", sub: "تصدر خلال دقيقة" }),
    customers: settledCustomers({ sub: "وصلها إشعار العودة 1:00", badge: "شهادة قيد الإصدار", tone: "warning" }),
    qr: "app",
  },
  7: {
    eyebrow: "المرحلة 7 من 7 · الشهادات",
    headline: "عادت الخدمة. وصل كل خطّ حقُّه دون أن يطلبه.",
    status: DONE,
    kpis: settledKpis({ label: "شهادة انقطاع", value: N(INCIDENT.certificates), sub: "صدرت في دقيقتين من العودة" }),
    customers: settledCustomers({ sub: "أرسلتها لجهة عملها", badge: "شهادة موثّقة", tone: "warning" }),
    qr: "verify",
  },
}

/** "نورة · مفوتر 150" — the small tag after each customer's name. */
export const CUSTOMER_TAG: Record<(typeof CUSTOMERS)[number]["id"], string> = {
  noura: `مفوتر ${fmt(BILL.plan)}`,
  sultan: "مسبق الدفع",
  reem: "تعمل عن بُعد",
}
