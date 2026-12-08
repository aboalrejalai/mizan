import { AnimatePresence, motion } from "motion/react"
import { Hourglass, Laptop, ReceiptText, Smartphone, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { BILL, CUSTOMERS, fmt } from "@/data/demo"
import type { PersonaKind, Visitor } from "@/live/model"
import { cn } from "@/lib/utils"
import { KIND_TAG, type StageContent } from "./content"
import { TONE_CHIP } from "./theme"

const ICON: Record<PersonaKind, LucideIcon> = {
  postpaid: ReceiptText,
  prepaid: Hourglass,
  remote: Laptop,
}

/** «نورة · مفوتر 150»: the tag after each demo customer's name. */
const DEMO_TAG: Record<(typeof CUSTOMERS)[number]["id"], string> = {
  noura: `مفوتر ${fmt(BILL.plan)}`,
  sultan: "مسبق الدفع",
  reem: "تعمل عن بُعد",
}

/** «انضم جوال واحد» «انضم جوالان» «انضم 5 جوالات» «انضم 12 جوالًا» */
export function joinedText(n: number) {
  if (n === 1) return "انضم جوال واحد"
  if (n === 2) return "انضم جوالان"
  return n >= 3 && n <= 10 ? `انضم ${fmt(n)} جوالات` : `انضم ${fmt(n)} جوالًا`
}

type Row = { key: string; kind: PersonaKind; name: string; tag: string; line: string }

/**
 * One outage, many customers: what each one got at this step. Once phones scan the QR, the latest three
 * joined phones replace the demo customers, each with its own name, kind and masked line.
 */
export function StageCustomers({ states, visitors }: { states: StageContent["customers"]; visitors: Visitor[] }) {
  const joined = visitors.length > 0
  const phones: Row[] = visitors
    .slice(-3)
    .reverse()
    .map((v) => ({ key: v.id, kind: v.kind, name: v.name, tag: KIND_TAG[v.kind], line: v.line }))
  // Fewer than three phones: the demo customers of the kinds not shown yet keep the three rows.
  const demo: Row[] = CUSTOMERS.map((c) => ({ key: c.id, kind: c.kind, name: c.name, tag: DEMO_TAG[c.id], line: c.phone }))
  const rows: Row[] = [...phones, ...demo.filter((d) => !phones.some((p) => p.kind === d.kind)), ...demo].filter(
    (r, i, all) => all.findIndex((x) => x.key === r.key) === i,
  ).slice(0, 3)
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-[13px] leading-5 font-semibold text-muted-foreground">
          {joined ? "عطل واحد، وكل جوال عميل في الحي" : "عطل واحد وثلاثة عملاء"}
        </h2>
        {joined ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={visitors.length}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <Badge className={cn("h-[22px] gap-1 rounded-full border px-2 text-xs font-semibold", TONE_CHIP.success)}>
                <Smartphone aria-hidden />
                {joinedText(visitors.length)}
              </Badge>
            </motion.span>
          </AnimatePresence>
        ) : null}
      </div>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((r) => {
            const s = states[r.kind]
            const Icon = ICON[r.kind]
            return (
              <motion.li
                key={r.key}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <Card className="flex-row items-center gap-3 rounded-xl border px-3.5 py-[9px] ring-0">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-(--stage-soft)">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] leading-[22px] font-semibold">
                      {r.name} <span className="font-normal text-muted-foreground">· {r.tag}</span>
                    </span>
                    <span className="block truncate text-xs leading-[18px] text-muted-foreground">
                      <span dir="ltr" className="tabular-nums [unicode-bidi:isolate]">
                        {r.line}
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
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}
