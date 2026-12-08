import { fmt } from "@/data/demo"
import { two } from "./shared"

/**
 * The 45 lines of the Yasmin outage (board Lines). The first ten rows are copied from the board;
 * the other 35 are generated deterministically so the totals match demo.ts: 28 postpaid / 17 prepaid,
 * towers 17 / 16 / 12, 31 app + 6 email reached, 8 told by SMS on return, 3 repeat outages.
 */
export type Kind = "postpaid" | "prepaid"
export type Channel = "app" | "email" | "sms"
export type Tower = "YSM-014" | "YSM-017" | "YSM-021"

export type Line = {
  phone: string
  kind: Kind
  plan: string
  tower: Tower
  channel: Channel
  /** Prepaid: new expiry after the extension. */
  until?: string
  /** Outages in the last 30 days (1 = only this one). */
  repeats: 1 | 2 | 3
  cert: string
}

type Seed = Omit<Line, "cert">

const BOARD: Seed[] = [
  { phone: "055 ••• 4471", kind: "postpaid", plan: "مفوتر 150", tower: "YSM-014", channel: "app", repeats: 1 },
  { phone: "050 ••• 2208", kind: "prepaid", plan: "باقة 30 يومًا", tower: "YSM-017", channel: "email", until: "حتى 19 ديسمبر 5:42 م", repeats: 2 },
  { phone: "053 ••• 9015", kind: "postpaid", plan: "مفوتر 250", tower: "YSM-014", channel: "app", repeats: 1 },
  { phone: "056 ••• 3340", kind: "prepaid", plan: "باقة 7 أيام", tower: "YSM-021", channel: "sms", until: "حتى 11 ديسمبر 10:15 ص", repeats: 1 },
  { phone: "054 ••• 7726", kind: "postpaid", plan: "مفوتر 150", tower: "YSM-017", channel: "app", repeats: 3 },
  { phone: "059 ••• 1183", kind: "postpaid", plan: "مفوتر أعمال 400", tower: "YSM-021", channel: "email", repeats: 1 },
  { phone: "050 ••• 6402", kind: "prepaid", plan: "باقة 30 يومًا", tower: "YSM-014", channel: "app", until: "حتى 2 يناير 8:00 م", repeats: 1 },
  { phone: "058 ••• 5599", kind: "postpaid", plan: "مفوتر 250", tower: "YSM-017", channel: "sms", repeats: 1 },
  { phone: "055 ••• 0937", kind: "prepaid", plan: "باقة 7 أيام", tower: "YSM-017", channel: "app", until: "حتى 9 ديسمبر 10:30 م", repeats: 2 },
  { phone: "053 ••• 2864", kind: "postpaid", plan: "مفوتر 150", tower: "YSM-021", channel: "app", repeats: 1 },
]

/** Small seeded PRNG so the generated rows never change between reloads. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function shuffled<T>(items: T[], r: () => number): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const fill = <T,>(v: T, n: number) => Array.from({ length: n }, () => v)

function generate(): Seed[] {
  const r = rng(1207004)
  const kinds = shuffled<Kind>([...fill<Kind>("postpaid", 22), ...fill<Kind>("prepaid", 13)], r)
  const towers = shuffled<Tower>([...fill<Tower>("YSM-014", 14), ...fill<Tower>("YSM-017", 12), ...fill<Tower>("YSM-021", 9)], r)
  const channels = shuffled<Channel>([...fill<Channel>("app", 25), ...fill<Channel>("email", 4), ...fill<Channel>("sms", 6)], r)
  const prefixes = ["050", "053", "054", "055", "056", "058", "059"]
  const post = ["مفوتر 150", "مفوتر 250", "مفوتر 150", "مفوتر أعمال 400"]
  const pre = ["باقة 30 يومًا", "باقة 7 أيام"]
  return kinds.map((kind, i) => {
    const phone = `${prefixes[Math.floor(r() * prefixes.length)]} ••• ${String(Math.floor(r() * 10000)).padStart(4, "0")}`
    const plan = kind === "postpaid" ? post[Math.floor(r() * post.length)] : pre[Math.floor(r() * pre.length)]
    let until: string | undefined
    if (kind === "prepaid") {
      const day = 8 + Math.floor(r() * 26)
      const h = 1 + Math.floor(r() * 12)
      const m = Math.floor(r() * 12) * 5
      const date = day > 31 ? `${fmt(day - 31)} يناير` : `${fmt(day)} ديسمبر`
      until = `حتى ${date} ${fmt(h)}:${two(m)} ${r() > 0.5 ? "م" : "ص"}`
    }
    return { phone, kind, plan, tower: towers[i], channel: channels[i], until, repeats: 1 as const }
  })
}

export const LINES: Line[] = [...BOARD, ...generate()].map((l, i) => ({ ...l, cert: `MZC-${String(4171 + i).padStart(6, "0")}` }))

export const CHANNEL_LABEL: Record<Channel, string> = { app: "التطبيق", email: "البريد", sms: "SMS عند العودة" }
export const KIND_LABEL: Record<Kind, string> = { postpaid: "مفوتر", prepaid: "مسبق الدفع" }
