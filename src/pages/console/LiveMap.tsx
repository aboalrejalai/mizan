import { useState } from "react"
import { PanelLeftOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IncidentMap, type MapLayers } from "@/components/map/IncidentMap"
import { useStory } from "@/story/story"
import { DEFAULT_LIVE_LAYERS, LayersPanel, type LiveLayers } from "@/features/incident/live-map/layers-panel"
import { IncidentPanel } from "@/features/incident/live-map/incident-panel"
import { LiveLegend } from "@/features/incident/live-map/live-legend"
import { cn } from "@/lib/utils"

// Board: design/LiveMap.dc.html (الخريطة الحية). Full-bleed map under the console header.
export default function LiveMapPage() {
  const { step, phase, clock } = useStory()
  const restored = phase === "restored"
  const [layers, setLayers] = useState<LiveLayers>(DEFAULT_LIVE_LAYERS)
  const [panelOpen, setPanelOpen] = useState(true)

  const mapLayers: MapLayers = {
    towers: layers.towers,
    area: layers.incidents && layers.area,
    cable: layers.incidents && layers.cable,
    maintenance: layers.maintenance,
  }
  const showPanel = panelOpen && layers.incidents

  return (
    <div className="relative -m-4 min-h-[560px] flex-1 md:-m-6">
      <h1 className="sr-only">الخريطة الحية</h1>
      <IncidentMap
        view="live"
        restored={restored}
        layers={mapLayers}
        pins={layers.lines ? "full" : "compact"}
        className="absolute inset-0"
        label="خريطة شمال الرياض الحية: الأبراج، عطل حي الياسمين، ومنطقة صيانة مجدولة في حي الندى"
      >
        <div className="absolute start-4 top-4">
          <LayersPanel layers={layers} onChange={setLayers} restored={restored} />
        </div>
        {showPanel ? (
          <div className="absolute end-3 top-3 bottom-3">
            <IncidentPanel step={step} onClose={() => setPanelOpen(false)} />
          </div>
        ) : (
          layers.incidents && (
            <Button variant="outline" className="absolute end-4 top-4 rounded-lg bg-card shadow-e3" onClick={() => setPanelOpen(true)}>
              <PanelLeftOpen data-icon="inline-start" />
              العطل المحدد
            </Button>
          )
        )}
        <div className={cn("absolute start-4 bottom-4", showPanel ? "end-[22rem]" : "end-4")}>
          <LiveLegend clock={clock} restored={restored} />
        </div>
      </IncidentMap>
    </div>
  )
}
