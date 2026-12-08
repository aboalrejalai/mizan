import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  BellRing,
  Check,
  Clock,
  Download,
  FileBadge,
  Lock,
  Mail,
  MessageSquare,
  RadioTower,
  ReceiptText,
  Repeat2,
  Scale,
  Search,
  Smartphone,
  TriangleAlert,
  Wallet,
} from "lucide-react"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { INCIDENT, fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { toCsv } from "@/app/operator/export/csv"
import { CHANNEL_LABEL, KIND_LABEL, LINES, untilText, type Channel, type Line } from "@/features/ops/lines-data"
import { minutesCount, useHero, type Hero } from "@/features/incident/data"
import { Ltr, Pager, Pill, StatStrip, download } from "@/features/ops/shared"

const PAGE = 10
type Filter = "all" | "postpaid" | "prepaid" | "repeat"

const CHANNEL_ICON: Record<Channel, typeof Mail> = { app: Smartphone, email: Mail, sms: MessageSquare }

export default function LinesPage() {
  const { step } = useStory()
  const hero = useHero()
  const [filter, setFilter] = useState<Filter>("all")
  const [q, setQ] = useState("")
  const [tower, setTower] = useState("all")
  const [channel, setChannel] = useState("all")
  const [page, setPage] = useState(1)

  const settled = step >= 6
  const repeatCount = LINES.filter((l) => l.repeats > 1).length

  const rows = useMemo(
    () =>
      LINES.filter((l) => {
        if (filter === "repeat" ? l.repeats === 1 : filter !== "all" && l.kind !== filter) return false
        if (tower !== "all" && l.tower !== tower) return false
        if (channel !== "all" && l.channel !== channel) return false
        if (q.trim() && !l.phone.replace(/\D/g, "").endsWith(q.trim())) return false
        return true
      }),
    [filter, q, tower, channel],
  )
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const current = Math.min(page, pages)
  const visible = rows.slice((current - 1) * PAGE, current * PAGE)
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v)
    setPage(1)
  }

  const exportCsv = () => {
    download(
      `mizan-lines-${INCIDENT.id}.csv`,
      toCsv([
        ["line", "type", "plan", "tower", "notified_by", "entitlement", "booked", "outages_30d", "certificate"],
        ...rows.map((l) => [
          l.phone,
          KIND_LABEL[l.kind],
          l.plan,
          l.tower,
          CHANNEL_LABEL[l.channel],
          step >= 5 ? (l.kind === "postpaid" ? `${hero.duration} غير محتسبة` : `تمديد ${hero.duration}`) : "جارٍ",
          settled ? (l.kind === "postpaid" ? `فاتورة ${hero.month}` : untilText(l, hero)) : "",
          l.repeats,
          step >= 7 ? l.cert : "",
        ]),
      ]),
    )
  }

  return (
    <>
      <PageHeader
        icon={Smartphone}
        title="الخطوط المتأثرة"
        description="حالة لكل خط: ما وصله، وما استحقه، وهل تكرر عليه الانقطاع."
        actions={
          <>
            <Select defaultValue={INCIDENT.id}>
              <SelectTrigger className="h-9 min-w-60 rounded-lg bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={INCIDENT.id}>
                  <TriangleAlert />
                  <Ltr>{INCIDENT.id}</Ltr> · {INCIDENT.place}
                </SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="rounded-lg bg-card" onClick={exportCsv} disabled={step < 2}>
              <Download />
              تصدير
            </Button>
          </>
        }
      />

      <StatStrip
        items={[
          { icon: Smartphone, label: "الخطوط المتأثرة", value: fmt(step >= 2 ? INCIDENT.lines : 0), footer: `في عطل ${INCIDENT.place}` },
          {
            icon: ReceiptText,
            label: "مفوتر",
            value: fmt(step >= 2 ? INCIDENT.postpaid : 0),
            footer: settled ? `${minutesCount(INCIDENT.postpaid * hero.mins)} لم تُحتسب` : "تُحتسب المدة عند عودة الخدمة",
          },
          {
            icon: Wallet,
            label: "مسبق الدفع",
            value: fmt(step >= 2 ? INCIDENT.prepaid : 0),
            footer: settled ? `${minutesCount(INCIDENT.prepaid * hero.mins)} تمديد صلاحية` : "الصلاحية مجمّدة أثناء العطل",
          },
          {
            icon: Scale,
            label: "أُدّي حقها",
            value: `${fmt(settled ? INCIDENT.lines : 0)} من ${fmt(INCIDENT.lines)}`,
            footer: settled ? "تلقائيًا، دون شكوى" : "تُقيَّد تلقائيًا عند عودة الخدمة",
          },
          { icon: Repeat2, label: "تكرر عليها الانقطاع", value: fmt(step >= 2 ? repeatCount : 0), footer: "خلال 30 يومًا" },
        ]}
      />

      {step < 2 ? (
        <Card className="rounded-xl">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <RadioTower />
              </EmptyMedia>
              <EmptyTitle>{step === 0 ? "لا خطوط متأثرة الآن" : "جارٍ تحديد الخطوط المتأثرة"}</EmptyTitle>
              <EmptyDescription>
                {step === 0
                  ? "الشبكة تعمل بشكل طبيعي. تظهر الخطوط هنا لحظة رصد عطل."
                  : "رُصد توقف ثلاثة مواقع خلوية. ميزان يحدد الخطوط المخدومة منها ويفتح حالة لكل خط."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs value={filter} onValueChange={(v) => reset(setFilter)(v as Filter)}>
              <TabsList className="h-10 rounded-lg">
                {(
                  [
                    ["all", "الكل", INCIDENT.lines],
                    ["postpaid", "مفوتر", INCIDENT.postpaid],
                    ["prepaid", "مسبق الدفع", INCIDENT.prepaid],
                    ["repeat", "متكرر", repeatCount],
                  ] as const
                ).map(([v, label, n]) => (
                  <TabsTrigger key={v} value={v} className="rounded-md px-3">
                    {label} <span className="text-muted-foreground">{fmt(n)}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <span className="flex-1" />
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => reset(setQ)(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="ابحث بآخر 4 أرقام"
                inputMode="numeric"
                className="h-10 rounded-lg bg-card ps-9"
                aria-label="ابحث بآخر أربعة أرقام"
              />
            </div>
            <Select value={tower} onValueChange={reset(setTower)}>
              <SelectTrigger className="h-10! min-w-36 rounded-lg bg-card">
                <RadioTower />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأبراج</SelectItem>
                {INCIDENT.towers.map((t) => (
                  <SelectItem key={t.code} value={t.code}>
                    <Ltr>{t.code}</Ltr>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={channel} onValueChange={reset(setChannel)}>
              <SelectTrigger className="h-10! min-w-40 rounded-lg bg-card">
                <BellRing />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل قنوات الإبلاغ</SelectItem>
                {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => (
                  <SelectItem key={c} value={c}>
                    {CHANNEL_LABEL[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Card className="gap-0 rounded-xl py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {["الخط", "النوع", "الباقة", "البرج", "الإبلاغ", "الاستحقاق", "القيد", "التكرار", "الشهادة"].map((h) => (
                    <TableHead key={h} className="h-12 px-3 text-muted-foreground first:ps-4 last:pe-4">
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((l) => (
                  <LineRow key={l.cert} line={l} hero={hero} />
                ))}
                {visible.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="py-10 text-center text-muted-foreground">
                      لا خطوط تطابق البحث.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <Pager
              summary={
                rows.length
                  ? `عرض ${fmt((current - 1) * PAGE + 1)}–${fmt((current - 1) * PAGE + visible.length)} من ${fmt(rows.length)} خطًا`
                  : "لا نتائج"
              }
              page={current}
              pages={pages}
              onPage={setPage}
            />
          </Card>
        </>
      )}

      <Alert className="rounded-xl bg-muted/40 px-5 py-4">
        <Lock />
        <AlertTitle className="font-semibold">الأرقام مقنّعة</AlertTitle>
        <AlertDescription>
          تظهر آخر أربعة أرقام فقط. كشف الرقم كاملًا يتطلب صلاحية «دعم العملاء» ويُسجَّل في سجل التدقيق.
        </AlertDescription>
      </Alert>
    </>
  )
}

function LineRow({ line: l, hero }: { line: Line; hero: Hero }) {
  const step = hero.step
  const ChannelIcon = CHANNEL_ICON[l.channel]
  const postpaid = l.kind === "postpaid"
  const cell = "px-3 py-3 first:ps-4 last:pe-4"
  return (
    <TableRow className="h-16">
      <TableCell className={cell}>
        <Ltr className="font-semibold">{l.phone}</Ltr>
      </TableCell>
      <TableCell className={cell}>
        {postpaid ? (
          <Pill tone="muted" icon={ReceiptText} className="bg-card">
            مفوتر
          </Pill>
        ) : (
          <Pill tone="info" icon={Wallet}>
            مسبق الدفع
          </Pill>
        )}
      </TableCell>
      <TableCell className={cell}>{l.plan}</TableCell>
      <TableCell className={cell}>
        <Ltr>{l.tower}</Ltr>
      </TableCell>
      <TableCell className={cell}>
        {step < 3 ? (
          <span className="text-muted-foreground">لم يُبلَّغ بعد</span>
        ) : (
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5">
              <ChannelIcon className="size-4 text-muted-foreground" />
              {CHANNEL_LABEL[l.channel]}
            </span>
            <span className="text-xs text-muted-foreground">
              {l.channel !== "sms" ? hero.at(3) : step >= 5 ? hero.restoredAt : "بانتظار العودة"}
            </span>
          </div>
        )}
      </TableCell>
      <TableCell className={cell}>
        {step >= 5 ? (
          <span className="font-semibold">{postpaid ? `${hero.duration} غير محتسبة` : `تمديد ${hero.duration}`}</span>
        ) : postpaid ? (
          <span className="text-muted-foreground">الانقطاع جارٍ · {hero.short}</span>
        ) : (
          <span className="text-info">الصلاحية مجمّدة</span>
        )}
      </TableCell>
      <TableCell className={cell}>
        {step >= 6 ? (
          <span className="flex items-center gap-1.5 text-success">
            <Check className="size-4" />
            {postpaid ? `فاتورة ${hero.month}` : untilText(l, hero)}
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="size-4" />
            {step >= 5 ? "قيد المعالجة" : "عند عودة الخدمة"}
          </span>
        )}
      </TableCell>
      <TableCell className={cell}>
        {l.repeats === 1 ? (
          <span className="text-muted-foreground">مرة واحدة</span>
        ) : l.repeats === 2 ? (
          <Pill tone="warning" icon={Repeat2}>
            انقطاعان · 30 يومًا
          </Pill>
        ) : (
          <Pill tone="destructive" icon={Repeat2}>
            3 انقطاعات · 30 يومًا
          </Pill>
        )}
      </TableCell>
      <TableCell className={cell}>
        {step >= 7 ? (
          <Link
            to={`/console/certificates?cert=${l.cert}`}
            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
          >
            <FileBadge className="size-4" />
            <Ltr>{l.cert}</Ltr>
          </Link>
        ) : (
          <span className="text-muted-foreground">تصدر عند العودة</span>
        )}
      </TableCell>
    </TableRow>
  )
}
