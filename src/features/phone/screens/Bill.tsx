import { Calculator, CalendarClock, ChevronLeft, CreditCard, Download, Info, Scale, Snowflake } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { billFigures, billPeriod, dayMonth, outageText, validity, type PhoneCustomer } from "../data"
import { INCIDENT } from "@/data/demo"
import { PLAN_SAR, shortDate } from "@/live/time"
import { BellLink, Chip, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

const demoOnly = () => toast("عرض تجريبي: لا يتم سداد أو تنزيل شيء.")

/** Board AppBill: this month's bill with the line «فترة انقطاع غير محتسبة · {المدة}», on the real clock. */
export function BillScreen({ customer }: { customer: PhoneCustomer }) {
  if (customer.prepaid) return <PrepaidBills />
  return <PostpaidBill customer={customer} />
}

function PostpaidBill({ customer }: { customer: PhoneCustomer }) {
  const { step, phase, times, now } = useStory()
  const credited = step >= 6
  const b = billFigures(credited, times.credit)
  const p = billPeriod(now)
  return (
    <>
      <TopBar
        back={{ to: "/app", label: "الرئيسية" }}
        title={`فاتورة ${p.month}`}
        action={
          <button
            type="button"
            aria-label="تنزيل الفاتورة"
            onClick={demoOnly}
            className="flex size-11 items-center justify-center rounded-full text-primary active:bg-muted"
          >
            <Download className="size-[22px]" aria-hidden />
          </button>
        }
      />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <PhoneCard className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] leading-[18px] text-muted-foreground">المبلغ المستحق</span>
            <span className="inline-flex h-[22px] items-center gap-1 rounded-full border bg-muted/60 px-2 text-xs font-medium text-label">
              <CalendarClock className="size-3" aria-hidden />
              تستحق {p.due}
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-[40px] leading-[48px] font-bold">{fmt(b.total, 2)}</span>
            <span className="text-[15px] text-muted-foreground">ر.س</span>
          </div>
          <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
            {customer.plan} · <Ltr>{customer.line}</Ltr> · 1–{p.lastDay} {p.month} {p.year}
          </p>
        </PhoneCard>

        <PhoneCard className="px-4 py-3">
          <h2 className="pb-1 text-[13px] leading-[18px] font-semibold text-muted-foreground">تفاصيل الفاتورة</h2>
          <Line label="الاشتراك الشهري" sub={customer.plan} value={fmt(b.plan, 2)} />
          {credited ? (
            <div className="my-1.5 rounded-xl border border-(--status-success-border) bg-(--status-success-bg) px-3 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[15px] leading-[22px] font-semibold text-primary-active">
                  <Scale className="size-4 shrink-0" aria-hidden />
                  فترة انقطاع غير محتسبة · {outageText(times)}
                </span>
                <span className="font-semibold whitespace-nowrap text-primary-active tabular-nums">{fmt(b.credit, 2)} −</span>
              </div>
              <p className="ms-[22px] text-xs leading-4 text-primary-active/70">
                {dayMonth(times.start)}، {times.detect} – {times.restoredAt} · {INCIDENT.place}
              </p>
            </div>
          ) : step >= 1 ? (
            <div className="my-1.5 flex items-start gap-2 rounded-xl bg-(--status-info-bg) px-3 py-2.5 text-[13px] leading-[19px] text-label">
              <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
              <span>
                {phase === "restored"
                  ? `عادت الخدمة بعد ${outageText(times)}. يظهر هنا خصم ${fmt(times.credit, 2)} ر.س تلقائيًا خلال دقائق.`
                  : `انقطاع قائم في حيّك منذ ${times.detect}. لن نحتسب مدته، ويظهر خصمها هنا تلقائيًا عند عودة الخدمة.`}
              </span>
            </div>
          ) : null}
          <Line label="المجموع قبل الضريبة" value={fmt(b.sub, 2)} />
          <Line label="ضريبة القيمة المضافة 15%" value={fmt(b.vat, 2)} />
          <div className="flex items-center justify-between pt-3 pb-1 text-base font-bold">
            <span>الإجمالي</span>
            <span className="tabular-nums">{fmt(b.total, 2)} ر.س</span>
          </div>
        </PhoneCard>

        {credited ? (
          <PhoneCard className="flex-row gap-3 p-4">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-muted text-label">
              <Calculator className="size-[18px]" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] leading-[22px] font-semibold">كيف حُسب الخصم؟</p>
              <p className="text-[13px] leading-[19px] text-muted-foreground">
                {fmt(PLAN_SAR)} ر.س ÷ {fmt(30 * 24 * 60)} دقيقة في الشهر × مدة الانقطاع ({outageText(times)}) ={" "}
                {fmt(times.credit, 2)} ر.س. قُيّد تلقائيًا بعد عودة الخدمة.
              </p>
              {step >= 7 ? (
                <Link to="/app/certificate" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  شهادة الانقطاع
                  <ChevronLeft className="size-4" aria-hidden />
                </Link>
              ) : null}
            </div>
          </PhoneCard>
        ) : null}

        <Button onClick={demoOnly} className="h-[50px] w-full rounded-[14px] text-base font-semibold">
          <CreditCard className="size-5" aria-hidden />
          سداد الفاتورة
        </Button>
      </main>
    </>
  )
}

function Line({ label, sub, value }: { label: string; sub?: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-muted py-2.5">
      <span>
        <span className="block text-[15px] leading-[22px]">{label}</span>
        {sub ? <span className="block text-xs leading-4 text-muted-foreground">{sub}</span> : null}
      </span>
      <span className="text-[15px] font-semibold tabular-nums">{value}</span>
    </div>
  )
}

/** Prepaid lines have no bill: the tab shows the plan's renewals and the validity extension. */
function PrepaidBills() {
  const { step, times, live, now } = useStory()
  const v = validity(live.at, now)
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="المدفوعات" sub="مسبق الدفع · لا تصلك فواتير شهرية" />
        <PhoneCard className="px-4">
          <h2 className="pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-muted-foreground">سجل باقتك</h2>
          <ul>
            {step >= 6 ? (
              <ListRow
                icon={<Snowflake aria-hidden />}
                title={`تمديد الصلاحية · ${outageText(times)}`}
                sub={`${dayMonth(times.start)} · مدة الانقطاع، دون طلب منك`}
                trailing={<Chip tone="success">مجانًا</Chip>}
              />
            ) : null}
            <ListRow tone="muted" icon={<CreditCard aria-hidden />} title="تجديد باقة 30 يومًا · 20 جيجا" sub={shortDate(v.began)} last />
          </ul>
        </PhoneCard>
        <Button asChild variant="outline" className="h-[50px] w-full rounded-[14px] bg-card text-base font-semibold">
          <Link to="/app">عرض باقتي</Link>
        </Button>
      </main>
    </>
  )
}
