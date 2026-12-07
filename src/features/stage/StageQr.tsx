import { AnimatePresence, motion } from "motion/react"
import { Qr } from "@/app/ui/Qr"
import { CERT } from "@/data/demo"

/**
 * The jury QR. Through the outage it opens the customer web app on the jury's phone; at the last
 * step (certificates) it opens Reem's certificate on the public verify page, as on the StageDone board.
 */
export function StageQr({ target }: { target: "app" | "verify" }) {
  const path = target === "app" ? "/app" : CERT.verifyPath
  const url = `${window.location.origin}${path}`
  const shown = `${window.location.host}${path}`
  const copy =
    target === "app"
      ? { title: "جرّبها من جوّالك", body: "امسح الرمز واختر أحد العملاء الثلاثة. يصلك ما يصله في اللحظة نفسها." }
      : { title: "امسح وتحقق من شهادة ريم", body: "تفتح صفحة التحقق العامة على جوّالك، دون حساب ولا تطبيق." }
  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-(--stage-green-border) bg-(--stage-green-bg) px-3 py-2.5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={url}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.22 }}
          className="flex rounded-md bg-white p-1"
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
