import { useMemo, useState } from "react"
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  FileDown,
  FileText,
  Landmark,
  Search,
  Server,
  ShieldCheck,
  TrendingDown,
  User,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/shell/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { AUDIT_CHAIN_LENGTH, AUDIT_TABS, AUDIT_TODAY_TOTAL, auditEvents, RANKING, REPORT, type AuditCategory, type AuditEvent, type Tone } from "@/features/ops/audit-data"
import { monthOf, useHero } from "@/features/incident/data"
import { auditCsv, downloadReport, type ReportFormat } from "@/features/ops/report"
import { Ltr, Pager, Pill, Section, download } from "@/features/ops/shared"

/** Report periods relative to today: this month so far, last month, the last 30 days. */
function periods(now: number) {
  const d = new Date(now)
  const last = new Date(d.getFullYear(), d.getMonth() - 1, 15).getTime()
  return [`1–${fmt(d.getDate())} ${monthOf(now)}`, monthOf(last), "آخر 30 يومًا"]
}

const TILE: Record<Tone, string> = {
  info: "bg-info/10 text-info",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  primary: "bg-primary/10 text-primary",
}

export default function CompliancePage() {
  const { now } = useStory()
  const hero = useHero()
  const events = auditEvents(hero)
  const PERIODS = periods(now)
  const [period, setPeriod] = useState(PERIODS[0])
  const [format, setFormat] = useState<ReportFormat>("pdf")

  const getReport = () => {
    if (downloadReport(format, period, events, now) === false) toast.error("اسمح بالنوافذ المنبثقة لحفظ التقرير بصيغة PDF.")
  }

  return (
    <>
      <PageHeader
        icon={ShieldCheck}
        title="السجل والامتثال"
        description="سجل واحد يربط العطل بالخطوط المتأثرة والاستحقاق والرسالة وقيد الفاتورة."
        actions={
          <Button className="rounded-lg" onClick={getReport}>
            <FileDown />
            تقرير الهيئة
          </Button>
        }
      />

      <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1fr)_440px]">
        <Section
          icon={FileText}
          title="تقرير جاهز للهيئة"
          description="كل عطل مع خطوطه ورسائله واستحقاقاته، قابل للتقديم كما هو"
          action={
            <Pill tone="success" icon={Check}>
              الأدلة مكتملة 100%
            </Pill>
          }
          contentClassName="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {REPORT.evidence.map((e) => (
              <div key={e.label} className="flex items-center gap-2.5 rounded-lg border px-3 py-3">
                <CheckCircle2 className="size-5 shrink-0 text-success" />
                <span className="flex-1 text-sm leading-snug">{e.label}</span>
                <span className="font-bold">{e.value}</span>
              </div>
            ))}
          </div>

          <table className="w-full text-sm">
            <caption className="pb-2 text-start font-bold">مطابقة تنظيمات حماية حقوق المستخدمين</caption>
            <tbody className="divide-y border-t">
              {REPORT.clauses.map((c) => (
                <tr key={c.id}>
                  <td className="w-24 py-3 font-bold">{c.id}</td>
                  <td className="py-3">{c.text}</td>
                  <td className="py-3 text-end">
                    <Pill tone="success" icon={Check}>
                      {c.proof}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="h-10! min-w-48 rounded-lg bg-card">
                <CalendarDays />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={0}
              value={format}
              onValueChange={(v) => v && setFormat(v as ReportFormat)}
              className="rounded-lg"
              aria-label="صيغة التقرير"
            >
              {(
                [
                  ["pdf", "PDF"],
                  ["excel", "Excel"],
                  ["json", "JSON"],
                ] as const
              ).map(([v, label]) => (
                <ToggleGroupItem
                  key={v}
                  value={v}
                  className="h-10 px-4 first:rounded-s-lg! last:rounded-e-lg! data-[state=on]:bg-primary/10 data-[state=on]:font-bold data-[state=on]:text-primary"
                >
                  {label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <span className="flex-1" />
            <Button className="h-10 rounded-lg" onClick={getReport}>
              <FileDown />
              تنزيل التقرير
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            3 أعطال نشطة تدخل التقرير عند إغلاقها. آخر تصدير: 1 {monthOf(now).split(" ")[0]}، نوف الشمري.
          </p>
        </Section>

        <Ranking />
      </div>

      <AuditLog events={events} />
    </>
  )
}

function Ranking() {
  return (
    <Section
      icon={Landmark}
      title="ترتيب الشكاوى المصعّدة"
      description="مؤشر تجربة المستخدمين، هيئة الاتصالات والفضاء والتقنية"
      action={
        <Pill tone="muted" className="bg-card text-foreground">
          مثال توضيحي
        </Pill>
      }
      contentClassName="flex flex-col gap-4"
    >
      <ol className="flex flex-col gap-1">
        {RANKING.map((r, i) => (
          <li
            key={r.name}
            className={cn("flex items-center gap-3 rounded-lg px-2 py-2", r.ours && "bg-primary/10")}
          >
            <span className="w-4 text-xs text-muted-foreground">{fmt(i + 1)}</span>
            <span className={cn("w-24 text-sm", r.ours && "font-bold text-primary")}>{r.name}</span>
            <div className="relative flex-1" dir="ltr">
              <Progress
                value={Math.min(100, (r.value / 40) * 100)}
                className={cn(
                  "h-2",
                  !r.ours && "[&>[data-slot=progress-indicator]]:bg-muted-foreground/30",
                )}
              />
              {r.clipped && <span aria-hidden className="absolute inset-y-[-2px] start-[14%] w-1.5 -skew-x-12 bg-card" />}
            </div>
            <span className="w-8 text-end font-bold">{fmt(r.value)}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs leading-relaxed text-muted-foreground">
        شكاوى مصعّدة لكل 100 ألف اشتراك. القيم توضيحية داخل النطاق الذي تنشره الهيئة (2 إلى 231، وأغلب المشغّلين بين 2 و33).
        الشريط الأخير مقطوع لأنه خارج المقياس.
      </p>
      <div className="flex items-center gap-2 rounded-lg border px-3 py-3 text-sm">
        <TrendingDown className="size-4 text-success" />
        <span className="flex-1">
          قبل تشغيل ميزان: <b>21</b> · الآن: <b>9</b>
        </span>
        <Pill tone="muted" className="bg-card text-foreground">
          مثال توضيحي
        </Pill>
      </div>
    </Section>
  )
}

function AuditLog({ events: happened }: { events: AuditEvent[] }) {
  const [tab, setTab] = useState<"all" | AuditCategory>("all")
  const [q, setQ] = useState("")
  const [day, setDay] = useState("today")

  const rows = useMemo(() => {
    if (day !== "today") return []
    const term = q.trim().toUpperCase()
    return happened.filter(
      (e) =>
        (tab === "all" || e.category === tab) &&
        (!term || e.ref.toUpperCase().includes(term) || e.ref.replace(/\D/g, "").endsWith(term) || e.detail.includes(q.trim())),
    )
  }, [happened, tab, q, day])

  const unfiltered = tab === "all" && !q.trim()
  const total = unfiltered ? AUDIT_TODAY_TOTAL - (AUDIT_CHAIN_LENGTH - happened.length) : rows.length

  return (
    <Section
      title="سجل التدقيق"
      description="كل حدث ببصمة مرتبطة بما قبله. السجل لا يُعدَّل ولا يُحذف."
      action={
        <Pill tone="success" icon={ShieldCheck}>
          السلسلة سليمة
        </Pill>
      }
      className="pb-0"
      contentClassName="flex flex-col gap-0 px-0"
    >
      <div className="flex flex-wrap items-center gap-2 px-5 pb-4">
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList className="h-10 flex-wrap rounded-lg">
            {AUDIT_TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id} className="rounded-md px-3">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <span className="flex-1" />
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="رقم عطل أو شهادة أو خط"
            className="h-10 rounded-lg bg-card ps-9"
            aria-label="ابحث برقم عطل أو شهادة أو خط"
          />
        </div>
        <Select value={day} onValueChange={setDay}>
          <SelectTrigger className="h-10! min-w-32 rounded-lg bg-card">
            <CalendarDays />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">اليوم</SelectItem>
            <SelectItem value="yesterday">أمس</SelectItem>
            <SelectItem value="week">آخر 7 أيام</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          className="h-10 rounded-lg bg-card"
          disabled={rows.length === 0}
          onClick={() => download("mizan-audit-2026-12-07.csv", auditCsv(rows))}
        >
          <Download />
          تصدير CSV
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {["الوقت", "الحدث", "المرجع", "المنفّذ", "التفاصيل", "البصمة"].map((h) => (
              <TableHead key={h} className="h-11 px-3 text-muted-foreground first:ps-5 last:pe-5">
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((e) => {
            const Icon = e.icon
            return (
              <TableRow key={e.hash} className="h-[45px]">
                <TableCell className="ps-5 pe-3 text-muted-foreground">{e.time}</TableCell>
                <TableCell className="px-3">
                  <span className="flex items-center gap-2.5">
                    <span className={cn("flex size-7 items-center justify-center rounded-md", TILE[e.tone])}>
                      <Icon className="size-4" />
                    </span>
                    <span className="font-semibold">{e.event}</span>
                  </span>
                </TableCell>
                <TableCell className="px-3">
                  <Ltr>{e.ref}</Ltr>
                </TableCell>
                <TableCell className="px-3 text-muted-foreground">
                  {e.actorKind === "visitor" ? (
                    e.actor
                  ) : (
                    <span className="flex flex-col">
                      <span className="flex items-center gap-1.5">
                        {e.actorKind === "system" ? <Server className="size-4" /> : <User className="size-4" />}
                        {e.actor}
                      </span>
                      {e.actorRole && <span className="text-xs">{e.actorRole}</span>}
                    </span>
                  )}
                </TableCell>
                <TableCell className="px-3">{e.detail}</TableCell>
                <TableCell className="pe-5 ps-3 text-xs text-muted-foreground">
                  <Ltr>{e.hash}</Ltr>
                </TableCell>
              </TableRow>
            )
          })}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                {day !== "today"
                  ? "سجل الأيام السابقة غير محمّل في بيئة المحاكاة."
                  : happened.length === 0
                    ? "لا أحداث للعطل بعد. يبدأ السجل لحظة الرصد."
                    : "لا أحداث تطابق البحث."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Pager
        summary={rows.length ? `عرض 1–${fmt(rows.length)} من ${fmt(total)} حدثًا اليوم` : "لا نتائج"}
        page={1}
        pages={Math.max(1, Math.ceil(total / 11))}
        loaded={1}
        onPage={() => {}}
      />
    </Section>
  )
}
