import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"

/**
 * The demo story clock. One step number (0–7) drives every screen: the console, the stage and the
 * customer phone. It lives in localStorage and is shared across tabs and windows on this machine
 * through a BroadcastChannel, so the presenter advances the stage and every open screen follows.
 * Local only: nothing leaves the browser.
 */
export const STEPS = [
  { id: 0, key: "before", title: "قبل العطل", time: "8:55 ص", desc: "الشبكة تعمل بشكل طبيعي." },
  { id: 1, key: "detect", title: "الرصد", time: "9:00 ص", desc: "نظام مراقبة الشبكة رصد توقف ثلاثة مواقع خلوية." },
  { id: 2, key: "lines", title: "تحديد الخطوط", time: "9:02 ص", desc: "45 خطًا متأثرًا، وفُتحت حالة لكل خط." },
  { id: 3, key: "notify", title: "الإبلاغ", time: "9:05 ص", desc: "وصل 37 خطًا عبر التطبيق والبريد. 8 خطوط تُبلَّغ عند العودة." },
  { id: 4, key: "update", title: "التحديث", time: "11:00 ص", desc: "أُرسل في موعده: الإصلاح جارٍ والموعد المتوقع لم يتغير." },
  { id: 5, key: "restore", title: "عودة الخدمة", time: "1:00 م", desc: "فريق الألياف لحم الكيبل وعادت الأبراج الثلاثة." },
  { id: 6, key: "settle", title: "أداء الحقوق", time: "1:01 م", desc: "عدم احتساب المدة لـ 28 خطًا مفوترًا، وتمديد صلاحية 17 باقة." },
  { id: 7, key: "certs", title: "الشهادات", time: "1:02 م", desc: "45 شهادة انقطاع موثّقة برمز QR." },
] as const

export type StepId = (typeof STEPS)[number]["id"]
export type Phase = "before" | "live" | "restored"

/** The console opens mid-outage (11:05), as on the approved boards. */
export const DEFAULT_STEP: StepId = 4
const STORE = "mizan.story.step"
const CHANNEL = "mizan-story"

export function phaseOf(step: number): Phase {
  if (step <= 0) return "before"
  return step >= 5 ? "restored" : "live"
}

/** Clock shown in the header for each step. */
export const CLOCK: Record<number, string> = {
  0: "8:55 ص",
  1: "9:00 ص",
  2: "9:02 ص",
  3: "9:05 ص",
  4: "11:05 ص",
  5: "1:00 م",
  6: "1:05 م",
  7: "1:20 م",
}

type Story = {
  step: StepId
  phase: Phase
  clock: string
  setStep: (s: number) => void
  next: () => void
  prev: () => void
  reset: () => void
}

const StoryContext = createContext<Story | null>(null)

const clamp = (n: number) => Math.max(0, Math.min(7, Math.round(n))) as StepId

function readStored(): StepId {
  const raw = Number(localStorage.getItem(STORE))
  return Number.isFinite(raw) && localStorage.getItem(STORE) !== null ? clamp(raw) : DEFAULT_STEP
}

export function StoryProvider({ children }: { children: ReactNode }) {
  const [step, setLocal] = useState<StepId>(readStored)
  const channel = useRef<BroadcastChannel | null>(null)

  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL)
    channel.current = ch
    ch.onmessage = (e: MessageEvent<number>) => setLocal(clamp(e.data))
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORE && e.newValue !== null) setLocal(clamp(Number(e.newValue)))
    }
    window.addEventListener("storage", onStorage)
    return () => {
      ch.close()
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const setStep = useCallback((s: number) => {
    const v = clamp(s)
    setLocal(v)
    localStorage.setItem(STORE, String(v))
    channel.current?.postMessage(v)
  }, [])

  const value = useMemo<Story>(
    () => ({
      step,
      phase: phaseOf(step),
      clock: CLOCK[step],
      setStep,
      next: () => setStep(step + 1),
      prev: () => setStep(step - 1),
      reset: () => setStep(0),
    }),
    [step, setStep],
  )

  return <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
}

export function useStory(): Story {
  const s = useContext(StoryContext)
  if (!s) throw new Error("useStory outside StoryProvider")
  return s
}
