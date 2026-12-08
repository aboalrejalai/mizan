import { Link } from "react-router-dom"
import { CircleCheck, Scale, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { fmt, INCIDENT } from "@/data/demo"
import { minutesCount, useHero } from "../data"
import { SectionCard } from "../section-card"
import { Pill } from "../status"

const STRIPES = "bg-[repeating-linear-gradient(135deg,var(--primary)_0_5px,var(--color-chart-4)_5px_10px)]"

/**
 * «الميزان»: line-minutes cut off vs line-minutes kept for customers, on the real clock. While live, every
 * minute is held (prepaid validity frozen, postpaid credit recorded on return); once restored, both sides match.
 */
export function BalanceCard() {
  const f = useHero()
  const total = INCIDENT.lines * f.mins
  const prepaid = INCIDENT.prepaid * f.mins
  const postpaid = INCIDENT.postpaid * f.mins
  const hours = minutesCount

  const cut = {
    label: f.restored ? "ما انقطع عن العملاء" : "ما انقطع حتى الآن",
    value: hours(total),
    note: f.restored ? `${fmt(INCIDENT.lines)} خطًا × ${f.duration}` : `${fmt(INCIDENT.lines)} خطًا × ${f.short} حتى الآن`,
  }
  const kept = f.restored
    ? [
        { swatch: "bg-primary", share: postpaid, strong: hours(postpaid), rest: `لم تُحتسب · ${fmt(INCIDENT.postpaid)} خطًا مفوترًا` },
        { swatch: "bg-chart-2", share: prepaid, strong: hours(prepaid), rest: `تمديد صلاحية · ${fmt(INCIDENT.prepaid)} باقة مسبقة الدفع` },
      ]
    : [
        { swatch: "bg-info", share: prepaid, strong: hours(prepaid), rest: `مجمّدة الآن · ${fmt(INCIDENT.prepaid)} باقة مسبقة الدفع` },
        { swatch: STRIPES, share: postpaid, strong: hours(postpaid), rest: `تُقيَّد عند العودة · ${fmt(INCIDENT.postpaid)} خطًا مفوترًا` },
      ]

  return (
    <SectionCard
      title="الميزان"
      description="دقائق الانقطاع مقابل ما أُعيد للعملاء، بوحدة «دقيقة خط»"
      icon={Scale}
      action={
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/console/rules">
            <SlidersHorizontal data-icon="inline-start" />
            القاعدة المطبّقة
          </Link>
        </Button>
      }
    >
      <div className="relative pt-6">
        {/* Beam with its two hangers and the pivot. */}
        <div aria-hidden className="absolute inset-x-[19%] top-0 h-6 rounded-t-sm border-x-2 border-t-2 border-foreground/60" />
        <span aria-hidden className="absolute inset-x-0 -top-[5px] mx-auto size-3 rounded-full border-2 border-foreground/60 bg-card" />
        <span aria-hidden className="absolute inset-x-0 top-1.5 mx-auto h-[4.25rem] w-0.5 bg-foreground/60" />

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_9.5rem_minmax(0,1fr)]">
          <div className="rounded-lg border border-t-[3px] border-t-foreground/60 bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">{cut.label}</p>
            <p className="mt-1 text-3xl font-bold">{cut.value}</p>
            <div aria-hidden className="mt-3 h-2.5 rounded-full bg-destructive" />
            <p className="mt-2 text-xs text-muted-foreground">{cut.note}</p>
          </div>

          <div className="flex flex-col items-center pt-12 text-center">
            <span aria-hidden className="h-5 w-6 bg-foreground/70 [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
            <Pill tone="success" icon={<CircleCheck />} className="mt-3">
              {f.restored ? "متوازن · الفرق صفر" : "متوازن لحظيًا"}
            </Pill>
            <p className="mt-2 text-xs text-muted-foreground">
              {f.restored ? "أُعيدت كل دقيقة انقطاع دون أن يطلبها أحد." : "كل دقيقة انقطاع تُحجز للعميل لحظة وقوعها."}
            </p>
          </div>

          <div className="rounded-lg border border-t-[3px] border-t-foreground/60 bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">{f.restored ? "ما أعاده ميزان" : "ما حُفظ للعملاء"}</p>
            <p className="mt-1 text-3xl font-bold">{cut.value}</p>
            <div aria-hidden className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted">
              {total > 0 && kept.map((k) => <span key={k.rest} className={cn("h-full", k.swatch)} style={{ width: `${(k.share / total) * 100}%` }} />)}
            </div>
            <ul className="mt-2 grid gap-1.5 text-xs text-muted-foreground">
              {kept.map((k) => (
                <li key={k.rest} className="flex items-start gap-1.5">
                  <span aria-hidden className={cn("mt-1 size-2 shrink-0 rounded-[2px]", k.swatch)} />
                  <span>
                    <b className="font-semibold text-foreground">{k.strong}</b> {k.rest}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
