import type { MouseEvent } from "react"
import { motion } from "motion/react"
import { Check, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/kbd"
import { fmt } from "@/data/demo"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { STEPPER } from "./content"

/** Drop focus after a click so Space keeps meaning "next" and never re-presses the button. */
const blur = (e: MouseEvent<HTMLElement>) => e.currentTarget.blur()

/** Footer: the seven steps (click any to jump), previous / next, and the keyboard hint. */
export function StageStepper() {
  const { step, phase, next, prev, setStep, times } = useStory()
  const last = step === 7
  const nextLabel = last ? "إعادة العرض" : `التالي: ${STEPPER[step].label}`
  return (
    <footer className="flex h-[88px] shrink-0 items-center gap-6 border-t bg-card px-6">
      <ol aria-label="مراحل العطل" className="flex min-w-0 flex-1 items-center">
        {STEPPER.map((s, i) => {
          const state = s.id < step ? "done" : s.id === step ? "current" : "todo"
          const accent = phase === "restored" ? "primary" : "warning"
          return (
            <li key={s.id} aria-current={state === "current" ? "step" : undefined} className={cn("flex min-w-0 items-center", i < STEPPER.length - 1 ? "flex-1" : "flex-none")}>
              <button
                type="button"
                onClick={(e) => {
                  setStep(s.id)
                  blur(e)
                }}
                className="flex items-center gap-2.5 rounded-lg text-start outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <motion.span
                  key={state + accent}
                  initial={{ scale: 0.85, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-[13px]",
                    state === "done" && "bg-primary text-primary-foreground",
                    state === "current" &&
                      (accent === "warning"
                        ? "border-2 border-warning bg-card font-bold text-warning ring-4 ring-warning/20"
                        : "border-2 border-primary bg-card font-bold text-primary ring-4 ring-primary/20"),
                    state === "todo" && "border-2 border-dashed border-(--stage-dim-border) font-semibold text-(--stage-dim)",
                  )}
                >
                  {state === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : fmt(s.id)}
                </motion.span>
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "text-sm whitespace-nowrap",
                      state === "current" ? "font-bold text-foreground" : "font-medium",
                      state === "done" && "text-(--stage-soft)",
                      state === "todo" && "text-(--stage-dim)",
                    )}
                  >
                    {s.label}
                  </span>
                  <span className={cn("text-xs whitespace-nowrap tabular-nums", state === "todo" ? "text-(--stage-dim)" : "text-muted-foreground")}>
                    {times.stepTime(s.id) || "—"}
                  </span>
                </span>
              </button>
              {i < STEPPER.length - 1 ? (
                <span aria-hidden className="relative mx-2.5 h-0.5 flex-1 overflow-hidden rounded-sm bg-border">
                  <motion.span
                    className="absolute inset-y-0 start-0 bg-primary"
                    initial={false}
                    animate={{ width: s.id < step ? "100%" : "0%" }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          className="h-9 rounded-lg bg-background px-4 shadow-e1 hover:bg-muted"
          disabled={step === 0}
          onClick={(e) => {
            prev()
            blur(e)
          }}
        >
          <ChevronRight aria-hidden />
          السابق
        </Button>
        <Button
          className="h-9 rounded-lg border-primary px-4 shadow-e1"
          onClick={(e) => {
            if (last) setStep(0)
            else next()
            blur(e)
          }}
        >
          {nextLabel}
          {last ? <RotateCcw aria-hidden /> : <ChevronLeft aria-hidden />}
        </Button>
      </div>
      <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
        <Kbd dir="ltr" className="border-border bg-card text-muted-foreground">←</Kbd>
        <Kbd dir="ltr" className="border-border bg-card text-muted-foreground">→</Kbd>
        تنقّل
        <Kbd dir="ltr" className="border-border bg-card text-muted-foreground">Esc</Kbd>
        خروج
      </span>
    </footer>
  )
}
