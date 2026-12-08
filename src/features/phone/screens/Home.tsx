import { CircleCheck, Database, Phone, ReceiptText, Snowflake, TriangleAlert, Wifi } from "lucide-react"
import { Link } from "react-router-dom"
import { Progress } from "@/components/ui/progress"
import { INCIDENT, fmt } from "@/data/demo"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { billFigures, billPeriod, countWord, dayMonth, elapsed, outageText, validity, type PhoneCustomer } from "../data"
import { hm } from "@/live/time"
import { AlertLink, BellLink, Chip, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

/** Home tab. Prepaid lines get board AppFrozen («باقتي», validity frozen); postpaid lines the same frame for their plan. */
export function HomeScreen({ customer }: { customer: PhoneCustomer }) {
  const { phase, times } = useStory()
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="باقتي" sub={`${customer.label} · ${customer.name}`} />
        {phase === "live" ? (
          <AlertLink to="/app/service" tone="error" icon={<TriangleAlert aria-hidden />}>
            عطل في حيّك · العودة المتوقعة {times.eta}
          </AlertLink>
        ) : phase === "restored" ? (
          <AlertLink to="/app/restored" tone="success" icon={<CircleCheck aria-hidden />}>
            {customer.prepaid
              ? `عادت الخدمة · مددنا صلاحية باقتك ${outageText(times, true)}`
              : `عادت الخدمة · لم نحتسب عليك ${outageText(times, true)}`}
          </AlertLink>
        ) : (
          <AlertLink to="/app/service" tone="success" icon={<Wifi aria-hidden />}>
            الخدمة تعمل بشكل طبيعي في {INCIDENT.place}
          </AlertLink>
        )}
        {customer.prepaid ? <PrepaidCards customer={customer} /> : <PostpaidCards customer={customer} />}
      </main>
    </>
  )
}

/* ---------- Prepaid: board AppFrozen ---------- */

function PrepaidCards({ customer }: { customer: PhoneCustomer }) {
  const { step, phase, times, live, now } = useStory()
  const v = validity(live.at, now)
  const frozen = phase === "live"
  const settled = step >= 6
  return (
    <>
      <PhoneCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[18px] text-muted-foreground">الصلاحية المتبقية</span>
          {frozen ? (
            <Chip tone="info">
              <Snowflake aria-hidden />
              مجمّدة منذ {times.detect}
            </Chip>
          ) : settled ? (
            <Chip tone="success">
              <CircleCheck aria-hidden />
              مُدّدت {outageText(times, true)}
            </Chip>
          ) : phase === "restored" ? (
            <Chip tone="success">
              <CircleCheck aria-hidden />
              عاد العدّاد
            </Chip>
          ) : null}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-[40px] leading-[48px] font-bold">{fmt(v.d)}</span>
          <span className="text-[15px] text-muted-foreground">{countWord(v.d, "يوم", "يومان", "أيام", "يومًا")}</span>
          <span className="ms-1.5 text-[40px] leading-[48px] font-bold">{fmt(v.h)}</span>
          <span className="text-[15px] text-muted-foreground">{countWord(v.h, "ساعة", "ساعتان", "ساعات", "ساعة")}</span>
          <span className="ms-1.5 text-[40px] leading-[48px] font-bold">{fmt(v.m)}</span>
          <span className="text-[15px] text-muted-foreground">{countWord(v.m, "دقيقة", "دقيقتان", "دقائق", "دقيقة")}</span>
        </div>
        <p className="mt-0.5 text-sm leading-[21px] text-label">
          {frozen
            ? "العدّاد متوقف عند هذه القيمة منذ انقطعت الخدمة، ويعود حين تعود."
            : settled
              ? "عاد العدّاد مع عودة الخدمة، وأُضيفت مدة الانقطاع إلى آخر باقتك."
              : phase === "restored"
                ? "عاد العدّاد مع عودة الخدمة من حيث توقف."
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
          <span>بدأت {dayMonth(v.began)}</span>
          {frozen ? <span className="font-semibold text-info">مجمّدة الآن</span> : <span className="font-semibold text-primary">الآن</span>}
          <span>{settled ? `تنتهي ${dayMonth(v.extendedTo)} · ${hm(v.extendedTo)}` : `تنتهي ${dayMonth(v.ends)}`}</span>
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
                  <b className="font-semibold text-foreground">{elapsed(times, true)}</b> حتى الآن.
                </>
              ) : settled ? (
                <>
                  أضفنا <b className="font-semibold text-foreground">{outageText(times, true)}</b> إلى آخر باقتك، دون طلب منك.
                </>
              ) : (
                <>
                  نضيف مدة الانقطاع <b className="font-semibold text-foreground">({outageText(times)})</b> إلى آخر باقتك الآن، دون طلب منك.
                </>
              )}
            </span>
          </div>
        </section>
      ) : null}

      <PhoneCard className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">باقة 30 يومًا · 20 جيجا</span>
          <span className="text-[13px] text-muted-foreground">
            <Ltr>{customer.line}</Ltr>
          </span>
        </div>
        <ul className="mt-2">
          <ListRow tone="muted" icon={<Database aria-hidden />} title="البيانات" sub="بقي 12.4 من 20 جيجا" trailing={<Usage value={62} />} />
          <ListRow tone="muted" icon={<Phone aria-hidden />} title="الدقائق" sub="بقي 340 من 500 دقيقة" trailing={<Usage value={68} />} last />
        </ul>
      </PhoneCard>
    </>
  )
}

function Usage({ value }: { value: number }) {
  return (
    <span className="w-[84px]">
      <Progress value={value} aria-label={`${fmt(value)}%`} className="h-1.5" />
    </span>
  )
}

/* ---------- Postpaid ---------- */

function PostpaidCards({ customer }: { customer: PhoneCustomer }) {
  const { step, phase, times, now } = useStory()
  const settled = step >= 6
  const b = billFigures(settled, times.credit)
  const p = billPeriod(now)
  return (
    <>
      <PhoneCard className="p-4">
        <Link to="/app/bill" className="block active:opacity-80">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] leading-[18px] text-muted-foreground">فاتورة {p.month}</span>
            <span className="text-[13px] text-muted-foreground">تستحق {p.due}</span>
          </div>
          <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-[40px] leading-[48px] font-bold">{fmt(b.total, 2)}</span>
            <span className="text-[15px] text-muted-foreground">ر.س</span>
          </div>
          <p className="mt-0.5 text-sm leading-[21px] text-label">
            {settled
              ? `شملت خصم ${fmt(times.credit, 2)} ر.س عن ${outageText(times, true)} انقطاع، دون طلب منك.`
              : phase === "restored"
                ? `عادت الخدمة. يُخصم ${fmt(times.credit, 2)} ر.س عن مدة الانقطاع تلقائيًا الآن.`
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
          <ListRow tone="muted" icon={<Database aria-hidden />} title="البيانات" sub="بلا حدود · استهلكت 218 جيجا" />
          <ListRow tone="muted" icon={<Phone aria-hidden />} title="الدقائق" sub="بقي 720 من 1000 دقيقة" trailing={<Usage value={72} />} />
          <ListRow tone="muted" icon={<ReceiptText aria-hidden />} title="الفواتير" sub={`عرض فاتورة ${p.month} وتفاصيلها`} to="/app/bill" last />
        </ul>
      </PhoneCard>
    </>
  )
}
