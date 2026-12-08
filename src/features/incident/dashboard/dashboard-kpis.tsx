import { BellRing, FileCheck2, Landmark, Scale, Smartphone, TrendingUp, TriangleAlert } from "lucide-react"
import { KpiCard } from "@/components/shell/kpi-card"
import { fmt } from "@/data/demo"
import { Pill } from "../status"

// Six across on wide screens: a little less padding so the longest label stays on one line.
const KPI = "md:p-4 [&>div:first-child]:whitespace-nowrap"

/** The six headline numbers of the Main board (30-day indicators). */
export function DashboardKpis() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      <KpiCard
        className={KPI}
        icon={TriangleAlert}
        label="أعطال نشطة"
        value={fmt(3)}
        footer={<Pill tone="destructive" dot>{fmt(1)} مرتفع الخطورة</Pill>}
      />
      <KpiCard className={KPI} icon={Smartphone} label="خطوط متأثرة الآن" value={fmt(241)} footer={`في ${fmt(3)} مدن · ${fmt(7)} مواقع خلوية`} />
      <KpiCard
        className={KPI}
        icon={BellRing}
        label="نسبة الإبلاغ"
        value={`${fmt(96.4, 1)}%`}
        footer={
          <div className="grid justify-items-start gap-2">
            <Pill tone="success" icon={<TrendingUp />}>+{fmt(2.1, 1)}</Pill>
            <span>خلال {fmt(5)} دقائق من الرصد</span>
          </div>
        }
      />
      <KpiCard
        className={KPI}
        icon={Scale}
        label="حقوق مؤدّاة"
        value={
          <>
            {fmt(5207)} <span className="text-sm font-medium text-muted-foreground">خطًا</span>
          </>
        }
        footer={`${fmt(19870)} ساعة أُعيدت تلقائيًا`}
      />
      <KpiCard className={KPI} icon={FileCheck2} label="شهادات صادرة" value={fmt(5207)} footer={`${fmt(318)} عملية تحقق برمز QR`} />
      <KpiCard
        className={KPI}
        icon={Landmark}
        label="شكاوى مصعّدة للهيئة"
        value={
          <>
            {fmt(9)} <span className="text-sm font-medium text-muted-foreground">لكل 100 ألف</span>
          </>
        }
        footer={
          <div className="grid justify-items-start gap-2">
            <Pill tone="outline">مثال توضيحي</Pill>
            <span>نطاق القطاع 2–231</span>
          </div>
        }
      />
    </div>
  )
}
