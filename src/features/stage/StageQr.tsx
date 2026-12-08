import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { Qr } from "@/app/ui/Qr"
import { publicOrigin } from "@/live/public-url"
import { STAGE_THEME } from "./theme"

/**
 * The jury QR. It always opens /join: each phone that scans it becomes its own customer in the affected
 * area. At the last step only the copy changes: every joined phone already holds its own certificate.
 * Click the code, or press Q, to show it across the whole screen for phones at the back of the room;
 * click anywhere, Esc or Q again to close it.
 */
export function StageQr({ target }: { target: "join" | "certs" }) {
  const path = "/join"
  const origin = publicOrigin()
  const url = `${origin}${path}`
  const shown = `${origin.replace(/^https?:\/\//, "")}${path}`
  const copy =
    target === "join"
      ? { title: "جرّبها من جوّالك", body: "امسح الرمز ويصير جوالك عميلًا في الحي المتأثر. يصلك كل شيء في اللحظة نفسها." }
      : { title: "شهادتك على جوّالك", body: "كل جوال انضم وصلته شهادة انقطاع موثّقة باسمه، ويتحقق منها أي أحد برمز QR." }
  const [big, setBig] = useState(false)

  useEffect(() => {
    // Capture phase, so Esc closes the code here instead of leaving the stage (useStageKeys).
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable=true]")) return
      if (e.code === "KeyQ") {
        e.preventDefault()
        e.stopImmediatePropagation()
        setBig((b) => !b)
      } else if (e.key === "Escape" && big) {
        e.preventDefault()
        e.stopImmediatePropagation()
        setBig(false)
      }
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [big])

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-(--stage-green-border) bg-(--stage-green-bg) px-3 py-2.5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={url}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.22 }}
          className="flex"
        >
          <button
            type="button"
            onClick={() => setBig(true)}
            title="تكبير الرمز (Q)"
            className="flex cursor-zoom-in rounded-md border bg-card p-1 transition-transform hover:scale-105"
          >
            <Qr value={url} size={72} label={copy.title} />
          </button>
        </motion.span>
      </AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={target}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="min-w-0 flex-1"
        >
          <span className="block text-[15px] leading-[22px] font-semibold">{copy.title}</span>
          <span className="block text-[13px] leading-5 text-muted-foreground">{copy.body}</span>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="mt-0.5 block truncate text-end text-xs text-(--stage-green-text) tabular-nums hover:underline"
          >
            {shown}
          </a>
        </motion.div>
      </AnimatePresence>
      {createPortal(
        <AnimatePresence>
          {big && (
            <motion.div
              key="big-qr"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setBig(false)}
              style={STAGE_THEME}
              className="fixed inset-0 z-[100] flex cursor-zoom-out flex-col items-center justify-center gap-6 bg-white p-6"
            >
              <span className="text-3xl font-semibold">{copy.title}</span>
              <motion.span initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={{ duration: 0.22 }} className="flex">
                <Qr value={url} size={Math.round(Math.min(window.innerWidth * 0.8, window.innerHeight - 220))} label={copy.title} />
              </motion.span>
              <span dir="ltr" className="text-2xl font-semibold text-(--stage-green-text) tabular-nums">
                {shown}
              </span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
