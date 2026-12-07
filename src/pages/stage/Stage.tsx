import { useEffect } from "react"
import { StageCustomers } from "@/features/stage/StageCustomers"
import { StageHeader } from "@/features/stage/StageHeader"
import { StageMap } from "@/features/stage/StageMap"
import { StageHeadline, StageNumbers } from "@/features/stage/StageNumbers"
import { StageQr } from "@/features/stage/StageQr"
import { StageStepper } from "@/features/stage/StageStepper"
import { STAGE } from "@/features/stage/content"
import { STAGE_THEME } from "@/features/stage/theme"
import { STAGE_H, STAGE_W, useStageScale } from "@/features/stage/useStageScale"
import { useStageKeys } from "@/features/stage/useStageKeys"
import { useStory } from "@/story/story"

/**
 * وضع العرض — the presenter's screen and remote (boards Stage / StageDone). A fixed 1440×900 stage,
 * letterboxed to any screen. The stepper and keys drive the shared story, so the console and the
 * phones on this machine follow live. The only dark UI in Mizan: its palette is scoped to this page.
 */
export default function StagePage() {
  const { step, clock } = useStory()
  const fit = useStageScale()
  const c = STAGE[step]
  useStageKeys()

  useEffect(() => {
    const prev = document.title
    document.title = "ميزان — وضع العرض"
    return () => {
      document.title = prev
    }
  }, [])

  return (
    <div style={STAGE_THEME} className="fixed inset-0 overflow-hidden bg-background font-sans text-foreground">
      <div
        dir="rtl"
        className="absolute top-0 flex flex-col overflow-hidden bg-background text-sm"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          left: 0,
          transformOrigin: "0 0",
          transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.scale})`,
        }}
      >
        <StageHeader step={step} clock={clock} status={c.status} />
        <main className="flex min-h-0 flex-1 items-center px-6 py-5">
          <div className="flex w-full items-stretch gap-6">
            <section className="flex min-w-0 flex-[0_0_520px] flex-col justify-between gap-3.5">
              <StageHeadline eyebrow={c.eyebrow} headline={c.headline} />
              <StageNumbers kpis={c.kpis} />
              <StageCustomers states={c.customers} />
              <StageQr target={c.qr} />
            </section>
            <div className="min-w-0 flex-1">
              <StageMap step={step} />
            </div>
          </div>
        </main>
        <StageStepper />
      </div>
    </div>
  )
}
