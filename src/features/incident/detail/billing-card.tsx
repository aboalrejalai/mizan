import { Link } from "react-router-dom"
import { Check, ChevronLeft, Clock, ReceiptText, Repeat, Snowflake, Wallet, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BILL, fmt, INCIDENT } from "@/data/demo"
import { minutesCount, useHero } from "../data"
import { SectionCard } from "../section-card"
import { Pill, type Tone } from "../status"

type Kind = { icon: LucideIcon; title: string; count: number; desc: string; tag: { tone: Tone; icon: LucideIcon; label: string } }

/** «الخطوط حسب نوع الفوترة»: postpaid vs prepaid split, and how each is made whole. */
export function BillingCard() {
  const f = useHero()
  const postPct = Math.round((INCIDENT.postpaid / INCIDENT.lines) * 100)
  const kinds: Kind[] = [
    {
      icon: ReceiptText,
      title: "مفوتر",
      count: INCIDENT.postpaid,
      desc: f.settled
        ? `لم تُحتسب ${f.duration} لكل خط في فاتورة ${f.month}: خصم ${fmt(f.credit, 2)} ر.س على باقة ${fmt(BILL.plan)}.`
        : "لا تُحتسب مدة الانقطاع في الفاتورة.",
      tag: f.settled
        ? { tone: "success", icon: Check, label: `قُيّدت ${minutesCount(INCIDENT.postpaid * f.mins)} خط` }
        : { tone: "outline", icon: Clock, label: "يُقيَّد عند العودة" },
    },
    {
      icon: Wallet,
      title: "مسبق الدفع",
      count: INCIDENT.prepaid,
      desc: f.settled ? `مُدّدت صلاحية كل باقة ${f.duration}.` : "يتوقف عدّاد الصلاحية ثم تُمدَّد بمدة الانقطاع.",
      tag: f.settled
        ? { tone: "success", icon: Check, label: `مُدّدت ${minutesCount(INCIDENT.prepaid * f.mins)} خط` }
        : f.step >= 2
          ? { tone: "info", icon: Snowflake, label: `مجمّدة منذ ${f.at(2) || f.start}` }
          : { tone: "outline", icon: Clock, label: "تُجمَّد عند تحديد الخطوط" },
    },
  ]
  return (
    <SectionCard
      title="الخطوط حسب نوع الفوترة"
      description={`${fmt(INCIDENT.lines)} خطًا متأثرًا`}
      action={
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/console/lines">
            كل الخطوط
            <ChevronLeft data-icon="inline-end" />
          </Link>
        </Button>
      }
      contentClassName="grid gap-3"
    >
      <div>
        <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          <span className="h-full bg-primary" style={{ width: `${postPct}%` }} />
          <span className="h-full flex-1 bg-chart-2" />
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
          <span>مفوتر {fmt(postPct)}%</span>
          <span>مسبق الدفع {fmt(100 - postPct)}%</span>
        </div>
      </div>
      {kinds.map((k) => (
        <div key={k.title} className="flex items-start gap-3 rounded-lg border p-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <k.icon className="size-[18px]" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">{k.title}</span>
              <span className="text-lg font-bold">
                {fmt(k.count)} <span className="text-xs font-normal text-muted-foreground">خطًا</span>
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{k.desc}</p>
            <Pill tone={k.tag.tone} icon={<k.tag.icon />} className="mt-2">
              {k.tag.label}
            </Pill>
          </div>
        </div>
      ))}
      <Link to="/console/lines" className="flex items-center gap-2 rounded-lg px-1 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
        <Repeat className="size-4 text-destructive" aria-hidden />
        <span className="flex-1">3 خطوط منها سبق أن انقطعت خلال 30 يومًا</span>
        <ChevronLeft className="size-4" aria-hidden />
      </Link>
    </SectionCard>
  )
}
