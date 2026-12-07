import { Link, useNavigate } from "react-router-dom"
import { Check, ChevronLeft, ChevronRight, Ellipsis, Map as MapIcon, SquareArrowOutUpLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { fmt, INCIDENT } from "@/data/demo"
import { CAUSES, incidentPath, type IncidentRow } from "../data"
import { CauseIcon } from "./cause-icon"
import { NotifyMeter, SeverityBadge, StatusBadge } from "../status"

const HEAD = ["رقم العطل", "العطل", "السبب", "الخطورة", "بدأ", "المدة", "الخطوط", "الإبلاغ", "الحقوق", "الحالة"]

function Rights({ rights }: { rights: IncidentRow["rights"] }) {
  if (rights === "pending") return <span className="text-muted-foreground">عند العودة</span>
  if (rights === "none") return <span className="text-muted-foreground">دون الحد الأدنى</span>
  return (
    <span className="inline-flex items-center gap-1 font-medium text-primary">
      <Check className="size-3.5" aria-hidden />
      {fmt(rights)} خطًا
    </span>
  )
}

/** The Incidents board table, with its footer pager. */
export function IncidentsTable({ rows, total }: { rows: IncidentRow[]; total: number }) {
  const navigate = useNavigate()
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-e1 contain-inline-size">
      <Table className="[&_td]:px-2.5 [&_th]:px-2.5">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {HEAD.map((h, i) => (
              <TableHead key={h} className={i === 0 ? "h-11 ps-5! text-start" : "h-11 text-start"}>
                {h}
              </TableHead>
            ))}
            <TableHead className="w-12 pe-4!">
              <span className="sr-only">إجراءات</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={HEAD.length + 1} className="py-12 text-center text-muted-foreground">
                لا توجد أعطال تطابق التصفية.
              </TableCell>
            </TableRow>
          )}
          {rows.map((r) => {
            const hero = r.id === INCIDENT.id
            return (
              <TableRow key={r.id} className={hero ? "cursor-pointer" : undefined} onClick={hero ? () => navigate(incidentPath(r)) : undefined}>
                <TableCell className="py-3.5 ps-5!">
                  {hero ? (
                    <Link to={incidentPath(r)} dir="ltr" className="font-semibold text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                      {r.id}
                    </Link>
                  ) : (
                    <span dir="ltr" className="font-semibold text-primary">
                      {r.id}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <p className="font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.place ? `${r.place}، ${r.city}` : r.city}</p>
                </TableCell>
                <TableCell>
                  <p className="flex items-center gap-1.5">
                    <CauseIcon cause={r.cause} className="size-4 text-muted-foreground" />
                    {CAUSES[r.cause]}
                  </p>
                  {r.thirdParty && <p className="mt-0.5 text-xs text-muted-foreground">طرف ثالث</p>}
                </TableCell>
                <TableCell>
                  <SeverityBadge level={r.severity} />
                </TableCell>
                <TableCell>{r.started}</TableCell>
                <TableCell>{r.duration}</TableCell>
                <TableCell className="font-bold tabular-nums">{fmt(r.lines)}</TableCell>
                <TableCell>
                  <NotifyMeter notified={r.notified} total={r.lines} barClassName="w-14" />
                </TableCell>
                <TableCell>
                  <Rights rights={r.rights} />
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>
                <TableCell className="pe-4!" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu dir="rtl">
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label="إجراءات العطل">
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem disabled={!hero} onClick={() => navigate(incidentPath(r))}>
                        <SquareArrowOutUpLeft />
                        تفاصيل العطل
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled={!hero} onClick={() => navigate("/console/map")}>
                        <MapIcon />
                        فتح في الخريطة الحية
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
        <span className="text-sm text-muted-foreground">
          {rows.length ? `عرض ${fmt(1)}–${fmt(rows.length)}` : "لا نتائج"} من {fmt(total)} عطلًا في آخر ٣٠ يومًا
        </span>
        <nav aria-label="الصفحات" className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="rounded-lg" disabled>
            <ChevronRight data-icon="inline-start" />
            السابق
          </Button>
          <Button variant="outline" size="icon-sm" className="rounded-lg" aria-current="page">
            {fmt(1)}
          </Button>
          <Button variant="ghost" size="icon-sm" className="rounded-lg" disabled>
            {fmt(2)}
          </Button>
          <Button variant="ghost" size="icon-sm" className="rounded-lg" disabled>
            {fmt(3)}
          </Button>
          <span aria-hidden className="px-1 text-muted-foreground">…</span>
          <Button variant="ghost" size="sm" className="rounded-lg" disabled>
            التالي
            <ChevronLeft data-icon="inline-end" />
          </Button>
        </nav>
      </div>
    </div>
  )
}
