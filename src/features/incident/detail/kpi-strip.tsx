import { Fragment } from "react"
import { BellRing, Clock, Gauge, Scale, Smartphone, type LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { fmt, INCIDENT } from "@/data/demo"
import { minutesText, useHero } from "../data"

type Stat = { icon: LucideIcon; label: string; value: string; note: string }

/** The four numbers under the incident title, joined in one card. */
export function KpiStrip() {
  const f = useHero()
  const stats: Stat[] = [
    { icon: Smartphone, label: "الخطوط المتأثرة", value: fmt(INCIDENT.lines), note: `${fmt(INCIDENT.postpaid)} مفوتر · ${fmt(INCIDENT.prepaid)} مسبق الدفع` },
    f.restored
      ? { icon: Gauge, label: "مدة الانقطاع", value: f.duration, note: `${f.start} – ${f.restoredAt}` }
      : f.started
        ? { icon: Gauge, label: "مدة الانقطاع", value: f.clock, note: `منذ ${f.start} · العدّاد يعمل` }
        : { icon: Gauge, label: "مدة الانقطاع", value: "—", note: "لا انقطاع بعد" },
    {
      icon: BellRing,
      label: "وصلهم الإبلاغ",
      value: `${fmt(f.notified)} من ${fmt(INCIDENT.lines)}`,
      note: f.restored
        ? `${fmt(100)}% بعد رسالة العودة`
        : f.notified
          ? `${fmt(f.notifyPct)}% · ${fmt(INCIDENT.lines - f.notified)} خطوط عند العودة`
          : "يبدأ الإبلاغ فور تحديد الخطوط",
    },
    f.settled
      ? { icon: Scale, label: "الحقوق والشهادات", value: `${fmt(INCIDENT.lines)} + ${fmt(f.certified ? INCIDENT.certificates : 0)}`, note: `أُدّيت تلقائيًا ${f.at(6)}، بعد ${minutesText(f.between(5, 6))} من العودة` }
      : f.restored
        ? { icon: Scale, label: "الحقوق والشهادات", value: "جارٍ القيد", note: `عادت الخدمة ${f.restoredAt} · تُؤدّى تلقائيًا` }
        : { icon: Clock, label: "العودة المتوقعة", value: f.eta, note: f.started ? `التحديث القادم ${f.nextUpdate}` : "تُقدَّر عند الرصد" },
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
