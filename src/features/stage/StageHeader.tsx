import { Link } from "react-router-dom"
import { AnimatePresence, motion } from "motion/react"
import { FlaskConical, Minimize2, Scale } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { INCIDENT, OPERATOR } from "@/data/demo"
import { cn } from "@/lib/utils"
import { TONE_CHIP, TONE_DOT, type Tone } from "./theme"

const DAY = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long" })

/** Header: Mizan, the incident and its live status, and the real clock and date of the demo. */
export function StageHeader({ step, clock, now, status }: { step: number; clock: string; now: number; status: { text: string; tone: Tone } }) {
  const [time, ...rest] = clock.split(/\s+/)
  const title = step === 0 ? `مراقبة الشبكة · ${INCIDENT.place}، ${INCIDENT.city}` : `${INCIDENT.title} · ${INCIDENT.place}، ${INCIDENT.city}`
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b px-6">
      <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Scale className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col">
        <span className="text-base leading-[22px] font-bold">ميزان</span>
        <span className="text-xs text-muted-foreground">وضع العرض · {OPERATOR.name}</span>
      </div>
      <Separator orientation="vertical" className="h-7! self-center" />
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="text-[15px] font-semibold whitespace-nowrap">{title}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status.text}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
          >
            <Badge className={cn("h-[22px] gap-1 rounded-full border px-2 text-xs font-medium", TONE_CHIP[status.tone])}>
              <span aria-hidden className={cn("size-1.5 rounded-full", TONE_DOT[status.tone])} />
              {status.text}
            </Badge>
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="flex-1" />
      <Badge className={cn("h-[22px] gap-1 rounded-full border px-2 text-xs font-medium", TONE_CHIP.warning)}>
        <FlaskConical aria-hidden />
        بيانات محاكاة
      </Badge>
      <div className="flex items-baseline gap-1.5 px-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={time}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-[26px] leading-8 font-bold tabular-nums"
          >
            {time}
          </motion.span>
        </AnimatePresence>
        <span className="text-sm text-muted-foreground">
          {rest.join(" ")} · {DAY.format(now)}
        </span>
      </div>
      <Button asChild variant="outline" className="h-9 rounded-lg bg-card px-4 shadow-e1 hover:bg-muted">
        <Link to="/console">
          <Minimize2 aria-hidden />
          العودة إلى اللوحة
        </Link>
      </Button>
    </header>
  )
}
