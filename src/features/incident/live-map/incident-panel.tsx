import { Link } from "react-router-dom"
import { ChevronLeft, CircleCheck, RadioTower, Send, Smartphone, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { fmt, INCIDENT } from "@/data/demo"
import { useHero } from "../data"
import { Pill, SeverityBadge } from "../status"

const TOWERS = [
  { code: "RUH-YSM-014", where: "غرب طريق الملك عبدالعزيز", lines: 17 },
  { code: "RUH-YSM-017", where: "شارع الفجر", lines: 16 },
  { code: "RUH-YSM-021", where: "جنوب الحي", lines: 12 },
]

/** The selected-incident panel on the live map (board: aside «العطل المحدد»). */
export function IncidentPanel({ onClose }: { onClose: () => void }) {
  const f = useHero()
  const stats = [
    { value: fmt(INCIDENT.lines), label: f.restored ? "خطًا عادت" : "خطًا متأثرًا" },
    { value: f.short, label: f.restored ? "مدة الانقطاع" : "منذ الرصد" },
    { value: `${fmt(f.notifyPct)}%`, label: "وصلهم الإبلاغ" },
  ]
  const facts = [
    { k: "السبب", v: "قطع كيبل · مقاول حفر" },
    { k: "بدأ", v: f.started ? `اليوم ${f.start}` : "—" },
    f.restored ? { k: "عادت الخدمة", v: f.restoredAt } : { k: "العودة المتوقعة", v: f.eta },
    { k: "الفريق الميداني", v: f.restored ? `لُحم الكيبل ${f.restoredAt}` : f.step >= 3 ? "في الموقع ويلحم الكيبل" : "في الطريق إلى الموقع" },
    { k: f.restored ? "الحقوق" : "التحديث القادم", v: f.restored ? (f.settled ? `أُدّيت تلقائيًا ${f.at(6)}` : "تُؤدّى خلال دقيقتين") : f.started ? f.nextUpdate : "—" },
  ]
  return (
    <Card role="complementary" aria-label="العطل المحدد" className="flex h-full w-80 flex-col gap-0 rounded-xl p-0 shadow-e4">
      <div className="flex items-start justify-between gap-2 p-4 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            {f.restored ? (
              <Pill tone="success" icon={<CircleCheck />}>عادت الخدمة</Pill>
            ) : (
              <Pill tone="warning" dot>قيد الإصلاح</Pill>
            )}
            <SeverityBadge level="high" />
          </div>
          <h2 className="mt-2 text-xl font-bold">{INCIDENT.title}</h2>
          <p className="text-sm text-muted-foreground">
            {INCIDENT.place} · <span dir="ltr">{INCIDENT.id}</span>
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="إغلاق اللوحة" onClick={onClose}>
          <X />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4">
        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border bg-muted/40 px-2.5 py-2">
              <p className="font-bold">{s.value}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
        <dl className="mt-4 grid gap-2 text-sm">
          {facts.map((x) => (
            <div key={x.k} className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{x.k}</dt>
              <dd className="text-end font-semibold">{x.v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 mb-1 text-sm font-bold">{f.restored ? "الأبراج التي عادت" : "الأبراج المتوقفة"}</h3>
        <ul>
          {TOWERS.map((t, i) => (
            <li key={t.code}>
              {i > 0 && <Separator />}
              <div className="flex items-center gap-3 py-3">
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    f.restored ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
                  )}
                >
                  <RadioTower className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p dir="ltr" className="text-end text-sm font-semibold">
                    {t.code}
                  </p>
                  <p className="text-xs text-muted-foreground">{t.where}</p>
                </div>
                <span className="text-sm font-bold">
                  {fmt(t.lines)} <span className="text-xs font-normal text-muted-foreground">خطًا</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-2 p-4">
        <Button asChild className="h-10 rounded-lg">
          <Link to={`/console/incidents/${INCIDENT.id}`}>
            تفاصيل العطل
            <ChevronLeft data-icon="inline-end" />
          </Link>
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="h-10 rounded-lg"
            disabled={f.restored}
            onClick={() => toast.success("أُرسل التحديث إلى 37 خطًا عبر التطبيق والبريد")}
          >
            <Send data-icon="inline-start" />
            أرسل تحديثًا
          </Button>
          <Button asChild variant="outline" className="h-10 rounded-lg">
            <Link to="/console/lines">
              <Smartphone data-icon="inline-start" />
              الخطوط
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  )
}
