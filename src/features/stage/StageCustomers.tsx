import { AnimatePresence, motion } from "motion/react"
import { Hourglass, Laptop, ReceiptText, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { CUSTOMERS } from "@/data/demo"
import { cn } from "@/lib/utils"
import { CUSTOMER_TAG, type StageContent } from "./content"
import { TONE_CHIP } from "./theme"

const ICON: Record<(typeof CUSTOMERS)[number]["id"], LucideIcon> = {
  noura: ReceiptText,
  sultan: Hourglass,
  reem: Laptop,
}

/** One outage, three customers: what each one got at this step. */
export function StageCustomers({ states }: { states: StageContent["customers"] }) {
  return (
    <div>
      <h2 className="mb-2 text-[13px] leading-5 font-semibold text-muted-foreground">عطل واحد وثلاثة عملاء</h2>
      <ul className="flex flex-col gap-2">
        {CUSTOMERS.map((c) => {
          const s = states[c.id]
          const Icon = ICON[c.id]
          return (
            <li key={c.id}>
              <Card className="flex-row items-center gap-3 rounded-xl border px-3.5 py-[9px] ring-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-(--stage-soft)">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-[22px] font-semibold">
                    {c.name} <span className="font-normal text-muted-foreground">· {CUSTOMER_TAG[c.id]}</span>
                  </span>
                  <span className="block text-xs leading-[18px] text-muted-foreground">
                    <span dir="ltr" className="tabular-nums [unicode-bidi:isolate]">
                      {c.phone}
                    </span>
                    {" · "}
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={s.sub}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                      >
                        {s.sub}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={s.badge}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                  >
                    <Badge className={cn("h-7 rounded-md border px-2.5 text-[13px] font-semibold", TONE_CHIP[s.tone])}>{s.badge}</Badge>
                  </motion.span>
                </AnimatePresence>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
