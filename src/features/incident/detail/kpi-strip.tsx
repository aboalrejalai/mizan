import { Fragment } from "react"
import { BellRing, Clock, Gauge, Scale, Smartphone, type LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { fmt, INCIDENT } from "@/data/demo"
import { heroFacts, hoursWords, shortDuration } from "../data"

type Stat = { icon: LucideIcon; label: string; value: string; note: string }

/** The four numbers under the incident title, joined in one card. */
export function KpiStrip({ step }: { step: number }) {
  const f = heroFacts(step)
  const stats: Stat[] = [
    { icon: Smartphone, label: "الخطوط المتأثرة", value: fmt(INCIDENT.lines), note: `${fmt(INCIDENT.postpaid)} مفوتر · ${fmt(INCIDENT.prepaid)} مسبق الدفع` },
    f.restored
      ? { icon: Gauge, label: "مدة الانقطاع", value: hoursWords(INCIDENT.durationHours), note: `${INCIDENT.start} – ${INCIDENT.restoredAt}` }
      : { icon: Gauge, label: "مدة الانقطاع", value: shortDuration(f.elapsed), note: `منذ ${INCIDENT.start} · العدّاد يعمل` },
    {
      icon: BellRing,
      label: "وصلهم الإبلاغ",
      value: `${fmt(f.notified)} من ${fmt(INCIDENT.lines)}`,
      note: f.restored
        ? `${fmt(100)}% بعد رسالة العودة`
        : f.notified
          ? `${fmt(f.notifyPct)}% · ${fmt(INCIDENT.lines - f.notified)} خطوط عند العودة`
          : "يبدأ الإبلاغ خلال 5 دقائق",
    },
    f.settled
      ? { icon: Scale, label: "الحقوق والشهادات", value: `${fmt(INCIDENT.lines)} + ${fmt(f.certified ? INCIDENT.certificates : 0)}`, note: "أُدّيت تلقائيًا خلال دقيقتين" }
      : f.restored
        ? { icon: Scale, label: "الحقوق والشهادات", value: "جارٍ القيد", note: "تُؤدّى تلقائيًا خلال دقيقتين" }
        : { icon: Clock, label: "العودة المتوقعة", value: INCIDENT.eta, note: "التحديث القادم عند العودة" },
  ]
  return (
    <Card className="flex-row flex-wrap gap-0 rounded-xl p-0 shadow-e1 md:flex-nowrap">
      {stats.map((s, i) => (
        <Fragment key={s.label}>
          {i > 0 && <Separator orientation="vertical" className="hidden h-auto! md:block" />}
          <div className="grid min-w-[50%] flex-1 gap-1 p-5 md:min-w-0">
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <s.icon className="size-4" aria-hidden />
              {s.label}
            </span>
            <span className="text-2xl font-bold">{s.value}</span>
            <span className="text-xs text-muted-foreground">{s.note}</span>
          </div>
        </Fragment>
      ))}
    </Card>
  )
}
