import { Calculator, CalendarClock, ChevronLeft, CreditCard, Download, Info, Scale, Snowflake } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { billFigures, type PhoneCustomer } from "../data"
import { BellLink, Chip, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

const demoOnly = () => toast("عرض تجريبي: لا يتم سداد أو تنزيل شيء.")

/** Board AppBill: the December bill with the line «فترة انقطاع غير محتسبة · 4 ساعات». */
export function BillScreen({ customer }: { customer: PhoneCustomer }) {
  if (customer.prepaid) return <PrepaidBills />
  return <PostpaidBill customer={customer} />
}

function PostpaidBill({ customer }: { customer: PhoneCustomer }) {
  const { step, phase } = useStory()
  const credited = phase === "restored"
  const b = billFigures(credited)
  return (
    <>
      <TopBar
        back={{ to: "/app", label: "الرئيسية" }}
        title="فاتورة ديسمبر"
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
              تستحق 1 يناير
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-[40px] leading-[48px] font-bold">{fmt(b.total, 2)}</span>
            <span className="text-[15px] text-muted-foreground">ر.س</span>
          </div>
          <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
            {customer.plan} · <Ltr>{customer.line}</Ltr> · 1–31 ديسمبر 2026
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
                  فترة انقطاع غير محتسبة · 4 ساعات
                </span>
                <span className="font-semibold whitespace-nowrap text-primary-active tabular-nums">{fmt(b.credit, 2)} −</span>
              </div>
              <p className="ms-[22px] text-xs leading-4 text-primary-active/70">7 ديسمبر، 9:00 ص – 1:00 م · حي الياسمين</p>
            </div>
          ) : step >= 1 ? (
            <div className="my-1.5 flex items-start gap-2 rounded-xl bg-(--status-info-bg) px-3 py-2.5 text-[13px] leading-[19px] text-label">
              <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />
              <span>انقطاع قائم في حيّك منذ 9:00 ص. لن نحتسب مدته، ويظهر خصمها هنا تلقائيًا عند عودة الخدمة.</span>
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
                150 ر.س ÷ 720 ساعة في الشهر × 4 ساعات انقطاع = 0.83 ر.س. قُيّد تلقائيًا عند عودة الخدمة.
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
  const { phase } = useStory()
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="المدفوعات" sub="مسبق الدفع · لا تصلك فواتير شهرية" />
        <PhoneCard className="px-4">
          <h2 className="pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-muted-foreground">سجل باقتك</h2>
          <ul>
            {phase === "restored" ? (
              <ListRow
                icon={<Snowflake aria-hidden />}
                title="تمديد الصلاحية · 4 ساعات"
                sub="7 ديسمبر · مدة الانقطاع، دون طلب منك"
                trailing={<Chip tone="success">مجانًا</Chip>}
              />
            ) : null}
            <ListRow tone="muted" icon={<CreditCard aria-hidden />} title="تجديد باقة 30 يومًا · 20 جيجا" sub="22 نوفمبر 2026" last />
          </ul>
        </PhoneCard>
        <Button asChild variant="outline" className="h-[50px] w-full rounded-[14px] bg-card text-base font-semibold">
          <Link to="/app">عرض باقتي</Link>
        </Button>
      </main>
    </>
  )
}
