import { Check, CircleCheck, Snowflake } from "lucide-react"
import { cn } from "@/lib/utils"
import { fmt } from "@/data/demo"
import { STEPS } from "@/story/story"
import { SectionCard } from "../section-card"
import { Pill } from "../status"

/*
 * «مسار العطل»: the seven story steps. Steps up to the story step are done, the next one is current
 * (while the outage is live), the rest are pending. Copy is from IncidentLive / IncidentRestored.
 */
type Copy = { time: string; desc: string }
const DONE: Record<number, { live: Copy; restored?: Copy }> = {
  1: { live: { time: "٩:٠٠ ص", desc: STEPS[1].desc } },
  2: { live: { time: "٩:٠٢ ص", desc: STEPS[2].desc } },
  3: {
    live: { time: "٩:٠٥ ص", desc: STEPS[3].desc },
    restored: { time: "٩:٠٥ ص", desc: "وصل ٣٧ خطًا عبر التطبيق والبريد، وجُمّدت صلاحية ١٧ باقة." },
  },
  4: {
    live: { time: "١١:٠٠ ص", desc: STEPS[4].desc },
    restored: { time: "١١:٠٠ ص", desc: "أُرسل في موعده، حتى دون تغيّر في الموعد." },
  },
  5: { live: { time: "١:٠٠ م", desc: "رسالة العودة وصلت ٤٥ خطًا، ومنها ٨ لم يصلها الإبلاغ الأول." } },
  6: { live: { time: "١:٠١ م", desc: "١١٢ ساعة لم تُحتسب، و٦٨ ساعة تمديد صلاحية." } },
  7: { live: { time: "١:٠٢ م", desc: "صدرت ٤٥ شهادة موثقة. تحققت جهة واحدة من شهادة حتى الآن." } },
}
const PENDING: Record<number, Copy> = {
  1: { time: "—", desc: "يرصد نظام مراقبة الشبكة توقف المواقع الخلوية." },
  2: { time: "—", desc: "تُحدَّد الخطوط المتأثرة وتُفتح حالة لكل خط." },
  3: { time: "خلال ٥ دقائق", desc: "يُبلَّغ كل خط عبر التطبيق والبريد." },
  4: { time: "١١:٠٠ ص", desc: "تحديث في موعده حتى لو لم يتغير الموعد المتوقع." },
  5: { time: "١٢:٠٠–١:٠٠ م", desc: "فريق الألياف في الموقع منذ ٩:٤٠ ص ويلحم الكيبل." },
  6: { time: "عند العودة", desc: "عدم احتساب المدة لـ ٢٨ خطًا مفوترًا، وتمديد صلاحية ١٧ باقة." },
  7: { time: "عند العودة", desc: "٤٥ شهادة انقطاع موثقة برمز QR." },
}

export function TimelineCard({ step }: { step: number }) {
  const restored = step >= 5
  const complete = step >= 7
  const current = complete ? -1 : step + 1
  return (
    <SectionCard
      title="مسار العطل"
      description={complete ? "اكتملت الخطوات السبع في ٤ ساعات ودقيقتين" : `${fmt(step)} من ٧ خطوات اكتملت`}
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
          const done = DONE[s.id]
          const copy = state === "done" ? ((restored && done.restored) || done.live) : PENDING[s.id]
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
                    صلاحية ١٧ باقة مسبقة الدفع مجمّدة منذ ٩:٠٠ ص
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
