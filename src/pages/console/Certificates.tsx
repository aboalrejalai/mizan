import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { CalendarDays, Copy, Download, ExternalLink, Eye, FileBadge, ScanLine, Search, ShieldAlert } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/shell/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { toCsv } from "@/app/operator/export/csv"
import { CertificateDoc, CertificatePending, verifyUrl } from "@/features/ops/CertificatePreview"
import { INCIDENT_FILTERS, olderCerts, yasminCerts, type Cert } from "@/features/ops/certs-data"
import { useHero } from "@/features/incident/data"
import { Ltr, Pager, Pill, Section, StatStrip, download } from "@/features/ops/shared"

const PAGE = 9
type Tab = "all" | "today" | "checked"

/** Totals beyond the rows the simulation holds (board: 5,207 in 30 days, 83 today, 38 of them in Dammam). */
const DAMMAM_TODAY = 38
const ISSUED_30D_BEFORE = 5207 - 45

export default function CertificatesPage() {
  const { step } = useStory()
  const hero = useHero()
  const issued = step >= 7
  const YASMIN = useMemo(() => yasminCerts(hero), [hero])
  const OLDER = useMemo(() => olderCerts(hero.now), [hero.now])
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<Tab>("today")
  const [q, setQ] = useState("")
  const [incident, setIncident] = useState("all")
  const [page, setPage] = useState(1)

  // Board order: newest Yasmin rows, then Dammam and Narjis, then the rest of Yasmin.
  const all = useMemo<Cert[]>(() => (issued ? [...YASMIN.slice(0, 5), ...OLDER, ...YASMIN.slice(5)] : OLDER), [issued, YASMIN, OLDER])
  const selectedId = params.get("cert") ?? YASMIN[0].id
  const selected = YASMIN.find((c) => c.id === selectedId) ?? OLDER.find((c) => c.id === selectedId) ?? YASMIN[0]
  const pending = !issued && selected.incident === YASMIN[0].incident

  const rows = useMemo(() => {
    const term = q.trim().toUpperCase()
    return all.filter((c) => {
      if (tab === "today" && !c.today) return false
      if (tab === "checked" && c.checks === 0) return false
      if (incident !== "all" && c.incident !== incident) return false
      if (term && !c.id.includes(term) && !c.fullId.includes(term) && !c.phone.replace(/\D/g, "").endsWith(term)) return false
      return true
    })
  }, [all, tab, q, incident])

  const todayTotal = (issued ? 45 : 0) + DAMMAM_TODAY
  const total30 = ISSUED_30D_BEFORE + (issued ? 45 : 0)
  const filtered = q.trim() !== "" || incident !== "all"
  const total = filtered || tab === "checked" ? rows.length : tab === "today" ? todayTotal : total30
  const pages = Math.max(1, Math.ceil(total / PAGE))
  const loaded = Math.max(1, Math.ceil(rows.length / PAGE))
  const current = Math.min(page, loaded)
  const visible = rows.slice((current - 1) * PAGE, current * PAGE)

  const select = (id: string) => setParams({ cert: id }, { replace: true })
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  const exportCsv = () =>
    download(
      "mizan-certificates.csv",
      toCsv([
        ["certificate", "line", "incident", "area", "duration", "issued", "verifications", "status", "verify_url"],
        ...rows.map((c) => [c.fullId, c.phone, c.incident, c.place, c.duration, c.issued, c.checks, "سارية", verifyUrl(c)]),
      ]),
    )

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl(selected))
      toast.success("نُسخ رابط التحقق.")
    } catch {
      toast.error("تعذّر النسخ. انسخ الرابط من صفحة التحقق.")
    }
  }

  return (
    <>
      <PageHeader
        icon={FileBadge}
        title="الشهادات"
        description="شهادة انقطاع موثقة لكل خط متأثر. أي جهة تمسح الرمز فتتحقق منها على موقع المشغّل."
        actions={
          <Button variant="outline" className="rounded-lg bg-card" onClick={exportCsv}>
            <Download />
            تصدير القائمة
          </Button>
        }
      />

      <StatStrip
        items={[
          { icon: FileBadge, label: "شهادات صادرة", value: fmt(total30), footer: "آخر 30 يومًا" },
          {
            icon: CalendarDays,
            label: "صدرت اليوم",
            value: fmt(todayTotal),
            footer: issued ? "45 الياسمين · 38 الدمام" : "38 الدمام · الياسمين عند عودة الخدمة",
          },
          { icon: ScanLine, label: "عمليات تحقق", value: fmt(issued ? 318 : 317), footer: "مسح لرمز QR" },
          { icon: ShieldAlert, label: "محاولات غير صالحة", value: fmt(2), footer: "رمز لا يطابق أي شهادة" },
        ]}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_426px]">
        <Card className="gap-0 rounded-xl py-0">
          <div className="flex flex-wrap items-center gap-2 p-4">
            <Tabs value={tab} onValueChange={(v) => reset(setTab)(v as Tab)}>
              <TabsList className="h-10 rounded-lg">
                <TabsTrigger value="all" className="rounded-md px-3">
                  الكل
                </TabsTrigger>
                <TabsTrigger value="today" className="rounded-md px-3">
                  اليوم <span className="text-muted-foreground">{fmt(todayTotal)}</span>
                </TabsTrigger>
                <TabsTrigger value="checked" className="rounded-md px-3">
                  تم التحقق منها
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <span className="flex-1" />
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => reset(setQ)(e.target.value)}
                placeholder="رقم الشهادة أو آخر 4 أرقام"
                className="h-10 rounded-lg bg-card ps-9"
                aria-label="رقم الشهادة أو آخر أربعة أرقام"
              />
            </div>
            <Select value={incident} onValueChange={reset(setIncident)}>
              <SelectTrigger className="h-10! min-w-36 rounded-lg bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأعطال</SelectItem>
                {INCIDENT_FILTERS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {["رقم الشهادة", "الخط", "العطل", "المدة", "صدرت", "تحقق", "الحالة", ""].map((h, i) => (
                  <TableHead key={i} className="h-11 px-3 text-muted-foreground first:ps-4 last:pe-4">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((c) => {
                const active = c.id === selected.id
                return (
                  <TableRow key={c.id} data-state={active ? "selected" : undefined} className="h-[63px]">
                    <TableCell className="ps-4 pe-3">
                      <span className="flex items-center gap-2">
                        <span aria-hidden className={cn("size-1.5 rounded-full", active ? "bg-primary" : "bg-transparent")} />
                        <Ltr className={cn("font-bold", active && "text-primary")}>{c.id}</Ltr>
                      </span>
                    </TableCell>
                    <TableCell className="px-3">
                      <Ltr>{c.phone}</Ltr>
                    </TableCell>
                    <TableCell className="px-3">
                      <div className="flex flex-col">
                        <Ltr className="self-start">{c.incident}</Ltr>
                        <span className="text-xs text-muted-foreground">{c.place}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3">{c.duration}</TableCell>
                    <TableCell className="px-3">{c.issued}</TableCell>
                    <TableCell className="px-3">
                      <span className="flex items-center gap-1.5">
                        <ScanLine className="size-4 text-muted-foreground" />
                        {fmt(c.checks)}
                      </span>
                    </TableCell>
                    <TableCell className="px-3">
                      <Pill tone="success" dot>
                        سارية
                      </Pill>
                    </TableCell>
                    <TableCell className="pe-4 ps-3">
                      <Button variant="ghost" size="icon-sm" aria-label="معاينة الشهادة" onClick={() => select(c.id)}>
                        <Eye />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                    لا شهادات تطابق البحث.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <Pager
            summary={
              visible.length
                ? `عرض ${fmt((current - 1) * PAGE + 1)}–${fmt((current - 1) * PAGE + visible.length)} من ${fmt(total)} شهادة`
                : "لا نتائج"
            }
            page={current}
            pages={pages}
            loaded={loaded}
            onPage={setPage}
          />
        </Card>

        <Section title="معاينة الشهادة" description="تصدر لصاحب الخط فقط" contentClassName="flex flex-col gap-3">
          {pending ? (
            <CertificatePending cert={selected} />
          ) : (
            <>
              <CertificateDoc cert={selected} />
              <div className="grid grid-cols-2 gap-2">
                <Button
                  className="rounded-lg"
                  onClick={() => toast.info("ملف PDF الموقّع يصدر من نظام المشغّل. في المحاكاة امسح الرمز لفتح صفحة التحقق.")}
                >
                  <Download />
                  تنزيل PDF
                </Button>
                <Button variant="outline" className="rounded-lg bg-card" onClick={copyLink}>
                  <Copy />
                  نسخ رابط التحقق
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <Link to={`/verify/${selected.fullId}`} className="flex items-center gap-1 font-semibold text-primary hover:underline">
                  <ExternalLink className="size-3.5" />
                  صفحة التحقق العامة
                </Link>
                <span className="text-muted-foreground">
                  {selected.checks === 0
                    ? "لم يُتحقق منها بعد"
                    : selected.checks === 1
                      ? `تحقق واحد · ${selected.issued}`
                      : `${fmt(selected.checks)} عمليات تحقق`}
                </span>
              </div>
            </>
          )}
        </Section>
      </div>
    </>
  )
}
