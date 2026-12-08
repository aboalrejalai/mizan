import { Check, Clock, Scale, Wifi } from "lucide-react"
import { Link } from "react-router-dom"
import { IncidentMap } from "@/components/map/IncidentMap"
import { INCIDENT } from "@/data/demo"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { billPeriod, elapsed, outageText, type PhoneCustomer } from "../data"
import { ETA_FROM_MIN, ETA_TO_MIN } from "@/live/time"
import { fmt } from "@/data/demo"
import { BellLink, Chip, PhoneCard, ScreenTitle, TopBar } from "../parts"

/** Board AppStatus: cause, ETA, repair progress, next update, mini-map, «حقّك محفوظ». Follows the story step. */
export function StatusScreen({ customer }: { customer: PhoneCustomer }) {
  const { step, phase } = useStory()
  return (
    <>
      <TopBar back={{ to: "/app", label: "الرئيسية" }} title="حالة الخدمة" action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        {phase === "before" ? <AllGood /> : <Outage step={step} restored={phase === "restored"} customer={customer} />}
      </main>
    </>
  )
}

function AllGood() {
  return (
    <>
      <ScreenTitle title="الخدمة تعمل" sub="لا توجد أعطال في حيّك الآن" />
      <PhoneCard className="flex-row items-center gap-3 p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Wifi className="size-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-[15px] leading-[22px] font-semibold">الشبكة في {INCIDENT.place} تعمل بشكل طبيعي</p>
          <p className="text-[13px] leading-[18px] text-muted-foreground">إن حدث عطل نبلغك فورًا بسببه وموعد عودته.</p>
        </div>
      </PhoneCard>
      <PhoneCard className="h-[180px] overflow-hidden">
        <IncidentMap view="phone" restored pins="compact" interactive={false} className={MAP_CLS} label="خريطة حيّك">
          <Attribution />
        </IncidentMap>
      </PhoneCard>
    </>
  )
}

/** The phone map hides MapLibre's attribution button and prints the credit as plain text, as on the board. */
const MAP_CLS = "h-full [&_.maplibregl-ctrl-bottom-left]:hidden [&_.maplibregl-ctrl-bottom-right]:hidden"

function Attribution() {
  return (
    <span className="absolute end-1.5 bottom-1.5 z-10 rounded bg-card/80 px-1.5 text-[10px] leading-4 text-label">
      <span dir="ltr">© OpenStreetMap · OpenFreeMap</span>
    </span>
  )
}

/** Restore time against the promised window: «في موعدها المتوقع», «قبل موعدها المتوقع», «بعد موعدها المتوقع». */
function onTime(start: number, restored: number | null | undefined) {
  if (!restored) return "في موعدها المتوقع"
  if (restored < start + ETA_FROM_MIN * 60_000) return "قبل موعدها المتوقع"
  return restored <= start + ETA_TO_MIN * 60_000 ? "في موعدها المتوقع" : "بعد موعدها المتوقع"
}

function Outage({ step, restored, customer }: { step: number; restored: boolean; customer: PhoneCustomer }) {
  const { times, live } = useStory()
  // Index of the stage in progress: notice sent → team on its way, update → welding, restored → all done.
  const current = restored ? 4 : step >= 4 ? 2 : 1
  const stages = [
    { label: "رُصد العطل", time: times.detect },
    { label: "وصل الفريق", time: restored || step >= 4 ? times.stepTime(4) || "تم" : "في الطريق" },
    { label: "لحام الكيبل", time: restored ? "تم" : step >= 4 ? "الآن" : "" },
    { label: "عودة الخدمة", time: restored ? times.restoredAt : times.eta },
  ]
  const fill = restored ? 75 : current * 25
  return (
    <>
      <ScreenTitle
        title={restored ? "عادت الخدمة" : "عطل في حيّك"}
        sub={
          restored
            ? `قطع كيبل ألياف · من ${times.detect} إلى ${times.restoredAt}`
            : `قطع كيبل ألياف · منذ ${times.detect} · ${elapsed(times)} حتى الآن`
        }
      />
      <PhoneCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[18px] text-muted-foreground">{restored ? "عادت الخدمة" : "العودة المتوقعة"}</span>
          {restored ? (
            <Chip tone="success">
              <span aria-hidden className="size-1.5 rounded-full bg-success" />
              الخدمة تعمل
            </Chip>
          ) : (
            <Chip tone="error">
              <span aria-hidden className="size-1.5 rounded-full bg-destructive" />
              العطل قائم
            </Chip>
          )}
        </div>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="text-[32px] leading-[42px] font-bold tabular-nums">{restored ? times.restoredAt : times.eta}</span>
          {restored ? null : <span className="text-[15px] text-muted-foreground">اليوم</span>}
        </div>
        <p className="mt-0.5 mb-3.5 text-sm leading-[21px] text-label">
          {restored
            ? `لحم فريقنا الكيبل وعادت الأبراج الثلاثة. دام الانقطاع ${outageText(times)}.`
            : step >= 4
              ? "مقاول حفر قطع كيبل التغذية قرب حيّك. فريقنا في الموقع يلحمه الآن."
              : "مقاول حفر قطع كيبل التغذية قرب حيّك. فريقنا في الطريق إلى الموقع."}
        </p>
        <div className="relative">
          <span aria-hidden className="absolute inset-x-[12.5%] top-2.5 h-0.5 bg-border" />
          <span aria-hidden className="absolute start-[12.5%] top-2.5 h-0.5 bg-primary" style={{ width: `${fill}%` }} />
          <ol aria-label="مراحل الإصلاح" className="flex">
            {stages.map((s, i) => {
              const done = i < current
              const now = i === current
              return (
                <li key={s.label} className="relative z-10 flex flex-1 list-none flex-col items-center gap-1.5">
                  <span
                    className={cn(
                      "flex size-[22px] items-center justify-center rounded-full",
                      done && "bg-primary text-primary-foreground",
                      now && "border-2 border-warning bg-card",
                      !done && !now && "border-2 border-dashed border-muted-foreground/40 bg-card",
                    )}
                  >
                    {done ? <Check className="size-[13px]" strokeWidth={3} aria-hidden /> : null}
                    {now ? <span className="size-2.5 rounded-full bg-warning" /> : null}
                  </span>
                  <span className={cn("text-xs leading-4 font-medium whitespace-nowrap", !done && !now && "text-muted-foreground")}>
                    {s.label}
                  </span>
                  <span className="min-h-3.5 text-[11px] leading-[14px] text-muted-foreground tabular-nums">{s.time}</span>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="mt-3.5 flex items-center gap-2 rounded-[10px] bg-muted px-3 py-2 text-[13px] leading-[18px] text-label">
          <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {restored ? (
              <>
                آخر تحديث {times.restoredAt} · عادت الخدمة {onTime(times.start, live.at[5])}
              </>
            ) : (
              <>
                آخر تحديث {times.stepTime(step >= 4 ? 4 : 3) || times.detect} ·{" "}
                <b className="font-semibold text-foreground">القادم {times.nextUpdate}</b> حتى لو لم يتغير شيء
              </>
            )}
          </span>
        </div>
      </PhoneCard>

      <PhoneCard className="h-[180px] overflow-hidden">
        <IncidentMap view="phone" restored={restored} pins="compact" interactive={false} className={MAP_CLS} label="خريطة العطل في حيّك">
          <span aria-hidden className="absolute top-[58%] start-[53%] flex size-7 translate-x-1/2 ltr:-translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-info/20">
            <span className="size-3 rounded-full border-2 border-card bg-info shadow" />
          </span>
          <Attribution />
          <span className="absolute start-2 bottom-2 z-10 inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs leading-4 font-medium shadow-e2">
            <span aria-hidden className="size-2 rounded-full bg-info" />
            {restored ? "الخدمة عادت في موقعك" : "أنت داخل منطقة العطل"}
          </span>
        </IncidentMap>
      </PhoneCard>

      <Rights customer={customer} restored={restored} />
    </>
  )
}

function Rights({ customer, restored }: { customer: PhoneCustomer; restored: boolean }) {
  const { times, now } = useStory()
  const body = restored ? (
    customer.prepaid ? (
      <>مددنا صلاحية باقتك <b className="font-semibold text-foreground">{outageText(times, true)}</b>، دون طلب منك.</>
    ) : (
      <>
        لم نحتسب عليك <b className="font-semibold text-foreground">{outageText(times, true)}</b>: خصم {fmt(times.credit, 2)} ر.س في
        فاتورة {billPeriod(now).month}.
      </>
    )
  ) : customer.prepaid ? (
    <>
      صلاحية باقتك متوقفة منذ {times.detect}: <b className="font-semibold text-foreground">{elapsed(times)}</b> حتى الآن تُضاف إليها.
    </>
  ) : (
    <>
      لا نحتسب عليك مدة الانقطاع: <b className="font-semibold text-foreground">{elapsed(times)}</b> حتى الآن.
    </>
  )
  return (
    <Link
      to={restored ? "/app/restored" : customer.prepaid ? "/app" : "/app/bill"}
      className="flex gap-3 rounded-2xl border border-(--status-success-border) bg-(--status-success-bg) px-4 py-3.5 active:opacity-80"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Scale className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-[22px] font-semibold text-primary-active">حقّك محفوظ دون طلب</span>
        <span className="block text-[13px] leading-[19px] text-label">{body}</span>
      </span>
    </Link>
  )
}
