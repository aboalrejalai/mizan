import { INCIDENT, fmt } from "@/data/demo"
import { minutesText, type Hero } from "@/features/incident/data"
import { ETA_FROM_MIN, ETA_TO_MIN, hm, hmBare } from "@/live/time"
import type { PersonaKind } from "@/live/model"
import type { Tone } from "./theme"

/**
 * What the stage says at each story step (0–7), on the real clock of the demo: the outage starts when the
 * presenter reaches step 1, and every time, duration and credit below is the real one (or a projection
 * before it happens). Steps 4 and 7 follow the approved boards (design/Stage.dc.html, design/StageDone.dc.html);
 * before the cut nothing is red, 1–2 the area turns red, 3 notifications counted, 4 update, 5 restored,
 * 6 rights settled, 7 certificates.
 */

/** Short stepper labels (steps 1–7); each step shows the real time it was reached. */
export const STEPPER = [
  { id: 1, label: "الرصد" },
  { id: 2, label: "المتأثرون" },
  { id: 3, label: "الإبلاغ" },
  { id: 4, label: "التحديث" },
  { id: 5, label: "عودة الخدمة" },
  { id: 6, label: "الحقوق" },
  { id: 7, label: "الشهادات" },
] as const

export type Kpi = { label: string; value: string; sub: string; tone?: "danger" | "success" }
export type CustomerState = { sub: string; badge: string; tone: Tone }
export type StatusPill = { text: string; tone: Tone }

export type StageContent = {
  eyebrow: string
  headline: string
  status: StatusPill
  kpis: [Kpi, Kpi, Kpi, Kpi]
  /** What each kind of customer got at this step (the three demo customers and every joined phone). */
  customers: Record<PersonaKind, CustomerState>
  /** QR copy: join through the outage, «your certificate is on your phone» at the end. */
  qr: "join" | "certs"
}

/** The tag after a customer's name, per kind. */
export const KIND_TAG: Record<PersonaKind, string> = {
  postpaid: "مفوتر",
  prepaid: "مسبق الدفع",
  remote: "يعمل عن بُعد",
}

const N = (n: number) => fmt(n)
const LINES = N(INCIDENT.lines)
const SPLIT = `${N(INCIDENT.postpaid)} مفوترًا و${N(INCIDENT.prepaid)} مسبق الدفع`

/** «في 3 دقائق» / «في أقل من دقيقة» */
const within = (m: number | null) => `في ${minutesText(m, "دقائق")}`

/** Where the real restore time sits against the announced window. */
function vsEta(h: Hero) {
  const back = h.ms(5)
  if (back === null) return "ضمن الموعد المتوقع"
  if (back < h.startMs + ETA_FROM_MIN * 60_000) return `قبل الموعد المتوقع ${h.eta}`
  if (back <= h.startMs + ETA_TO_MIN * 60_000) return "ضمن الموعد المتوقع"
  return `بعد الموعد المتوقع ${h.eta}`
}

export function stageContent(step: number, h: Hero): StageContent {
  const live = (): StatusPill => ({ text: h.mins < 1 ? `العطل قائم · بدأ ${h.start}` : `العطل قائم · ${h.duration}`, tone: "danger" })
  const done: StatusPill = { text: `عادت الخدمة · دام العطل ${h.duration}`, tone: "success" }
  const elapsed: Kpi = { label: "منذ الانقطاع", value: h.clock, sub: `بدأ ${h.start} · العدّاد متوقف عن كل الخطوط` }
  const notifyIn = within(h.between(1, 3))
  const etaRange = `\u2066${hmBare(h.startMs + ETA_FROM_MIN * 60_000)}–${hmBare(h.startMs + ETA_TO_MIN * 60_000)}\u2069`
  const notified: Kpi = { label: "وصلهم الإبلاغ", value: N(INCIDENT.notified), sub: `${notifyIn} · ${N(INCIDENT.unreached)} يصلهم عند العودة` }
  const outage: Kpi = { label: "مدة لم تُحتسب", value: h.clock, sub: `${h.duration} · من ${h.start} إلى ${h.restoredAt}` }
  const lineMinutes: Kpi = {
    label: "دقيقة خطّ أُعيدت",
    value: N(INCIDENT.lines * h.mins),
    sub: `${N(INCIDENT.postpaid * h.mins)} للمفوتر و${N(INCIDENT.prepaid * h.mins)} تمديدًا للمسبق`,
    tone: "success",
  }
  const settledFirst: Kpi = { label: "خطًا أُبلغ وسُوّي", value: LINES, sub: "لا شكوى ولا اتصال", tone: "success" }
  const settled = (remote: CustomerState): StageContent["customers"] => ({
    postpaid: { sub: `سطر في فاتورة ${h.month.split(" ")[0]}`, badge: `خصم ${fmt(h.credit, 2)} ر.س`, tone: "success" },
    prepaid: { sub: "مُدّدت صلاحية الباقة تلقائيًا", badge: `+${h.duration} صلاحية`, tone: "info" },
    remote,
  })

  switch (step) {
    case 0:
      return {
        eyebrow: `قبل العطل · ${hm(h.now)}`,
        headline: "الشبكة تعمل كالمعتاد. ميزان يراقب الأبراج قبل أن يشعر بها أحد.",
        status: { text: "الشبكة تعمل", tone: "success" },
        kpis: [
          { label: "خطًا متأثرًا", value: "—", sub: "الأبراج الثلاثة تعمل" },
          { label: "وصلهم الإبلاغ", value: "—", sub: "لا شيء يستدعي الإبلاغ" },
          { label: "منذ الانقطاع", value: "—", sub: "لا انقطاع" },
          { label: "العودة المتوقعة", value: "—", sub: "الخدمة قائمة" },
        ],
        customers: {
          postpaid: { sub: "الخدمة تعمل", badge: "طبيعي", tone: "neutral" },
          prepaid: { sub: "باقة 30 يومًا", badge: "طبيعي", tone: "neutral" },
          remote: { sub: "اجتماع عن بُعد بعد قليل", badge: "طبيعي", tone: "neutral" },
        },
        qr: "join",
      }
    case 1:
      return {
        eyebrow: `المرحلة 1 من 7 · رصد العطل · ${h.at(1)}`,
        headline: "توقفت ثلاثة أبراج. ميزان رصد العطل قبل أن يتصل أحد.",
        status: live(),
        kpis: [
          { label: "برجًا متوقفًا", value: N(INCIDENT.towers.length), sub: `رصدها نظام المراقبة ${h.start}`, tone: "danger" },
          { label: "وصلهم الإبلاغ", value: "—", sub: "يبدأ بعد تحديد الخطوط" },
          { label: "منذ الانقطاع", value: h.clock, sub: `بدأ العطل ${h.start}` },
          { label: "العودة المتوقعة", value: "—", sub: "قيد التقدير" },
        ],
        customers: {
          postpaid: { sub: `انقطعت الخدمة ${h.start}`, badge: "متأثر", tone: "danger" },
          prepaid: { sub: `انقطعت الخدمة ${h.start}`, badge: "متأثر", tone: "danger" },
          remote: { sub: "الاجتماع عن بُعد بعد قليل", badge: "متأثر", tone: "danger" },
        },
        qr: "join",
      }
    case 2:
      return {
        eyebrow: `المرحلة 2 من 7 · تحديد الخطوط · ${h.at(2)}`,
        headline: `${LINES} خطًا متأثرًا، وفُتحت حالة لكل خط دون أن يطلبها أحد.`,
        status: live(),
        kpis: [
          { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
          { label: "وصلهم الإبلاغ", value: "—", sub: `${LINES} حالة فُتحت · الإبلاغ يبدأ الآن` },
          elapsed,
          { label: "العودة المتوقعة", value: etaRange, sub: "قدّرها فريق الألياف" },
        ],
        customers: {
          postpaid: { sub: `فُتحت حالة للخط ${h.at(2)}`, badge: "لا تُحتسب الآن", tone: "success" },
          prepaid: { sub: "باقة 30 يومًا", badge: "الصلاحية مجمّدة", tone: "info" },
          remote: { sub: "الاجتماع عن بُعد تأثر", badge: "شهادة عند العودة", tone: "warning" },
        },
        qr: "join",
      }
    case 3:
    case 4: {
      const update = step === 4
      return {
        eyebrow: update ? `المرحلة 4 من 7 · التحديث الدوري · ${h.at(4)}` : `المرحلة 3 من 7 · الإبلاغ · ${h.at(3)}`,
        headline: update
          ? `انقطع الكيبل. ${LINES} خطًا عرفت السبب وموعد العودة قبل أن تتصل.`
          : `${notifyIn} عرف ${N(INCIDENT.notified)} خطًا السبب وموعد العودة.`,
        status: live(),
        kpis: [
          { label: "خطًا متأثرًا", value: LINES, sub: SPLIT, tone: "danger" },
          notified,
          elapsed,
          { label: "العودة المتوقعة", value: etaRange, sub: `التحديث القادم ${h.nextUpdate}` },
        ],
        customers: {
          postpaid: { sub: `وصل الإبلاغ ${h.at(3)}`, badge: "لا تُحتسب الآن", tone: "success" },
          prepaid: { sub: update ? `وصل التحديث ${h.at(4)}` : `وصل الإبلاغ ${h.at(3)}`, badge: "الصلاحية مجمّدة", tone: "info" },
          remote: { sub: update ? "فاته الاجتماع عن بُعد" : `وصل الإبلاغ ${h.at(3)}`, badge: "شهادة عند العودة", tone: "warning" },
        },
        qr: "join",
      }
    }
    case 5:
      return {
        eyebrow: `المرحلة 5 من 7 · عودة الخدمة · ${h.restoredAt}`,
        headline: `لُحم الكيبل وعادت الأبراج الثلاثة. العدّاد توقف عند ${h.duration}.`,
        status: done,
        kpis: [
          { label: "خطًا عادت إليه الخدمة", value: LINES, sub: "الأبراج الثلاثة تعمل", tone: "success" },
          { label: "وصلهم الإبلاغ", value: LINES, sub: `بلغ الـ${N(INCIDENT.unreached)} فور العودة` },
          outage,
          { label: "عادت الخدمة", value: hmBare(h.ms(5) ?? h.now), sub: vsEta(h) },
        ],
        customers: {
          postpaid: { sub: `وصل إشعار العودة ${h.restoredAt}`, badge: "عادت الخدمة", tone: "success" },
          prepaid: { sub: `وصل إشعار العودة ${h.restoredAt}`, badge: "التمديد قيد الحساب", tone: "info" },
          remote: { sub: `وصل إشعار العودة ${h.restoredAt}`, badge: "شهادة قيد الإصدار", tone: "warning" },
        },
        qr: "join",
      }
    case 6:
      return {
        eyebrow: `المرحلة 6 من 7 · أداء الحقوق · ${h.at(6)}`,
        headline: `لم تُحتسب المدة على ${N(INCIDENT.postpaid)} خطًا مفوترًا، ومُدّدت ${N(INCIDENT.prepaid)} باقة.`,
        status: done,
        kpis: [settledFirst, outage, lineMinutes, { label: "شهادة انقطاع", value: "—", sub: "تصدر خلال دقيقة" }],
        customers: settled({ sub: `وصل إشعار العودة ${h.restoredAt}`, badge: "شهادة قيد الإصدار", tone: "warning" }),
        qr: "join",
      }
    default:
      return {
        eyebrow: `المرحلة 7 من 7 · الشهادات · ${h.at(7)}`,
        headline: "عادت الخدمة. وصل كل خطّ حقُّه دون أن يطلبه.",
        status: done,
        kpis: [
          settledFirst,
          outage,
          lineMinutes,
          { label: "شهادة انقطاع", value: N(INCIDENT.certificates), sub: `صدرت ${h.at(7)} · ${within(h.between(5, 7)).replace(/^في /, "بعد ")} من العودة` },
        ],
        customers: settled({ sub: "جاهزة لجهة العمل", badge: "شهادة موثّقة", tone: "warning" }),
        qr: "certs",
      }
  }
}
