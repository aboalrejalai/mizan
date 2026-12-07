import { Link } from "react-router-dom"
import { Map as MapIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IncidentMap } from "@/components/map/IncidentMap"
import { fmt, INCIDENT } from "@/data/demo"
import { useStory } from "@/story/story"
import { heroFacts, shortDuration } from "../data"
import { MapLegend } from "../map-legend"
import { SectionCard } from "../section-card"

/** «خريطة العطل» on the dashboard: compact map of the hero incident and three numbers. */
export function DashboardMapCard() {
  const { step } = useStory()
  const f = heroFacts(step)
  const stats = f.restored
    ? [
        { value: `${fmt(3)} أبراج`, label: "عادت للعمل" },
        { value: fmt(INCIDENT.lines), label: "خطًا أُعيدت خدمته" },
        { value: shortDuration(f.elapsed), label: "مدة الانقطاع" },
      ]
    : [
        { value: fmt(3), label: "أبراج متوقفة" },
        { value: fmt(INCIDENT.lines), label: "خطًا متأثرًا" },
        { value: shortDuration(f.elapsed), label: "منذ الرصد" },
      ]
  return (
    <SectionCard
      title="خريطة العطل"
      description="حي الياسمين، شمال الرياض"
      action={
        <Button asChild variant="outline" size="sm" className="rounded-lg">
          <Link to="/console/map">
            <MapIcon data-icon="inline-start" />
            الخريطة الحية
          </Link>
        </Button>
      }
      contentClassName="grid gap-4"
    >
      <Link to={`/console/incidents/${INCIDENT.id}`} aria-label="تفاصيل عطل حي الياسمين" className="block">
        <IncidentMap
          view="dash-light"
          restored={f.restored}
          pins="compact"
          interactive={false}
          className="h-[250px] rounded-lg border"
        />
      </Link>
      <MapLegend
        items={
          f.restored
            ? [
                { kind: "area-restored", label: "المنطقة التي تأثرت" },
                { kind: "tower-ok", label: "برج يعمل" },
                { kind: "fibre-welded", label: "ليف بعد اللحام" },
              ]
            : [
                { kind: "area", label: "منطقة التأثر" },
                { kind: "tower-out", label: "برج متوقف" },
                { kind: "tower-ok", label: "برج يعمل" },
                { kind: "fibre-ok", label: "ليف سليم" },
                { kind: "fibre-cut", label: "ليف مقطوع" },
              ]
        }
      />
      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border bg-muted/40 px-3 py-2.5">
            <p className="text-base font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
