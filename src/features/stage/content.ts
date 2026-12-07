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
  { id: 1, label: "الرصد", time: "٩:٠٠ ص" },
  { id: 2, label: "المتأثرون", time: "٩:٠٢ ص" },
  { id: 3, label: "الإبلاغ", time: "٩:٠٥ ص" },
  { id: 4, label: "التحديث", time: "١١:٠٠ ص" },
  { id: 5, label: "عودة الخدمة", time: "١:٠٠ م" },
  { id: 6, label: "الحقوق", time: "١:٠١ م" },
  { id: 7, label: "الشهادات", time: "١:٠٢ م" },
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
const ETA = "١٢:٠٠–١:٠٠"
const LIVE: StatusPill = { text: "العطل قائم", tone: "danger" }
const DONE: StatusPill = { text: `عادت الخدمة · دام العطل ${N(INCIDENT.durationHours)} ساعات`, tone: "success" }

const settledKpis = (certs: Kpi): StageContent["kpis"] => [
  { label: "خطًا أُبلغ وسُوّي", value: LINES, sub: "لا شكوى ولا اتصال", tone: "success" },
  { label: "ساعات لم تُحتسب", value: N(INCIDENT.durationHours), sub: "من ٩:٠٠ ص إلى ١:٠٠ م" },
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
  sultan: { sub: "تنتهي الباقة ٢٢ ديسمبر ٦:٣٠ م", badge: `+${N(INCIDENT.durationHours)} ساعات صلاحية`, tone: "info" },
  reem,
})

export const STAGE: Record<number, StageContent> = {
  0: {
    eyebrow: "قبل العطل · ٨:٥٥ ص",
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
      sultan: { sub: "باقة ٣٠ يومًا", badge: "طبيعي", tone: "neutral" },
      reem: { sub: "اجتماع عن بُعد ١٠:٠٠", badge: "طبيعي", tone: "neutral" },
    },
    qr: "app",
  },
  1: {
    eyebrow: "المرحلة ١ من ٧ · رصد العطل",
    headline: "توقفت ثلاثة أبراج. ميزان رصد العطل قبل أن يتصل أحد.",
    status: { ...LIVE, text: "العطل قائم · بدأ الآن" },
    kpis: [
      { label: "برجًا متوقفًا", value: N(INCIDENT.towers.length), sub: "رصدها نظام المراقبة ٩:٠٠ ص", tone: "danger" },
      { label: "وصلهم الإبلاغ", value: "—", sub: "يبدأ بعد تحديد الخطوط" },
      { label: "ساعة منذ الانقطاع", value: "—", sub: "بدأ العطل ٩:٠٠ ص" },
      { label: "العودة المتوقعة", value: "—", sub: "قيد التقدير" },
    ],
    customers: {
      noura: { sub: "انقطعت الخدمة ٩:٠٠", badge: "متأثرة", tone: "danger" },
      sultan: { sub: "انقطعت الخدمة ٩:٠٠", badge: "متأثر", tone: "danger" },
      reem: { sub: "اجتماع ١٠:٠٠ بعد ساعة", badge: "متأثرة", tone: "danger" },
    },
    qr: "app",
  },
  2: {
    eyebrow: "المرحلة ٢ من ٧ · تحديد الخطوط",
    headline: `${LINES} خطًا متأثرًا، وفُتحت حالة لكل خط دون أن يطلبها أحد.`,
    status: { ...LIVE, text: "العطل قائم · دقيقتان" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: "—", sub: `${LINES} حالة فُتحت · الإبلاغ يبدأ الآن` },
      { label: "ساعة منذ الانقطاع", value: "٠:٠٢", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "قدّرها فريق الألياف" },
    ],
    customers: {
      noura: { sub: "فُتحت حالة لخطها ٩:٠٢", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة ٣٠ يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "اجتماع ١٠:٠٠ بعد ساعة", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  3: {
    eyebrow: "المرحلة ٣ من ٧ · الإبلاغ",
    headline: `في ٥ دقائق عرف ${N(INCIDENT.notified)} خطًا السبب وموعد العودة.`,
    status: { ...LIVE, text: "العطل قائم · ٥ دقائق" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: N(INCIDENT.notified), sub: `في ٥ دقائق · ${N(INCIDENT.unreached)} يصلهم عند العودة` },
      { label: "ساعة منذ الانقطاع", value: "٠:٠٥", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "التحديث القادم ١١:٠٠ ص" },
    ],
    customers: {
      noura: { sub: "وصلها الإبلاغ ٩:٠٥", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة ٣٠ يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "وصلها الإبلاغ · اجتماع ١٠:٠٠", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  4: {
    eyebrow: "المرحلة ٤ من ٧ · التحديث الدوري",
    headline: `انقطع الكيبل. ${LINES} خطًا عرفت السبب وموعد العودة قبل أن تتصل.`,
    status: { ...LIVE, text: "العطل قائم · ساعتان و٥ دقائق" },
    kpis: [
      { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
      { label: "وصلهم الإبلاغ", value: N(INCIDENT.notified), sub: `في ٥ دقائق · ${N(INCIDENT.unreached)} يصلهم عند العودة` },
      { label: "ساعة منذ الانقطاع", value: "٢:٠٥", sub: "العدّاد متوقف عن كل الخطوط" },
      { label: "العودة المتوقعة", value: ETA, sub: "التحديث القادم ١٢:٠٠ م" },
    ],
    customers: {
      noura: { sub: "وصلها الإبلاغ ٩:٠٥", badge: "لا تُحتسب الآن", tone: "success" },
      sultan: { sub: "باقة ٣٠ يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
      reem: { sub: "اجتماع ١٠:٠٠ فاتها", badge: "شهادة عند العودة", tone: "warning" },
    },
    qr: "app",
  },
  5: {
    eyebrow: "المرحلة ٥ من ٧ · عودة الخدمة",
    headline: "لُحم الكيبل وعادت الأبراج الثلاثة. العدّاد توقف عند ٤ ساعات.",
    status: DONE,
    kpis: [
      { label: "خطًا عادت إليه الخدمة", value: LINES, sub: "الأبراج الثلاثة تعمل", tone: "success" },
      { label: "وصلهم الإبلاغ", value: LINES, sub: `بلغ الـ${N(INCIDENT.unreached)} فور العودة` },
      { label: "ساعات لم تُحتسب", value: N(INCIDENT.durationHours), sub: "من ٩:٠٠ ص إلى ١:٠٠ م" },
      { label: "عادت الخدمة", value: "١:٠٠", sub: "ضمن الموعد المتوقع" },
    ],
    customers: {
      noura: { sub: "وصلها إشعار العودة ١:٠٠", badge: "عادت الخدمة", tone: "success" },
      sultan: { sub: "وصله إشعار العودة ١:٠٠", badge: "التمديد قيد الحساب", tone: "info" },
      reem: { sub: "وصلها إشعار العودة ١:٠٠", badge: "شهادة قيد الإصدار", tone: "warning" },
    },
    qr: "app",
  },
  6: {
    eyebrow: "المرحلة ٦ من ٧ · أداء الحقوق",
    headline: `لم تُحتسب المدة على ${N(INCIDENT.postpaid)} خطًا مفوترًا، ومُدّدت ${N(INCIDENT.prepaid)} باقة.`,
    status: DONE,
    kpis: settledKpis({ label: "شهادة انقطاع", value: "—", sub: "تصدر خلال دقيقة" }),
    customers: settledCustomers({ sub: "وصلها إشعار العودة ١:٠٠", badge: "شهادة قيد الإصدار", tone: "warning" }),
    qr: "app",
  },
  7: {
    eyebrow: "المرحلة ٧ من ٧ · الشهادات",
    headline: "عادت الخدمة. وصل كل خطّ حقُّه دون أن يطلبه.",
    status: DONE,
    kpis: settledKpis({ label: "شهادة انقطاع", value: N(INCIDENT.certificates), sub: "صدرت في دقيقتين من العودة" }),
    customers: settledCustomers({ sub: "أرسلتها لجهة عملها", badge: "شهادة موثّقة", tone: "warning" }),
    qr: "verify",
  },
}

/** "نورة · مفوتر ١٥٠" — the small tag after each customer's name. */
export const CUSTOMER_TAG: Record<(typeof CUSTOMERS)[number]["id"], string> = {
  noura: `مفوتر ${fmt(BILL.plan)}`,
  sultan: "مسبق الدفع",
  reem: "تعمل عن بُعد",
}
