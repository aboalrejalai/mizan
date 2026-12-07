import { BarChart3, Cable, CircleDot, MapPin, RadioTower, Smartphone, TriangleAlert, Wrench, type LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { fmt } from "@/data/demo"

export type LiveLayerKey = "towers" | "incidents" | "area" | "lines" | "cable" | "maintenance" | "complaints"
export type LiveLayers = Record<LiveLayerKey, boolean>

export const DEFAULT_LIVE_LAYERS: LiveLayers = {
  towers: true,
  incidents: true,
  area: true,
  lines: true,
  cable: true,
  maintenance: true,
  complaints: false,
}

type Row = { key: LiveLayerKey; icon: LucideIcon; tone: string; label: string; count: number | null; disabled?: boolean }

/** «الطبقات»: region picker and one switch per map layer. */
export function LayersPanel({ layers, onChange, restored }: { layers: LiveLayers; onChange: (l: LiveLayers) => void; restored: boolean }) {
  const rows: Row[] = [
    { key: "towers", icon: RadioTower, tone: "text-primary", label: "الأبراج", count: 42 },
    { key: "incidents", icon: TriangleAlert, tone: "text-destructive", label: "الأعطال النشطة", count: restored ? 0 : 1 },
    { key: "area", icon: CircleDot, tone: "text-destructive", label: "منطقة التأثر", count: 1 },
    { key: "lines", icon: Smartphone, tone: "text-destructive", label: "الخطوط المتأثرة", count: 45 },
    { key: "cable", icon: Cable, tone: "text-info", label: "مسارات الألياف", count: 1 },
    { key: "maintenance", icon: Wrench, tone: "text-warning", label: "الصيانة المجدولة", count: 1 },
    { key: "complaints", icon: BarChart3, tone: "text-muted-foreground", label: "كثافة الشكاوى", count: null, disabled: true },
  ]
  const available = rows.filter((r) => !r.disabled)
  const shown = available.filter((r) => layers[r.key]).length
  return (
    <Card className="w-72 gap-3 rounded-xl p-4 shadow-e4">
      <Select dir="rtl" defaultValue="north">
        <SelectTrigger className="h-10! w-full rounded-lg" aria-label="المنطقة">
          <MapPin className="text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="north">الرياض · القطاع الشمالي</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex items-baseline justify-between">
        <h2 className="font-bold">الطبقات</h2>
        <span className="text-xs text-muted-foreground">
          {fmt(shown)} من {fmt(available.length)} ظاهرة
        </span>
      </div>
      <ul className="grid gap-1">
        {rows.map((r) => (
          <li key={r.key}>
            <label className={cn("flex h-9 items-center gap-2.5 rounded-lg px-1", r.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-muted/60")}>
              <r.icon className={cn("size-4 shrink-0", r.tone)} aria-hidden />
              <span className="flex-1 text-sm font-medium">{r.label}</span>
              <span className="w-6 text-center text-xs text-muted-foreground tabular-nums">{r.count === null ? "—" : fmt(r.count)}</span>
              <Switch
                checked={layers[r.key]}
                disabled={r.disabled}
                aria-label={r.label}
                onCheckedChange={(v) => onChange({ ...layers, [r.key]: v })}
              />
            </label>
          </li>
        ))}
      </ul>
    </Card>
  )
}
