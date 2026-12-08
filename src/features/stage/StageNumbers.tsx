import { AnimatePresence, motion } from "motion/react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Kpi } from "./content"

const fade = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.22, ease: "easeOut" },
} as const

/** The step's eyebrow and headline: the one sentence the room should remember. */
export function StageHeadline({ eyebrow, headline }: { eyebrow: string; headline: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={headline} {...fade}>
        <span className="block text-[13px] leading-5 font-semibold text-primary">{eyebrow}</span>
        <h1 className="mt-1.5 text-[28px] leading-[38px] font-bold text-balance">{headline}</h1>
      </motion.div>
    </AnimatePresence>
  )
}

/** Four big numbers, 2×2. */
export function StageNumbers({ kpis }: { kpis: Kpi[] }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {kpis.map((k, i) => (
        <Card key={i} className="min-w-0 gap-0.5 rounded-xl border px-4 py-2.5 ring-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={k.label} {...fade} className="text-[13px] leading-[18px] text-muted-foreground">
              {k.label}
            </motion.span>
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={k.value + (k.tone ?? "")}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className={cn(
                "origin-right text-[32px] leading-[38px] font-bold whitespace-nowrap tabular-nums",
                k.tone === "danger" && "text-(--stage-red-text)",
                k.tone === "success" && "text-primary",
              )}
            >
              {k.value}
            </motion.span>
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={k.sub} {...fade} className="text-xs leading-[18px] text-muted-foreground">
              {k.sub}
            </motion.span>
          </AnimatePresence>
        </Card>
      ))}
    </div>
  )
}
