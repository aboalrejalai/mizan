import { useState } from "react"
import { FileBadge, History, Landmark, ListChecks, ReceiptText, Scale, SlidersHorizontal, Timer, Wallet } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/shell/page-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { fmt } from "@/data/demo"
import { CAUSES, CURRENT, INITIAL_DRAFT, diff, type Rule } from "@/features/ops/rules-model"
import { Pill, Section, SettingRow } from "@/features/ops/shared"
import { Slider } from "@/features/ops/Slider"
import { WhatIf } from "@/features/ops/WhatIf"

const SEG =
  "h-10 px-4 first:rounded-s-lg! last:rounded-e-lg! data-[state=on]:bg-primary/10 data-[state=on]:font-bold data-[state=on]:text-primary"

type Version = { n: number; title: string; meta: string; status?: "live" | "pending" }

const VERSIONS: Version[] = [
  { n: 3, title: "شمول قطع كيبل الطرف الثالث", meta: "١ ديسمبر ٢٠٢٦ · سارة القحطاني، واعتمدتها نوف الشمري", status: "live" },
  { n: 2, title: "الحد الأدنى من ٦٠ إلى ٣٠ دقيقة", meta: "١ نوفمبر ٢٠٢٦ · سارة القحطاني، واعتمدتها نوف الشمري" },
  { n: 1, title: "القاعدة الأولى مع بدء التجربة", meta: "١ أكتوبر ٢٠٢٦ · فيصل العنزي" },
]

export default function RulesPage() {
  const [draft, setDraft] = useState<Rule>(INITIAL_DRAFT)
  const [pending, setPending] = useState<Version | null>(null)
  const set = <K extends keyof Rule>(k: K, v: Rule[K]) => {
    setDraft((d) => ({ ...d, [k]: v }))
    setPending(null)
  }

  const approve = () => {
    const changes = diff(CURRENT, draft)
    setPending({
      n: 4,
      title: changes.map((c) => `${c.label}: ${c.change}`).join(" · "),
      meta: "اليوم · سارة القحطاني، بانتظار موافقة نوف الشمري",
      status: "pending",
    })
    toast.success("أُرسلت المسودة إلى الامتثال للموافقة الثانية، وسُجّل الطلب في السجل.")
  }

  const versions = pending ? [pending, ...VERSIONS] : VERSIONS

  return (
    <>
      <PageHeader
        icon={SlidersHorizontal}
        title="قواعد الاستحقاق"
        description="أنت تختار القاعدة، وميزان يطبّقها على كل خط ويوثّق ذلك."
        actions={
          <>
            <Pill tone="success" dot>
              الإصدار ٣ · سارٍ منذ ١ ديسمبر
            </Pill>
            <Button
              variant="outline"
              className="rounded-lg bg-card"
              onClick={() => document.getElementById("versions")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              <History />
              سجل الإصدارات
            </Button>
          </>
        }
      />

      <Alert className="rounded-xl border-info/30 bg-info/10 px-5 py-4">
        <Landmark className="text-info" />
        <AlertTitle className="font-semibold text-info">الأساس النظامي</AlertTitle>
        <AlertDescription className="text-foreground/80">
          البند ١٤-١: لا تُحتسب رسوم خلال فترة العطل. البند ٢٩-٢: تسوية المقابل المالي عند الانقطاع. التنظيمات لا تحدد معادلة
          ولا حدًّا أدنى للمدة، فالقاعدة قرار المشغّل.
        </AlertDescription>
      </Alert>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_392px]">
        <div className="flex flex-col gap-4">
          <Section icon={Timer} title="متى يستحق الخط" description="شرط المدة وطريقة حسابها" contentClassName="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <Label className="font-semibold">الحد الأدنى لمدة الانقطاع</Label>
              <div className="flex items-center gap-6">
                <div className="flex-1">
                  <Slider
                    dir="rtl"
                    min={0}
                    max={120}
                    step={5}
                    value={[draft.min]}
                    onValueChange={([v]) => set("min", v)}
                    aria-label="الحد الأدنى لمدة الانقطاع"
                  />
                  <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                    <span>بلا حد</span>
                    <span>٣٠</span>
                    <span>٦٠</span>
                    <span>٩٠</span>
                    <span>١٢٠ دقيقة</span>
                  </div>
                </div>
                <span className="mb-6 flex h-10 min-w-26 items-center justify-center gap-1 rounded-lg border px-4 font-bold">
                  {draft.min === 0 ? "بلا حد" : fmt(draft.min)}
                  {draft.min > 0 && <span className="font-normal text-muted-foreground">دقيقة</span>}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">الانقطاع الأقصر يُبلَّغ عنه ولا يُقيَّد له استحقاق.</p>
            </div>

            <div className="flex flex-col gap-3">
              <Label className="font-semibold">طريقة احتساب المدة</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={0}
                value={draft.method}
                onValueChange={(v) => v && set("method", v as Rule["method"])}
                aria-label="طريقة احتساب المدة"
              >
                <ToggleGroupItem value="minute" className={SEG}>
                  بالدقيقة
                </ToggleGroupItem>
                <ToggleGroupItem value="hour" className={SEG}>
                  بالساعة، تقريب للأعلى
                </ToggleGroupItem>
                <ToggleGroupItem value="day" className={SEG}>
                  باليوم
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            <Separator />

            <SettingRow
              title="عدّاد التكرار"
              hint="إذا تكرر الانقطاع على الخط خلال ٣٠ يومًا تُجمع المدد ولو كانت كلٌّ منها دون الحد الأدنى."
            >
              <Switch checked={draft.repeat} onCheckedChange={(v) => set("repeat", v)} aria-label="عدّاد التكرار" />
            </SettingRow>
          </Section>

          <Section
            icon={ListChecks}
            title="الأسباب المشمولة"
            description="شمول السبب قرارك. ميزان ينفّذ ما تقرره ويوثّقه."
            contentClassName="flex flex-col gap-2"
          >
            {CAUSES.map((c) => {
              const Icon = c.icon
              const on = draft.causes[c.id]
              return (
                <label
                  key={c.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:bg-muted/40",
                    !on && "bg-muted/40",
                  )}
                >
                  <Checkbox
                    checked={on}
                    onCheckedChange={(v) => set("causes", { ...draft.causes, [c.id]: v === true })}
                  />
                  <Icon className="size-4 text-muted-foreground" />
                  <span className={cn("font-semibold", !on && "font-normal")}>{c.label}</span>
                  {c.contract && <Pill tone="warning">تستثنيه العقود عادةً</Pill>}
                  <span className="ms-auto text-xs text-muted-foreground">
                    {c.incidents === 1 ? "عطل واحد" : c.incidents <= 10 ? `${fmt(c.incidents)} أعطال` : `${fmt(c.incidents)} عطلًا`}
                  </span>
                </label>
              )
            })}
          </Section>

          <Section icon={Scale} title="المعالجة حسب نوع الخط" description="ما يُقيَّد تلقائيًا عند عودة الخدمة">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4">
                <span className="flex items-center gap-2 font-bold">
                  <ReceiptText className="size-4 text-primary" />
                  الخطوط المفوترة
                </span>
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold">المعالجة</Label>
                  <Select value={draft.billed} onValueChange={(v) => set("billed", v as Rule["billed"])}>
                    <SelectTrigger className="h-10! w-full rounded-lg bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="exclude">عدم احتساب مدة الانقطاع</SelectItem>
                      <SelectItem value="credit">رصيد في الفاتورة بقيمة المدة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <SettingRow title="سطر في الفاتورة" hint="«فترة انقطاع غير محتسبة» مع المدة.">
                  <Switch checked={draft.billLine} onCheckedChange={(v) => set("billLine", v)} aria-label="سطر في الفاتورة" />
                </SettingRow>
              </div>
              <div className="flex flex-col gap-4 rounded-lg border bg-muted/30 p-4">
                <span className="flex items-center gap-2 font-bold">
                  <Wallet className="size-4 text-primary" />
                  خطوط مسبق الدفع
                </span>
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold">المعالجة</Label>
                  <Select value={draft.prepaid} onValueChange={(v) => set("prepaid", v)}>
                    <SelectTrigger className="h-10! w-full rounded-lg bg-card">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="freeze-extend">تجميد الصلاحية ثم تمديدها</SelectItem>
                      <SelectItem value="extend">تمديد الصلاحية بعد العودة فقط</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label className="font-semibold">مقدار التمديد</Label>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    spacing={0}
                    value={draft.extension}
                    onValueChange={(v) => v && set("extension", v as Rule["extension"])}
                    aria-label="مقدار التمديد"
                  >
                    <ToggleGroupItem value="duration" className={SEG}>
                      بمدة الانقطاع
                    </ToggleGroupItem>
                    <ToggleGroupItem value="day" className={SEG}>
                      لأقرب يوم كامل
                    </ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
            </div>
          </Section>

          <Section icon={FileBadge} title="الشهادة" contentClassName="flex flex-col gap-5">
            <SettingRow title="شهادة انقطاع لكل خط مستحق" hint="تصدر تلقائيًا مع رسالة العودة، برمز QR وصفحة تحقق.">
              <Switch checked={draft.certAuto} onCheckedChange={(v) => set("certAuto", v)} aria-label="شهادة انقطاع لكل خط مستحق" />
            </SettingRow>
            <SettingRow
              title="شهادة عند الطلب للانقطاع دون الحد الأدنى"
              hint="العميل يطلبها من التطبيق. لا يترتب عليها استحقاق."
            >
              <Switch
                checked={draft.certOnDemand}
                onCheckedChange={(v) => set("certOnDemand", v)}
                aria-label="شهادة عند الطلب للانقطاع دون الحد الأدنى"
              />
            </SettingRow>
          </Section>
        </div>

        <div className="flex flex-col gap-4">
          <WhatIf
            current={CURRENT}
            draft={draft}
            submitted={pending !== null}
            onApprove={approve}
            onUndo={() => {
              setDraft(CURRENT)
              setPending(null)
            }}
          />

          <Section id="versions" icon={History} title="سجل الإصدارات" description="كل تغيير باسم صاحبه ومن اعتمده" className="scroll-mt-20">
            <ul className="flex flex-col divide-y">
              {versions.map((v) => (
                <li key={v.n} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted font-bold">{fmt(v.n)}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-bold">{v.title}</span>
                      {v.status === "live" && (
                        <Pill tone="success" dot>
                          سارية
                        </Pill>
                      )}
                      {v.status === "pending" && (
                        <Pill tone="warning" dot>
                          بانتظار الاعتماد
                        </Pill>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">{v.meta}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </>
  )
}
