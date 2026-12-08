import { Link, useNavigate } from "react-router-dom"
import { ChevronLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { fmt } from "@/data/demo"
import { incidentPath, incidentRows, useHero } from "../data"
import { SectionCard } from "../section-card"
import { NotifyMeter, SeverityBadge, StatusBadge } from "../status"

/** «الأعطال الحية»: today's four incidents, hero first. */
export function LiveIncidentsCard() {
  const hero = useHero()
  const navigate = useNavigate()
  const rows = incidentRows(hero).filter((r) => r.today)
  const active = rows.filter((r) => r.bucket === "active").length
  const closedToday = rows.length - active
  return (
    <SectionCard
      title="الأعطال الحية"
      description={`${active === 2 ? "عطلان نشطان" : `${fmt(active)} أعطال نشطة`} و${closedToday === 1 ? "عطل أُغلق" : closedToday === 2 ? "عطلان أُغلقا" : `${fmt(closedToday)} أعطال أُغلقت`} اليوم`}
      action={
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/console/incidents">
            كل الأعطال
            <ChevronLeft data-icon="inline-end" />
          </Link>
        </Button>
      }
      className="pb-0 contain-inline-size"
      contentClassName="px-0"
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="ps-5 text-start">العطل</TableHead>
            <TableHead className="text-start">الخطوط</TableHead>
            <TableHead className="text-start">الإبلاغ</TableHead>
            <TableHead className="text-start">العودة المتوقعة</TableHead>
            <TableHead className="pe-5 text-start">الحالة</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id} className="cursor-pointer" onClick={() => navigate(incidentPath(r))}>
              <TableCell className="py-3.5 ps-5">
                <div className="flex items-center gap-2">
                  <Link to={incidentPath(r)} className="font-semibold hover:underline" onClick={(e) => e.stopPropagation()}>
                    {r.title}
                  </Link>
                  <SeverityBadge level={r.severity} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.place}، {r.city} · بدأ {r.startTime} · {r.since}
                </p>
              </TableCell>
              <TableCell className="font-semibold tabular-nums">{fmt(r.lines)}</TableCell>
              <TableCell>
                <NotifyMeter notified={r.notified} total={r.lines} showCount />
              </TableCell>
              <TableCell>{r.eta}</TableCell>
              <TableCell className="pe-5">
                <StatusBadge status={r.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  )
}
