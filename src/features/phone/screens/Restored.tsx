import { useState } from "react"
import { Check, FileBadge, FileText, Snowflake, ThumbsDown, ThumbsUp, X } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { billPeriod, dayMonth, outageText, validity, type PhoneCustomer } from "../data"
import { fmt } from "@/data/demo"
import { hm } from "@/live/time"
import { ListRow, Ltr, PhoneCard } from "../parts"

/** Board AppRestored: «عادت الخدمة · لم نحتسب عليك {المدة}». Prepaid lines get the validity variant. Real times. */
export function RestoredScreen({ customer }: { customer: PhoneCustomer }) {
  const { step, times, live, now } = useStory()
  const v = validity(live.at, now)
  const dur = outageText(times, true)
  const navigate = useNavigate()
  const certReady = step >= 7
  const [vote, setVote] = useState<"up" | "down" | null>(null)
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex h-11 shrink-0 items-center px-2.5">
        <button
          type="button"
          aria-label="إغلاق"
          onClick={() => navigate("/app")}
          className="flex size-11 items-center justify-center rounded-full text-primary active:bg-muted"
        >
          <X className="size-[22px]" aria-hidden />
        </button>
      </div>
      <main className="flex flex-1 flex-col gap-3.5 px-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
        <div className="flex flex-col items-center px-2 pt-3 pb-1 text-center">
          <span className="flex size-[76px] items-center justify-center rounded-full bg-primary/15 shadow-[0_0_0_10px_var(--primary-subtle)]">
            <span className="flex size-[52px] items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-7" strokeWidth={2.5} aria-hidden />
            </span>
          </span>
          <h1 className="mt-[22px] text-[30px] leading-10 font-bold">عادت الخدمة</h1>
          <p className="mt-1 text-[15px] leading-[22px] text-muted-foreground">دام الانقطاع {outageText(times)}، من {times.detect} إلى {times.restoredAt}.</p>
        </div>

        <section className="rounded-2xl bg-primary px-4 py-[18px] text-center text-primary-foreground">
          <span className="block text-sm leading-5 text-primary-foreground/85">
            {customer.prepaid ? "أضفنا إلى صلاحية باقتك" : "لم نحتسب عليك"}
          </span>
          <span className="block text-[44px] leading-[54px] font-bold">{dur}</span>
          <span className="block text-sm leading-5 text-primary-foreground/85">
            {customer.prepaid
              ? `تنتهي باقتك ${dayMonth(v.extendedTo)} ${hm(v.extendedTo)} بدل ${hm(v.ends)}، دون طلب منك`
              : `خصم ${fmt(times.credit, 2)} ر.س في فاتورة ${billPeriod(now).month}، دون طلب منك`}
          </span>
        </section>

        <PhoneCard className="px-4">
          <h2 className="pt-3 pb-1 text-[13px] leading-[18px] font-semibold text-muted-foreground">ما فعلناه لك</h2>
          <ul>
            {customer.prepaid ? (
              <ListRow icon={<Snowflake aria-hidden />} title="تمديد صلاحية باقتك" sub={`مدة الانقطاع مضافة · ${outageText(times)}`} to="/app" />
            ) : (
              <ListRow icon={<FileText aria-hidden />} title="سطر في فاتورتك" sub={`فترة انقطاع غير محتسبة · ${outageText(times)}`} to="/app/bill" />
            )}
            <ListRow
              icon={<FileBadge aria-hidden />}
              title="شهادة انقطاع موثّقة"
              sub={
                certReady ? (
                  <>
                    <Ltr>{customer.certId}</Ltr> · جاهزة للمشاركة
                  </>
                ) : (
                  "قيد الإصدار · تصلك خلال دقائق"
                )
              }
              to={certReady ? "/app/certificate" : undefined}
              last
            />
          </ul>
        </PhoneCard>

        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-sm text-muted-foreground">{vote ? "شكرًا، وصل رأيك." : "هل كانت رسائلنا واضحة؟"}</span>
          <span className="inline-flex gap-2">
            {(
              [
                ["up", "نعم، واضحة", ThumbsUp],
                ["down", "لا، غير واضحة", ThumbsDown],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                type="button"
                aria-label={label}
                aria-pressed={vote === v}
                onClick={() => setVote(v)}
                className={cn(
                  "flex size-11 items-center justify-center rounded-full border bg-card text-label active:scale-95",
                  vote === v && "border-primary bg-primary/10 text-primary",
                )}
              >
                <Icon className="size-5" aria-hidden />
              </button>
            ))}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-4">
          {certReady ? (
            <Button asChild className="h-[50px] w-full rounded-[14px] text-base font-semibold">
              <Link to="/app/certificate">
                <FileBadge className="size-5" aria-hidden />
                عرض شهادة الانقطاع
              </Link>
            </Button>
          ) : (
            <Button disabled className="h-[50px] w-full rounded-[14px] text-base font-semibold">
              <FileBadge className="size-5" aria-hidden />
              الشهادة قيد الإصدار
            </Button>
          )}
          <Button asChild variant="outline" className="h-[50px] w-full rounded-[14px] bg-card text-base font-semibold">
            <Link to={customer.prepaid ? "/app" : "/app/bill"}>
              <FileText className="size-5" aria-hidden />
              {customer.prepaid ? "عرض باقتي" : "عرض الفاتورة"}
            </Link>
          </Button>
        </div>
      </main>
    </div>
  )
}
