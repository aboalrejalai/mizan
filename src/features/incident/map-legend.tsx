import { cn } from "@/lib/utils"

/* Legend swatches that match the map's own drawing (area, towers, fibre). */

export type LegendKey = "area" | "area-restored" | "maintenance" | "tower-out" | "tower-ok" | "fibre-ok" | "fibre-cut" | "fibre-welded"

function Swatch({ kind }: { kind: LegendKey }) {
  switch (kind) {
    case "area":
      return <span className="size-3 rounded-[3px] border-[1.5px] border-destructive bg-destructive/15" />
    case "area-restored":
      return <span className="size-3 rounded-[3px] border-[1.5px] border-dashed border-primary bg-primary/10" />
    case "maintenance":
      return <span className="size-3 rounded-[3px] border-[1.5px] border-dashed border-warning bg-warning/15" />
    case "tower-out":
      return <span className="size-2.5 rounded-full border-2 border-destructive bg-card" />
    case "tower-ok":
      return <span className="size-2.5 rounded-full border-2 border-primary bg-card" />
    case "fibre-ok":
    case "fibre-welded":
      return <span className="h-[3px] w-4 rounded-full bg-info" />
    case "fibre-cut":
      return <span className="h-[3px] w-4 bg-[repeating-linear-gradient(90deg,var(--destructive)_0_4px,transparent_4px_7px)]" />
  }
}

export function MapLegend({ items, className }: { items: { kind: LegendKey; label: string }[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground", className)}>
      {items.map((i) => (
        <li key={i.kind + i.label} className="flex items-center gap-1.5">
          <span aria-hidden className="flex w-4 justify-center">
            <Swatch kind={i.kind} />
          </span>
          {i.label}
        </li>
      ))}
    </ul>
  )
}
