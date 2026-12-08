import { useState } from "react"
import { Link } from "react-router-dom"
import { Map as MapIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { IncidentMap, type MapLayers } from "@/components/map/IncidentMap"
import { MapLegend } from "../map-legend"
import { SectionCard } from "../section-card"

const TOGGLES: { key: keyof MapLayers; label: string }[] = [
  { key: "towers", label: "الأبراج" },
  { key: "area", label: "منطقة التأثر" },
  { key: "cable", label: "مسار الليف" },
]

/** «موقع العطل»: the incident map with layer checkboxes, live or restored. */
export function DetailMapCard({ restored }: { restored: boolean }) {
  const [layers, setLayers] = useState<MapLayers>({ towers: true, area: true, cable: true, maintenance: false })
  return (
    <SectionCard
      title="موقع العطل"
      description="طريق الملك عبدالعزيز، حي الياسمين · مسار الليف المغذّي لثلاثة أبراج"
      action={
        <Button asChild variant="outline" size="sm" className="rounded-lg">
          <Link to="/console/map">
            <MapIcon data-icon="inline-start" />
            افتح في الخريطة الحية
          </Link>
        </Button>
      }
      contentClassName="grid gap-3"
    >
      <IncidentMap view={restored ? "detail-restored" : "detail-live"} restored={restored} layers={layers} className="h-[410px] rounded-lg border" controls>
        <div className="absolute start-3 top-3 flex flex-wrap gap-2">
          {TOGGLES.map((t) => (
            <label
              key={t.key}
              className="flex h-8 cursor-pointer items-center gap-2 rounded-full border bg-card px-3 text-xs font-semibold shadow-e2"
            >
              <Checkbox
                checked={layers[t.key]}
                onCheckedChange={(v) => setLayers((l) => ({ ...l, [t.key]: v === true }))}
              />
              {t.label}
            </label>
          ))}
        </div>
      </IncidentMap>
      <MapLegend
        items={
          restored
            ? [
                { kind: "area-restored", label: "المنطقة التي تأثرت · عادت الخدمة" },
                { kind: "fibre-welded", label: "مسار الليف بعد اللحام" },
                { kind: "tower-ok", label: "برج يعمل" },
              ]
            : [
                { kind: "area", label: "منطقة التأثر · 3 أبراج" },
                { kind: "fibre-ok", label: "ليف سليم" },
                { kind: "fibre-cut", label: "ليف مقطوع" },
                { kind: "tower-ok", label: "برج يعمل" },
              ]
        }
      />
    </SectionCard>
  )
}
