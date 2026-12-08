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
 * push and the restore also open the screen they are about, as tapping the real push would. A phone opened in the
 * middle of the outage (step 3 or later) shows the latest message once, as if it had just arrived.
 */
function useStoryPush(customer: PhoneCustomer) {
  const { step, times, live } = useStory()
  const navigate = useNavigate()
  const prev = useRef<number | null>(null)
  const [current, setCurrent] = useState<PhoneNote | null>(null)
  const clear = useCallback(() => setCurrent(null), [])

  useEffect(() => {
    // The first state is this tab's blank default until the live room answers: wait for it, so opening a phone
    // mid-outage counts as opening, not as the story jumping forward.
    if (prev.current === null && live.v === 0) return
    const before = prev.current
    prev.current = step
    if (step === before) return
    const notes = notesFor(customer, times, live.at)
    if (before === null || step < before) {
      if (before !== null) setCurrent(null)
      // Opened (or moved back) mid-outage: the latest message this line got, once per message.
      const latest = step >= 3 ? notes.filter((n) => n.step <= step).at(-1) : undefined
      if (latest && !seen(customer.id, latest.step, live.at[latest.step])) setCurrent(latest)
      return
    }
    const note = notes.filter((n) => n.step > before && n.step <= step).at(-1) ?? null
    // Already shown on this phone (a reload catching up with the room): no push, no jump.
    if (note && seen(customer.id, note.step, live.at[note.step])) return
    if (note) setCurrent(note)
    if (before < 5 && step >= 5) navigate("/app/restored")
    else if (before < 3 && step >= 3) navigate(customer.prepaid ? "/app" : "/app/service")
  }, [step, customer, navigate, times, live.at, live.v])

  return { current, clear }
}

/** Marks a push as shown on this phone; true if it was already shown. Keyed by the real time of its step. */
function seen(id: string, step: number, at: number | null | undefined) {
  const key = `mizan.push.${id}.${step}.${at ?? 0}`
  try {
    if (sessionStorage.getItem(key)) return true
    sessionStorage.setItem(key, "1")
  } catch {
    /* private mode: show it */
  }
  return false
}
