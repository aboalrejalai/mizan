import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useStory } from "@/story/story"
import { notesFor, type PhoneCustomer, type PhoneNote } from "./data"
import { PushBanner } from "./PushBanner"
import { TAB_BAR_CLEARANCE, TabBar } from "./TabBar"

/** Routes drawn full screen, without the tab bar (as on their boards). */
const NO_BAR = ["/app/restored", "/app/sms", "/app/certificate"]

/**
 * The phone frame: a phone-width column (max 430px) centred on a soft background on wide screens, one scroll area,
 * the floating tab bar, and the in-app push that follows the story clock.
 */
export function PhoneShell({ customer, children }: { customer: PhoneCustomer; children: ReactNode }) {
  const { pathname } = useLocation()
  const { phase } = useStory()
  const scroller = useRef<HTMLDivElement>(null)
  const showBar = !NO_BAR.some((p) => pathname === p || pathname === `${p}/`)
  const note = useStoryPush(customer)

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div dir="rtl" className="min-h-dvh bg-muted sm:bg-primary-subtle sm:[background-image:var(--gradient-mesh)]">
      <div className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-muted sm:border-x sm:shadow-e6">
        <div
          ref={scroller}
          className={cn(
            "flex-1 overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top)]",
            showBar && TAB_BAR_CLEARANCE,
          )}
        >
          {children}
        </div>
        {showBar ? <TabBar alertOn={phase === "live" ? "/app/service" : undefined} /> : null}
        <PushBanner key={note.current?.step ?? "none"} note={note.current} onDone={note.clear} />
      </div>
    </div>
  )
}

/**
 * Watches the story step. When it moves forward to a step that sends a message, the push slides in; the first
 * push (9:05) and the restore (1:00) also open the screen they are about, as tapping the real push would.
 */
function useStoryPush(customer: PhoneCustomer) {
  const { step } = useStory()
  const navigate = useNavigate()
  const prev = useRef<number | null>(null)
  const [current, setCurrent] = useState<PhoneNote | null>(null)
  const clear = useCallback(() => setCurrent(null), [])

  useEffect(() => {
    const before = prev.current
    prev.current = step
    const note = notesFor(customer).find((n) => n.step === step) ?? null
    if (before === null) {
      // Opened at 9:05: show the push that just arrived.
      if (step === 3) setCurrent(note)
      return
    }
    if (step === before) return
    if (step < before) {
      setCurrent(null)
      return
    }
    setCurrent(note)
    if (step === 3) navigate(customer.prepaid ? "/app" : "/app/service")
    if (step === 5) navigate("/app/restored")
  }, [step, customer, navigate])

  return { current, clear }
}
