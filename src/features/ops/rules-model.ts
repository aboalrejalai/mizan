import {
  CloudLightning,
  Cpu,
  HardHat,
  CalendarClock,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"
import { fmt } from "@/data/demo"

/**
 * Eligibility rule and a small what-if model (board Rules). The model is illustrative:
 * it interpolates the board's figures for the last 30 days so the draft column reacts to every control.
 */
export type Method = "minute" | "hour" | "day"
export type Billed = "exclude" | "credit"
export type Extension = "duration" | "day"
export type CauseId = "cable" | "weather" | "power" | "equipment" | "emergency" | "scheduled"

export type Rule = {
  min: number
  method: Method
  repeat: boolean
  causes: Record<CauseId, boolean>
  billed: Billed
  billLine: boolean
  prepaid: string
  extension: Extension
  certAuto: boolean
  certOnDemand: boolean
}

export const CAUSES: { id: CauseId; label: string; icon: LucideIcon; contract?: boolean; incidents: number; lines: number }[] = [
  { id: "cable", label: "قطع كيبل من طرف ثالث", icon: HardHat, contract: true, incidents: 14, lines: 2310 },
  { id: "weather", label: "الطقس والعواصف", icon: CloudLightning, contract: true, incidents: 3, lines: 430 },
  { id: "power", label: "انقطاع الكهرباء العامة", icon: Zap, incidents: 9, lines: 1240 },
  { id: "equipment", label: "عطل معدات أو برمجيات", icon: Cpu, incidents: 7, lines: 820 },
  { id: "emergency", label: "صيانة طارئة", icon: Wrench, incidents: 4, lines: 407 },
  { id: "scheduled", label: "صيانة مجدولة أُبلغ عنها قبل ٢٤ ساعة", icon: CalendarClock, incidents: 1, lines: 96 },
]

export const CURRENT: Rule = {
  min: 30,
  method: "minute",
  repeat: true,
  causes: { cable: true, weather: true, power: true, equipment: true, emergency: true, scheduled: false },
  billed: "exclude",
  billLine: true,
  prepaid: "freeze-extend",
  extension: "duration",
  certAuto: true,
  certOnDemand: false,
}

/** The board opens with a draft that lowers the minimum to 15 minutes. */
export const INITIAL_DRAFT: Rule = { ...CURRENT, min: 15 }

const AT = [0, 15, 30, 60, 90, 120]
const LINES = [5402, 5331, 5207, 4980, 4710, 4455]
const HOURS = [19921, 19908, 19870, 19700, 19480, 19210]
const INCIDENTS = [35, 35, 32, 29, 26, 24]
const REVENUE = [4151, 4148, 4140, 4095, 4030, 3960]
const BASE_LINES = 5207

function at(series: number[], min: number) {
  for (let i = 1; i < AT.length; i++) {
    if (min <= AT[i]) {
      const t = (min - AT[i - 1]) / (AT[i] - AT[i - 1])
      return series[i - 1] + (series[i] - series[i - 1]) * t
    }
  }
  return series[series.length - 1]
}

export type Outcome = { lines: number; hours: number; incidents: number; total: number; revenue: number }

export function outcome(r: Rule): Outcome {
  const scale = at(LINES, r.min) / BASE_LINES
  let lines = at(LINES, r.min)
  let hours = at(HOURS, r.min)
  let revenue = at(REVENUE, r.min)
  let incidents = at(INCIDENTS, r.min)
  let total = 35
  for (const c of CAUSES) {
    const share = c.lines / BASE_LINES
    if (c.id === "scheduled") {
      if (r.causes.scheduled) {
        lines += c.lines * scale
        hours += 190
        revenue += 40
        incidents += 1
        total += 1
      }
    } else if (!r.causes[c.id]) {
      lines -= c.lines * scale
      hours -= hours * share
      revenue -= revenue * share
      incidents -= c.incidents * (incidents / 37)
    }
  }
  if (!r.repeat) {
    lines *= 0.992
    hours *= 0.997
  }
  const methodFactor = r.method === "hour" ? 1.12 : r.method === "day" ? 4.6 : 1
  hours *= methodFactor
  revenue *= r.billed === "credit" ? methodFactor * 1.3 : methodFactor
  if (r.extension === "day") hours *= 1.9
  return {
    lines: Math.max(0, Math.round(lines)),
    hours: Math.max(0, Math.round(hours)),
    incidents: Math.max(0, Math.round(incidents)),
    total,
    revenue: Math.max(0, Math.round(revenue)),
  }
}

const METHOD_LABEL: Record<Method, string> = { minute: "بالدقيقة", hour: "بالساعة، تقريب للأعلى", day: "باليوم" }
const minLabel = (m: number) => (m === 0 ? "بلا حد" : `${fmt(m)} دقيقة`)

/** Human list of what the draft changes against the rule in force. */
export function diff(a: Rule, b: Rule): { label: string; change: string }[] {
  const out: { label: string; change: string }[] = []
  if (a.min !== b.min) out.push({ label: "الحد الأدنى", change: `${a.min === 0 ? "بلا حد" : fmt(a.min)} ← ${minLabel(b.min)}` })
  if (a.method !== b.method) out.push({ label: "طريقة الاحتساب", change: `${METHOD_LABEL[a.method]} ← ${METHOD_LABEL[b.method]}` })
  if (a.repeat !== b.repeat) out.push({ label: "عدّاد التكرار", change: b.repeat ? "تشغيل" : "إيقاف" })
  for (const c of CAUSES) {
    if (a.causes[c.id] !== b.causes[c.id]) out.push({ label: c.label, change: b.causes[c.id] ? "يُشمل" : "يُستثنى" })
  }
  if (a.billed !== b.billed) out.push({ label: "معالجة المفوتر", change: b.billed === "credit" ? "رصيد في الفاتورة" : "عدم الاحتساب" })
  if (a.billLine !== b.billLine) out.push({ label: "سطر في الفاتورة", change: b.billLine ? "تشغيل" : "إيقاف" })
  if (a.extension !== b.extension) out.push({ label: "مقدار التمديد", change: b.extension === "day" ? "لأقرب يوم كامل" : "بمدة الانقطاع" })
  if (a.certAuto !== b.certAuto) out.push({ label: "الشهادة التلقائية", change: b.certAuto ? "تشغيل" : "إيقاف" })
  if (a.certOnDemand !== b.certOnDemand) out.push({ label: "الشهادة عند الطلب", change: b.certOnDemand ? "تشغيل" : "إيقاف" })
  return out
}

export const signed = (n: number, unit = "") => (n === 0 ? "" : `${n > 0 ? "+" : "−"}${fmt(Math.abs(n))}${unit}`)
