import { Card } from "@/components/ui/card"
import { MapLegend } from "../map-legend"

/** Bottom bar of the live map: live clock, tower count and the legend. */
export function LiveLegend({ clock, restored }: { clock: string; restored: boolean }) {
  return (
    <Card className="flex-row flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-2.5 text-xs shadow-e3">
      <span className="flex items-center gap-1.5 font-semibold">
        <span aria-hidden className="size-2 rounded-full bg-primary" />
        مباشر · {clock}
      </span>
      <span className="text-muted-foreground">{restored ? "42 برجًا: 42 يعمل" : "42 برجًا: 39 يعمل، 3 متوقفة"}</span>
      <MapLegend
        className="gap-x-3"
        items={[
          restored ? { kind: "area-restored", label: "منطقة تأثرت" } : { kind: "area", label: "منطقة تأثر" },
          { kind: "maintenance", label: "صيانة مجدولة" },
          ...(restored ? [] : [{ kind: "tower-out" as const, label: "برج متوقف" }]),
          { kind: "tower-ok", label: "برج يعمل" },
          { kind: "fibre-ok", label: "ليف سليم" },
          ...(restored ? [] : [{ kind: "fibre-cut" as const, label: "ليف مقطوع" }]),
        ]}
      />
    </Card>
  )
}
