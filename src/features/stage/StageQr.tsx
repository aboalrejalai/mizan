import { AnimatePresence, motion } from "motion/react"
import { Qr } from "@/app/ui/Qr"
import { publicOrigin } from "@/live/public-url"

/**
 * The jury QR. It always opens /join: each phone that scans it becomes its own customer in the affected
 * area. At the last step only the copy changes: every joined phone already holds its own certificate.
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
  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-(--stage-green-border) bg-(--stage-green-bg) px-3 py-2.5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={url}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.22 }}
          className="flex rounded-md border bg-card p-1"
        >
          <Qr value={url} size={72} label={copy.title} />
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
    </div>
  )
}
