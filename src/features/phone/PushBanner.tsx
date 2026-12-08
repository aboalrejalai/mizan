import { useEffect, useState } from "react"
import { RadioTower, X } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { OPERATOR } from "@/data/demo"
import { cn } from "@/lib/utils"
import type { PhoneNote } from "./data"

/**
 * The push of board AppPush, shown inside the web app: a glass notification card that slides down from the top
 * when the story sends a message. Tap opens the screen it is about; it hides itself after a few seconds.
 */
export function PushBanner({ note, onDone }: { note: PhoneNote | null; onDone: () => void }) {
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!note) return
    setLeaving(false)
    const hide = setTimeout(() => setLeaving(true), 8000)
    return () => clearTimeout(hide)
  }, [note])

  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(onDone, 300)
    return () => clearTimeout(t)
  }, [leaving, onDone])

  if (!note) return null
  return (
    <div className="pointer-events-none absolute inset-x-2.5 top-[max(env(safe-area-inset-top),10px)] z-50">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-auto relative rounded-[22px] border border-card/85 bg-card/85 p-3 shadow-e5 backdrop-blur-xl backdrop-saturate-150",
          leaving
            ? "animate-out fade-out slide-out-to-top-8 fill-mode-forwards duration-300"
            : "animate-in fade-in slide-in-from-top-12 duration-500 ease-out",
        )}
      >
        <button
          type="button"
          onClick={() => {
            navigate(note.to)
            setLeaving(true)
          }}
          className="flex w-full items-start gap-3 text-start"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
            <RadioTower className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2 pe-6">
              <span className="text-[13px] leading-[18px] font-semibold text-label">{OPERATOR.name}</span>
              <span className="text-xs leading-4 text-muted-foreground">الآن</span>
            </span>
            <span className="block text-base leading-[22px] font-bold">{note.title}</span>
            <span className="block text-sm leading-5 text-label">{note.body}</span>
          </span>
        </button>
        <button
          type="button"
          aria-label="إغلاق الإشعار"
          onClick={() => setLeaving(true)}
          className="absolute top-2 end-2 flex size-7 items-center justify-center rounded-full text-muted-foreground active:bg-muted"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
