import { CircleCheck, Database, Phone, ReceiptText, Snowflake, TriangleAlert, Wifi } from "lucide-react"
import { Link } from "react-router-dom"
import { Progress } from "@/components/ui/progress"
import { INCIDENT, fmt } from "@/data/demo"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { ETA_LONG, billFigures, elapsed, validity, type PhoneCustomer } from "../data"
import { AlertLink, BellLink, Chip, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

/** Home tab. Prepaid lines get board AppFrozen («باقتي», validity frozen); postpaid lines the same frame for their plan. */
export function HomeScreen({ customer }: { customer: PhoneCustomer }) {
  const { phase } = useStory()
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="باقتي" sub={`${customer.label} · ${customer.name}`} />
        {phase === "live" ? (
          <AlertLink to="/app/service" tone="error" icon={<TriangleAlert aria-hidden />}>
            عطل في حيّك · العودة المتوقعة {ETA_LONG}
          </AlertLink>
        ) : phase === "restored" ? (
          <AlertLink to="/app/restored" tone="success" icon={<CircleCheck aria-hidden />}>
            {customer.prepaid ? "عادت الخدمة · مددنا صلاحية باقتك ٤ ساعات" : "عادت الخدمة · لم نحتسب عليك ٤ ساعات"}
          </AlertLink>
        ) : (
          <AlertLink to="/app/service" tone="success" icon={<Wifi aria-hidden />}>
            الخدمة تعمل بشكل طبيعي في {INCIDENT.place}
          </AlertLink>
        )}
        {customer.prepaid ? <PrepaidCards /> : <PostpaidCards customer={customer} />}
      </main>
    </>
  )
}

/* ---------- Prepaid: board AppFrozen ---------- */

function PrepaidCards() {
  const { step, phase } = useStory()
  const v = validity(step)
  const frozen = phase === "live"
  return (
    <>
      <PhoneCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[18px] text-muted-foreground">الصلاحية المتبقية</span>
          {frozen ? (
            <Chip tone="info">
              <Snowflake aria-hidden />
              مجمّدة منذ ٩:٠٠ ص
            </Chip>
          ) : phase === "restored" ? (
            <Chip tone="success">
              <CircleCheck aria-hidden />
              مُدّدت ٤ ساعات
            </Chip>
          ) : null}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-[40px] leading-[48px] font-bold">{fmt(v.d)}</span>
          <span className="text-[15px] text-muted-foreground">يومًا</span>
          <span className="ms-1.5 text-[40px] leading-[48px] font-bold">{fmt(v.h)}</span>
          <span className="text-[15px] text-muted-foreground">ساعات</span>
          <span className="ms-1.5 text-[40px] leading-[48px] font-bold">{fmt(v.m)}</span>
          <span className="text-[15px] text-muted-foreground">دقيقة</span>
        </div>
        <p className="mt-0.5 text-sm leading-[21px] text-label">
          {frozen
            ? "العدّاد متوقف عند هذه القيمة منذ انقطعت الخدمة، ويعود حين تعود."
            : phase === "restored"
              ? "عاد العدّاد مع عودة الخدمة، وأُضيفت مدة الانقطاع إلى آخر باقتك."
              : "تُحسب الصلاحية بالدقيقة، وتتوقف تلقائيًا إن انقطعت الخدمة."}
        </p>
        <div aria-hidden className="mt-3.5 flex h-2.5 overflow-hidden rounded-full bg-muted">
          <span className="w-[49%] bg-(--gray-300)" />
          {frozen ? (
            <span className="w-[5%] bg-[repeating-linear-gradient(135deg,var(--info)_0_4px,color-mix(in_srgb,var(--info)_45%,var(--card))_4px_8px)]" />
          ) : (
            <span className="w-[5%] bg-(--sa-300)" />
          )}
          <span className="w-[46%] bg-(--sa-300)" />
        </div>
        <div className="mt-1.5 flex justify-between text-xs leading-4 text-muted-foreground">
          <span>بدأت ٢٢ نوفمبر</span>
          {frozen ? <span className="font-semibold text-info">مجمّدة الآن</span> : <span className="font-semibold text-primary">الآن</span>}
          <span>{phase === "restored" ? "تنتهي ٢٢ ديسمبر · ٦:٣٠ م" : "تنتهي ٢٢ ديسمبر"}</span>
        </div>
      </PhoneCard>

      {phase !== "before" ? (
        <section
          className={cn(
            "flex gap-3 rounded-2xl border px-4 py-3.5",
            frozen ? "border-(--status-info-border) bg-(--status-info-bg)" : "border-(--status-success-border) bg-(--status-success-bg)",
          )}
        >
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl text-primary-foreground",
              frozen ? "bg-info" : "bg-primary",
            )}
          >
            <Snowflake className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <span className={cn("block text-[15px] leading-[22px] font-semibold", frozen ? "text-info" : "text-primary-active")}>
              لا يضيع من باقتك شيء
            </span>
            <span className="block text-[13px] leading-[19px] text-label">
              {frozen ? (
                <>
                  كل دقيقة انقطاع تُضاف إلى آخر باقتك. توقف العدّاد{" "}
                  <b className="font-semibold text-foreground">{elapsed(step, true)}</b> حتى الآن.
                </>
              ) : (
                <>
                  أضفنا <b className="font-semibold text-foreground">٤ ساعات</b> إلى آخر باقتك، دون طلب منك.
                </>
              )}
            </span>
          </div>
        </section>
      ) : null}

      <PhoneCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">باقة ٣٠ يومًا · ٢٠ جيجا</span>
          <span className="text-[13px] text-muted-foreground">
            <Ltr>050 ••• 2208</Ltr>
          </span>
        </div>
        <ul className="mt-2">
          <ListRow tone="muted" icon={<Database aria-hidden />} title="البيانات" sub="بقي ١٢٫٤ من ٢٠ جيجا" trailing={<Usage value={62} />} />
          <ListRow tone="muted" icon={<Phone aria-hidden />} title="الدقائق" sub="بقي ٣٤٠ من ٥٠٠ دقيقة" trailing={<Usage value={68} />} last />
        </ul>
      </PhoneCard>
    </>
  )
}

function Usage({ value }: { value: number }) {
  return (
    <span className="w-[84px]">
      <Progress value={value} aria-label={`${fmt(value)}٪`} className="h-1.5" />
    </span>
  )
}

/* ---------- Postpaid ---------- */

function PostpaidCards({ customer }: { customer: PhoneCustomer }) {
  const { phase } = useStory()
  const b = billFigures(phase === "restored")
  return (
    <>
      <PhoneCard className="p-4">
        <Link to="/app/bill" className="block active:opacity-80">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] leading-[18px] text-muted-foreground">فاتورة ديسمبر</span>
            <span className="text-[13px] text-muted-foreground">تستحق ١ يناير</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-[40px] leading-[48px] font-bold">{fmt(b.total, 2)}</span>
            <span className="text-[15px] text-muted-foreground">ر.س</span>
          </div>
          <p className="mt-0.5 text-sm leading-[21px] text-label">
            {phase === "restored"
              ? "شملت خصم ٠٫٨٣ ر.س عن ٤ ساعات انقطاع، دون طلب منك."
              : phase === "live"
                ? "لا نحتسب عليك مدة الانقطاع: تُخصم تلقائيًا عند عودة الخدمة."
                : "اشتراك شهري ثابت، شامل ضريبة القيمة المضافة."}
          </p>
        </Link>
      </PhoneCard>

      <PhoneCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">باقة منزلية · {customer.plan}</span>
          <span className="text-[13px] text-muted-foreground">
            <Ltr>{customer.line}</Ltr>
          </span>
        </div>
        <ul className="mt-2">
          <ListRow tone="muted" icon={<Database aria-hidden />} title="البيانات" sub="بلا حدود · استهلكت ٢١٨ جيجا" />
          <ListRow tone="muted" icon={<Phone aria-hidden />} title="الدقائق" sub="بقي ٧٢٠ من ١٠٠٠ دقيقة" trailing={<Usage value={72} />} />
          <ListRow tone="muted" icon={<ReceiptText aria-hidden />} title="الفواتير" sub="عرض فاتورة ديسمبر وتفاصيلها" to="/app/bill" last />
        </ul>
      </PhoneCard>
    </>
  )
}
