import { Link } from "react-router-dom"
import { CalendarDays, Download, LayoutDashboard, MonitorPlay } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/shell/page-header"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { longDate } from "@/live/time"
import { useStory } from "@/story/story"
import { DashboardKpis } from "@/features/incident/dashboard/dashboard-kpis"
import { LiveIncidentsCard } from "@/features/incident/dashboard/live-incidents-card"
import { DashboardMapCard } from "@/features/incident/dashboard/map-card"
import { AffectedChartCard } from "@/features/incident/dashboard/chart-card"
import { AttentionCard } from "@/features/incident/dashboard/attention-card"

// Board: design/Main.dc.html (لوحة التحكم).
export default function DashboardPage() {
  const { clock, now } = useStory()
  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        title="لوحة التحكم"
        description={`${longDate(now)} · آخر تحديث ${clock} · المؤشرات لآخر 30 يومًا`}
        actions={
          <>
            <Select dir="rtl" defaultValue="30">
              <SelectTrigger className="w-40 rounded-lg" aria-label="فترة المؤشرات">
                <CalendarDays className="text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">آخر 7 أيام</SelectItem>
                <SelectItem value="30">آخر 30 يومًا</SelectItem>
                <SelectItem value="90">آخر 90 يومًا</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="rounded-lg" onClick={() => toast.success("جُهّز ملف المؤشرات للتصدير")}>
              <Download data-icon="inline-start" />
              تصدير
            </Button>
            <Button asChild className="rounded-lg">
              <Link to="/stage">
                <MonitorPlay data-icon="inline-start" />
                وضع العرض
              </Link>
            </Button>
          </>
        }
      />
      <DashboardKpis />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <LiveIncidentsCard />
        <DashboardMapCard />
        <AffectedChartCard />
        <AttentionCard />
      </div>
    </>
  )
}
