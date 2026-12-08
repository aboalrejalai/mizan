import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Download, Filter, Gauge, MapPin, Search, TriangleAlert, Zap } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/shell/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fmt, INCIDENT } from "@/data/demo"
import { useStory } from "@/story/story"
import { CAUSE_COUNTS, CAUSES, incidentRows, incidentTabCounts, useHero, type CauseKey, type IncidentRow, type Severity } from "@/features/incident/data"
import { IncidentsTable } from "@/features/incident/list/incidents-table"
import { CauseIcon } from "@/features/incident/list/cause-icon"
import { cn } from "@/lib/utils"

type Bucket = "all" | IncidentRow["bucket"]

const SEVERITIES: { value: Severity; label: string }[] = [
  { value: "high", label: "مرتفعة" },
  { value: "medium", label: "متوسطة" },
  { value: "low", label: "منخفضة" },
]

function downloadCsv(rows: IncidentRow[]) {
  const head = ["id", "title", "place", "city", "cause", "severity", "started", "duration", "lines", "notified"]
  const body = rows.map((r) => [r.id, r.title, r.place, r.city, CAUSES[r.cause], r.severity, r.started, r.duration, r.lines, r.notified])
  const csv = [head, ...body].map((line) => line.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n")
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = "mizan-incidents.csv"
  a.click()
  URL.revokeObjectURL(url)
}

// Board: design/Incidents.dc.html (الأعطال).
export default function IncidentsPage() {
  const { step, setStep } = useStory()
  const navigate = useNavigate()
  const [bucket, setBucket] = useState<Bucket>("all")
  const [query, setQuery] = useState("")
  const [severity, setSeverity] = useState<"all" | Severity>("all")
  const [cause, setCause] = useState<"all" | CauseKey>("all")
  const [city, setCity] = useState("all")

  const hero = useHero()
  const all = incidentRows(hero)
  const counts = incidentTabCounts(step)
  const cities = useMemo(() => [...new Set(all.map((r) => r.city))], [all])
  const rows = all.filter((r) => {
    if (bucket !== "all" && r.bucket !== bucket) return false
    if (severity !== "all" && r.severity !== severity) return false
    if (cause !== "all" && r.cause !== cause) return false
    if (city !== "all" && r.city !== city) return false
    const q = query.trim().toLowerCase()
    return !q || r.id.toLowerCase().includes(q) || r.place.includes(q) || r.city.includes(q) || r.title.includes(q)
  })

  const launchDemo = () => {
    setStep(1)
    toast.success("أُطلق عطل تجريبي: قطع كيبل ألياف في حي الياسمين")
    navigate(`/console/incidents/${INCIDENT.id}`)
  }

  const tabs: { value: Bucket; label: string; count: number }[] = [
    { value: "all", label: "الكل", count: counts.all },
    { value: "active", label: "نشطة", count: counts.active },
    { value: "restored", label: "عادت الخدمة", count: counts.restored },
    { value: "closed", label: "مغلقة", count: counts.closed },
  ]

  return (
    <>
      <PageHeader
        icon={TriangleAlert}
        title="الأعطال"
        description="كل عطل يفتح حالة لكل خط متأثر: إبلاغ، ثم استحقاق، ثم شهادة."
        actions={
          <>
            <Button variant="outline" className="rounded-lg" onClick={() => downloadCsv(rows)}>
              <Download data-icon="inline-start" />
              تصدير CSV
            </Button>
            <Button className="rounded-lg" onClick={launchDemo}>
              <Zap data-icon="inline-start" />
              إطلاق عطل تجريبي
            </Button>
          </>
        }
      />

      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Tabs dir="rtl" value={bucket} onValueChange={(v) => setBucket(v as Bucket)}>
            <TabsList className="h-10 rounded-lg">
              {tabs.map((t) => (
                <TabsTrigger key={t.value} value={t.value} className="rounded-md px-3">
                  {t.label}
                  <span className="text-xs text-muted-foreground">{fmt(t.count)}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            <InputGroup className="h-10 w-full rounded-lg bg-card sm:w-60">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput placeholder="ابحث برقم العطل أو الحي" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="بحث في الأعطال" />
            </InputGroup>
            <Select dir="rtl" value={severity} onValueChange={(v) => setSeverity(v as "all" | Severity)}>
              <SelectTrigger className="h-10! w-[8.75rem] rounded-lg bg-card" aria-label="الخطورة">
                <Gauge className="text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الخطورات</SelectItem>
                {SEVERITIES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select dir="rtl" value={cause} onValueChange={(v) => setCause(v as "all" | CauseKey)}>
              <SelectTrigger className="h-10! w-[8.75rem] rounded-lg bg-card" aria-label="السبب">
                <Filter className="text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأسباب</SelectItem>
                {(Object.keys(CAUSES) as CauseKey[]).map((c) => (
                  <SelectItem key={c} value={c}>
                    {CAUSES[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select dir="rtl" value={city} onValueChange={setCity}>
              <SelectTrigger className="h-10! w-32 rounded-lg bg-card" aria-label="المدينة">
                <MapPin className="text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المدن</SelectItem>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>السبب الأكثر تكرارًا:</span>
          {CAUSE_COUNTS.map((c) => {
            const on = cause === c.key
            return (
              <Badge key={c.key} asChild variant="outline" className={cn("h-6 cursor-pointer gap-1.5 bg-card px-2.5", on && "border-primary/30 bg-primary/10 text-primary")}>
                <button type="button" aria-pressed={on} onClick={() => setCause(on ? "all" : c.key)}>
                  <CauseIcon cause={c.key} />
                  {CAUSES[c.key]} · {fmt(c.count)}
                </button>
              </Badge>
            )
          })}
        </div>
      </div>

      <IncidentsTable rows={rows} total={counts.all} />
    </>
  )
}
