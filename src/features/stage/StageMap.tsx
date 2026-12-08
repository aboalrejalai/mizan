import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Cable } from "lucide-react"
import { IncidentMap, type MapLayers } from "@/components/map/IncidentMap"
import geo from "@/data/geo.json"
import { cn } from "@/lib/utils"

const VIEW = geo.views["stage"]

/**
 * Pixel position of a point for the stage camera (fixed centre and zoom, no rotation), so the
 * "cable welded" pin can sit where the map draws the cut pin before restoration. Web Mercator,
 * 512px tiles, as MapLibre projects.
 */
function projectStage([lng, lat]: number[], w: number, h: number) {
  const world = 512 * 2 ** VIEW.zoom
  const x = (l: number) => ((l + 180) / 360) * world
  const y = (p: number) => ((180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (p * Math.PI) / 360))) / 360) * world
  return { left: x(lng) - x(VIEW.center[0]) + w / 2, top: y(lat) - y(VIEW.center[1]) + h / 2 }
}

/** Map state per step: before the cut nothing is red; 1–4 the outage; 5–7 restored. */
function mapFor(step: number) {
  const before = step === 0
  const restored = step >= 5
  return {
    view: restored ? ("stage-restored" as const) : ("stage" as const),
    restored: before || restored,
    pins: step <= 1 ? ("compact" as const) : ("full" as const),
    layers: { towers: true, area: !before, cable: true, maintenance: false } satisfies MapLayers,
  }
}

export function StageMap({ step, weldAt }: { step: number; weldAt: string }) {
  const m = mapFor(step)
  const layers = useMemo(() => m.layers, [m.layers.area]) // eslint-disable-line react-hooks/exhaustive-deps
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ w: el.offsetWidth, h: el.offsetHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const weld = size.w ? projectStage(geo.cut, size.w, size.h) : null

  return (
    <div ref={box} className="relative aspect-[800/640] w-full overflow-hidden rounded-2xl border bg-card [&_.maplibregl-ctrl-attrib]:hidden">
      <IncidentMap
        view={m.view}
        restored={m.restored}
        layers={layers}
        pins={m.pins}
        interactive={false}
        className="absolute inset-0 size-full bg-card"
        label="خريطة حي الياسمين في وضع العرض: مسار الليف، الأبراج الثلاثة ومنطقة التأثر"
      >
        <Legend step={step} />
        <span
          dir="ltr"
          className="pointer-events-none! absolute end-2 bottom-2 rounded-full bg-card/80 px-2 py-0.5 text-[10px] leading-4 text-muted-foreground"
        >
          © OpenStreetMap · OpenFreeMap
        </span>
        <AnimatePresence>
          {step >= 5 && weld ? (
            <motion.span
              key="weld"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
              className="pointer-events-none! absolute z-[3] flex -translate-x-1/2 -translate-y-full flex-col items-center"
              style={{ left: weld.left, top: weld.top }}
            >
              <span className="flex min-h-8 items-center gap-1.5 rounded-full bg-primary px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-primary-foreground shadow-md">
                لُحم الكيبل · {weldAt}
                <Cable className="size-3.5" aria-hidden />
              </span>
              <span aria-hidden className="-mt-1.5 size-2.5 rotate-45 bg-primary" />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </IncidentMap>
    </div>
  )
}

function Legend({ step }: { step: number }) {
  const items: { key: string; swatch: ReactNode; label: string }[] =
    step === 0
      ? [
          { key: "tower", swatch: <span className="size-3 rounded-full border-[1.5px] border-primary bg-card" />, label: "برج يعمل" },
          { key: "ok", swatch: <span className="h-[3px] w-4 rounded-sm bg-info" />, label: "ليف يعمل" },
        ]
      : step >= 5
        ? [
            { key: "done", swatch: <span className="size-3 rounded-[3px] border-[1.5px] border-dashed border-primary bg-primary/25" />, label: "منطقة العطل المنتهي" },
            { key: "ok", swatch: <span className="h-[3px] w-4 rounded-sm bg-info" />, label: "ليف يعمل" },
          ]
        : [
            { key: "area", swatch: <span className="size-3 rounded-[3px] border-[1.5px] border-destructive bg-destructive/30" />, label: "منطقة التأثر" },
            { key: "ok", swatch: <span className="h-[3px] w-4 rounded-sm bg-info" />, label: "ليف يعمل" },
            { key: "cut", swatch: <span className="h-0 w-4 border-t-[3px] border-dashed border-destructive" />, label: "ليف مقطوع" },
          ]
  return (
    <div
      className={cn(
        "absolute start-3 top-3 flex h-9 items-center gap-3.5 rounded-md border bg-card/90 px-3.5 text-xs text-(--stage-soft)",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((it) => (
          <motion.span
            key={it.key + it.label}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span aria-hidden className="flex">
              {it.swatch}
            </span>
            {it.label}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}
