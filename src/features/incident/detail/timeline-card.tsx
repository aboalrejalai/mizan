import { Check, CircleCheck, Snowflake } from "lucide-react"
import { cn } from "@/lib/utils"
import { fmt, INCIDENT } from "@/data/demo"
import { minutesCount, minutesText, useHero, type Hero } from "../data"
import { STEPS } from "@/story/story"
import { SectionCard } from "../section-card"
import { Pill } from "../status"

/*
 * «مسار العطل»: the seven story steps, each at the real time it happened. Steps up to the story step are done,
 * the next one is current (while the outage is live), the rest show their expected time or "—".
 */
type Copy = { time: string; desc: string }

function doneCopy(id: number, f: Hero, restored: boolean): Copy {
  const time = f.at(id) || "—"
  switch (id) {
    case 3:
      return { time, desc: restored ? "وصل 37 خطًا عبر التطبيق والبريد، وجُمّدت صلاحية 17 باقة." : STEPS[3].desc }
    case 4:
      return { time, desc: restored ? "أُرسل في موعده، حتى دون تغيّر في الموعد." : STEPS[4].desc }
    case 5:
      return { time, desc: `دام العطل ${f.duration}. رسالة العودة وصلت 45 خطًا، ومنها 8 لم يصلها الإبلاغ الأول.` }
    case 6:
      return { time, desc: `${minutesCount(INCIDENT.postpaid * f.mins)} خط لم تُحتسب، و${minutesCount(INCIDENT.prepaid * f.mins)} تمديد صلاحية.` }
    case 7:
      return { time, desc: "صدرت 45 شهادة موثقة برمز QR وصفحة تحقق." }
    default:
      return { time, desc: STEPS[id].desc }
  }
}

function pendingCopy(id: number, f: Hero): Copy {
  switch (id) {
    case 1:
      return { time: "—", desc: "يرصد نظام مراقبة الشبكة توقف المواقع الخلوية." }
    case 2:
      return { time: "—", desc: "تُحدَّد الخطوط المتأثرة وتُفتح حالة لكل خط." }
    case 3:
      return { time: f.started ? "خلال دقائق" : "—", desc: "يُبلَّغ كل خط عبر التطبيق والبريد." }
    case 4:
      return { time: f.started ? f.nextUpdate : "—", desc: "تحديث في موعده حتى لو لم يتغير الموعد المتوقع." }
    case 5:
      return { time: f.started ? f.eta : "—", desc: f.started ? `فريق الألياف في الموقع منذ ${f.at(2) || f.start} ويلحم الكيبل.` : "تعود الخدمة بعد إصلاح العطل." }
    case 6:
      return { time: f.restored ? "خلال دقائق" : "عند العودة", desc: "عدم احتساب المدة لـ 28 خطًا مفوترًا، وتمديد صلاحية 17 باقة." }
    default:
      return { time: f.restored ? "خلال دقائق" : "عند العودة", desc: "45 شهادة انقطاع موثقة برمز QR." }
  }
}

export function TimelineCard() {
  const f = useHero()
  const step = f.step
  const restored = step >= 5
  const complete = step >= 7
  const current = complete ? -1 : step + 1
  return (
    <SectionCard
      title="مسار العطل"
      description={complete ? `اكتملت الخطوات السبع في ${minutesText(f.after(7))}` : `${fmt(step)} من 7 خطوات اكتملت`}
      action={
        complete ? (
          <Pill tone="success" icon={<CircleCheck />}>مكتمل</Pill>
        ) : (
          <Pill tone="destructive" dot>مباشر</Pill>
        )
      }
    >
      <ol className="grid">
        {STEPS.slice(1).map((s, i, list) => {
          const state = s.id <= step ? "done" : s.id === current ? "current" : "pending"
          const copy = state === "done" ? doneCopy(s.id, f, restored) : pendingCopy(s.id, f)
          const last = i === list.length - 1
          return (
            <li key={s.id} className="relative flex gap-3 pb-5 last:pb-0" aria-current={state === "current" ? "step" : undefined}>
              {!last && (
                <span
                  aria-hidden
                  className={cn("absolute start-[11px] top-7 bottom-1 w-0.5 rounded-full", state === "done" ? "bg-primary" : "bg-border")}
                />
              )}
              <span aria-hidden className="relative mt-0.5 flex size-6 shrink-0 items-center justify-center">
                {state === "done" && (
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                )}
                {state === "current" && (
                  <span className="flex size-6 items-center justify-center rounded-full border-2 border-warning bg-warning/10">
                    <span className="size-2.5 rounded-full bg-warning" />
                  </span>
                )}
                {state === "pending" && <span className="size-6 rounded-full border-2 border-dashed border-border bg-card" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={cn("font-semibold", state === "pending" && "text-muted-foreground")}>{s.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{copy.time}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{copy.desc}</p>
                {s.id === 3 && state === "done" && !restored && (
                  <Pill tone="info" icon={<Snowflake />} className="mt-2 h-7 rounded-lg">
                    صلاحية 17 باقة مسبقة الدفع مجمّدة منذ {f.at(2) || f.start}
                  </Pill>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </SectionCard>
  )
}
