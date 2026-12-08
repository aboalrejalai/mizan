import { useEffect, useRef, useState, type ReactNode } from "react"
import { Map as MapLibreMap, NavigationControl, setWorkerUrl, type StyleSpecification } from "maplibre-gl"
import { Cable, RadioTower, Scissors, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"
import geo from "@/data/geo.json"
import { useStory } from "@/story/story"

/*
 * The live map, after نعمة الحي (src/pieces/Map/Map.web.tsx): MapLibre GL over OpenFreeMap vector tiles,
 * Arabic labels, Soft HTML pill pins re-projected on every camera frame, and the incident drawn as
 * real layers under the labels: the affected area, the healthy fibre (blue) and the cut fibre (red dashed).
 */
// .js, not .mjs: the host serves .mjs as text/plain and the browser then refuses the module worker.
setWorkerUrl("/maplibre-gl-worker.js")

/** Light mode only (owner rule): one OpenFreeMap style. */
const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty"

type LngLat = [number, number]
export type MapView = keyof typeof geo.views

export type MapLayers = { towers: boolean; area: boolean; cable: boolean; maintenance: boolean }

const TOWER_LINES: Record<string, { code: string; lines: number }> = {
  t1: { code: "YSM-014", lines: 17 },
  t2: { code: "YSM-017", lines: 16 },
  t3: { code: "YSM-021", lines: 12 },
}

const AR = new Intl.NumberFormat("ar-SA-u-nu-latn")

export function IncidentMap({
  view = "detail-live",
  restored = false,
  layers = { towers: true, area: true, cable: true, maintenance: false },
  pins = "full",
  interactive = true,
  controls = false,
  className,
  children,
  label = "خريطة العطل · حي الياسمين",
}: {
  view?: MapView
  restored?: boolean
  layers?: MapLayers
  /** full: labelled tower pills; compact: icon-only pins (dashboard, phone). */
  pins?: "full" | "compact" | "none"
  interactive?: boolean
  /** zoom +/- buttons (detail and live map) */
  controls?: boolean
  className?: string
  children?: ReactNode
  label?: string
}) {
  /** Real time the cable was cut (live demo step 1), "" before it. */
  const { times } = useStory()
  const cutAt = times.stepTime(1)
  /** Real time service came back (step 5), "" before it. */
  const weldAt = times.stepTime(5)
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  /** MapLibre could not start here (no WebGL2, GPUInitializationError): show a note, keep the page alive. */
  const [failed, setFailed] = useState(false)
  const [, setFrame] = useState(0)
  const stateRef = useRef({ restored, layers })
  stateRef.current = { restored, layers }

  useEffect(() => {
    if (!containerRef.current) return
    const v = geo.views[view]
    let instance: MapLibreMap
    try {
      instance = new MapLibreMap({
        container: containerRef.current,
        style: STYLE_URL,
        center: v.center as LngLat,
        zoom: v.zoom,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
        interactive,
      })
    } catch (e) {
      // Only a failed start lands here. A tile or style error later is an "error" event that MapLibre logs,
      // so a running map stays on screen.
      console.error("Mizan map could not start", e)
      setFailed(true)
      return
    }
    if (controls) instance.addControl(new NavigationControl({ showCompass: false }), "top-left")
    instance.on("style.load", () => {
      localizeLabels(instance)
      addIncidentLayers(instance)
      paintIncident(instance, stateRef.current)
    })
    instance.once("load", () => {
      instance.getContainer().querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show")
    })
    let pending = 0
    const redraw = () => {
      if (pending) return
      pending = requestAnimationFrame(() => {
        pending = 0
        setFrame((n) => n + 1)
      })
    }
    instance.on("move", redraw)
    instance.on("resize", redraw)
    instance.on("load", redraw)
    setMap(instance)
    return () => {
      cancelAnimationFrame(pending)
      instance.remove()
      setMap(null)
    }
    // Camera and style are initial only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (map?.isStyleLoaded() && map.getLayer("mz-area")) paintIncident(map, { restored, layers })
  }, [map, restored, layers])

  const project = (p: number[]) => (map ? map.project(p as LngLat) : null)

  const out = Object.entries(geo.towersOut)
  const ok = [...Object.entries(geo.towersOk), ...(view === "live" ? Object.entries(geo.towersFar).slice(0, 40) : [])]

  return (
    <div role="region" aria-label={label} className={cn("relative isolate overflow-hidden bg-muted", className)}>
      <div className="absolute inset-0">
        <div ref={containerRef} className="size-full" />
      </div>
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted-foreground">
          تعذّر عرض الخريطة على هذا الجهاز؛ تقدر تكمّل العرض
        </div>
      ) : null}
      {map && pins !== "none" ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {layers.towers &&
            ok.map(([id, p]) => {
              const pt = project(p)
              if (!pt) return null
              return (
                <div key={id} className="absolute top-0" style={place(pt, "center")}>
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full border-[1.5px] bg-card text-primary shadow-sm",
                      restored ? "border-primary" : "border-primary/70",
                    )}
                  >
                    <RadioTower className="size-3.5" aria-hidden />
                  </span>
                </div>
              )
            })}
          {layers.towers &&
            out.map(([id, p]) => {
              const pt = project(p)
              if (!pt) return null
              const t = TOWER_LINES[id]
              const tone = restored ? "border-primary text-primary" : "border-destructive text-destructive"
              return (
                <div key={id} className="absolute top-0" style={place(pt, "bottom")}>
                  {pins === "compact" ? (
                    <span className={cn("flex size-8 items-center justify-center rounded-full border-[1.5px] bg-card shadow-md", tone)}>
                      <RadioTower className="size-4" aria-hidden />
                    </span>
                  ) : (
                    <PillPin tone={tone} icon={<RadioTower className="size-3.5" aria-hidden />}>
                      <span dir="ltr">{t.code}</span>
                      <span className="rounded-full bg-muted px-1.5 text-[10px] leading-4 text-foreground">{AR.format(t.lines)} خطًا</span>
                    </PillPin>
                  )}
                </div>
              )
            })}
          {layers.cable && restored && pins === "full" && (() => {
            const pt = project(geo.cut)
            if (!pt) return null
            return (
              <div className="absolute top-0" style={place(pt, "bottom")}>
                <PillPin tone="border-primary text-primary" icon={<Wrench className="size-3.5" aria-hidden />}>
                  لُحم الكيبل{weldAt ? ` · ${weldAt}` : ""}
                </PillPin>
              </div>
            )
          })()}
          {layers.cable && !restored && (() => {
            const pt = project(geo.cut)
            if (!pt) return null
            return (
              <div className="absolute top-0" style={place(pt, "bottom")}>
                <PillPin solid icon={<Scissors className="size-3.5" aria-hidden />}>
                  قطع الكيبل{pins === "full" && cutAt ? ` · ${cutAt}` : ""}
                </PillPin>
              </div>
            )
          })()}
          {layers.maintenance && view === "live" && (() => {
            const pt = project(geo.maintenanceCenter)
            if (!pt) return null
            return (
              <div className="absolute top-0" style={place(pt, "bottom")}>
                <PillPin tone="border-warning text-warning" icon={<Cable className="size-3.5" aria-hidden />}>
                  صيانة مجدولة · 1:00 ص
                </PillPin>
              </div>
            )
          })()}
        </div>
      ) : null}
      {children ? <div className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto">{children}</div> : null}
    </div>
  )
}

function place(pt: { x: number; y: number }, anchor: "bottom" | "center") {
  return { transform: `translate(${pt.x}px, ${pt.y}px) translate(-50%, ${anchor === "bottom" ? "-100%" : "-50%"})`, left: 0, right: "auto" }
}

function PillPin({ children, icon, tone, solid }: { children: ReactNode; icon: ReactNode; tone?: string; solid?: boolean }) {
  return (
    <span className="flex flex-col items-center font-sans">
      <span
        className={cn(
          "flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-bold shadow-md",
          solid ? "bg-destructive text-white" : cn("border-[1.5px] bg-card", tone),
        )}
      >
        {children}
        {icon}
      </span>
      <span
        aria-hidden
        className={cn(
          "-mt-1.5 size-2.5 rotate-45",
          solid ? "bg-destructive" : cn("border-b-[1.5px] border-r-[1.5px] bg-card", tone?.split(" ")[0]),
        )}
      />
    </span>
  )
}

/** Show street and place names in Arabic where OpenStreetMap has them. */
function localizeLabels(map: MapLibreMap) {
  const style = map.getStyle() as StyleSpecification | undefined
  for (const layer of style?.layers ?? []) {
    if (layer.type !== "symbol") continue
    const field = JSON.stringify(layer.layout?.["text-field"] ?? "")
    if (!field.includes("name")) continue
    map.setLayoutProperty(layer.id, "text-field", ["coalesce", ["get", "name:ar"], ["get", "name"]])
  }
}

function firstSymbolLayer(map: MapLibreMap) {
  return (map.getStyle()?.layers ?? []).find((l) => l.type === "symbol")?.id
}

const poly = (ring: number[][]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [ring] } })
const line = (path: number[][]) => ({ type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: path } })

function addIncidentLayers(map: MapLibreMap) {
  if (map.getSource("mz-area")) return
  const before = firstSymbolLayer(map)
  map.addSource("mz-area", { type: "geojson", data: poly(geo.area) })
  map.addSource("mz-maint", { type: "geojson", data: poly(geo.maintenance) })
  map.addSource("mz-ok", { type: "geojson", data: line(geo.cableOk) })
  map.addSource("mz-dead", { type: "geojson", data: line(geo.cableDead) })
  map.addSource("mz-all", { type: "geojson", data: line([...geo.cableOk, ...geo.cableDead.slice(1)]) })
  map.addLayer({ id: "mz-maint", type: "fill", source: "mz-maint", paint: { "fill-color": "#DC6803", "fill-opacity": 0.14 } }, before)
  map.addLayer({ id: "mz-maint-line", type: "line", source: "mz-maint", paint: { "line-color": "#DC6803", "line-width": 2, "line-dasharray": [2, 2] } }, before)
  map.addLayer({ id: "mz-area", type: "fill", source: "mz-area", paint: { "fill-color": "#D92D20", "fill-opacity": 0.16 } }, before)
  map.addLayer({ id: "mz-area-line", type: "line", source: "mz-area", layout: { "line-join": "round" }, paint: { "line-color": "#D92D20", "line-width": 2, "line-opacity": 0.9 } }, before)
  for (const id of ["mz-ok", "mz-dead", "mz-all"]) {
    map.addLayer({ id: `${id}-casing`, type: "line", source: id, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 6, "line-opacity": 0.95 } }, before)
  }
  map.addLayer({ id: "mz-ok", type: "line", source: "mz-ok", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#1570EF", "line-width": 3 } }, before)
  map.addLayer({ id: "mz-all", type: "line", source: "mz-all", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#1570EF", "line-width": 3 } }, before)
  map.addLayer({ id: "mz-dead", type: "line", source: "mz-dead", layout: { "line-join": "round" }, paint: { "line-color": "#D92D20", "line-width": 3, "line-dasharray": [1.4, 1.4] } }, before)
}

function paintIncident(map: MapLibreMap, s: { restored: boolean; layers: MapLayers }) {
  const vis = (on: boolean) => (on ? "visible" : "none")
  const areaColor = s.restored ? "#1B8354" : "#D92D20"
  map.setPaintProperty("mz-area", "fill-color", areaColor)
  map.setPaintProperty("mz-area", "fill-opacity", s.restored ? 0.1 : 0.16)
  map.setPaintProperty("mz-area-line", "line-color", areaColor)
  map.setPaintProperty("mz-area-line", "line-dasharray", s.restored ? [2, 2] : [1, 0])
  const casing = "#FFFFFF"
  const blue = "#1570EF"
  for (const id of ["mz-ok", "mz-dead", "mz-all"]) map.setPaintProperty(`${id}-casing`, "line-color", casing)
  map.setPaintProperty("mz-ok", "line-color", blue)
  map.setPaintProperty("mz-all", "line-color", blue)
  map.setPaintProperty("mz-dead", "line-color", "#D92D20")
  map.setLayoutProperty("mz-area", "visibility", vis(s.layers.area))
  map.setLayoutProperty("mz-area-line", "visibility", vis(s.layers.area))
  map.setLayoutProperty("mz-maint", "visibility", vis(s.layers.maintenance))
  map.setLayoutProperty("mz-maint-line", "visibility", vis(s.layers.maintenance))
  const live = s.layers.cable && !s.restored
  const whole = s.layers.cable && s.restored
  for (const id of ["mz-ok", "mz-ok-casing", "mz-dead", "mz-dead-casing"]) map.setLayoutProperty(id, "visibility", vis(live))
  for (const id of ["mz-all", "mz-all-casing"]) map.setLayoutProperty(id, "visibility", vis(whole))
}
