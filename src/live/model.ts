/**
 * The live demo room, shared by the Worker (Durable Object) and the browser. One room per server: the
 * presenter moves the story step, every step keeps the real wall-clock time it was reached, and every phone
 * that scans the stage QR joins as its own simulated customer. Pure and deterministic given `now` and `rand`.
 */
export const LAST_STEP = 7

export type PersonaKind = "postpaid" | "prepaid" | "remote"

export type Visitor = {
  id: string
  name: string
  kind: PersonaKind
  /** masked line number, e.g. «055 ••• 4471» */
  line: string
  certId: string
  joinedAt: number
}

export type LiveState = {
  /** bumps on every change */
  v: number
  step: number
  /** epoch ms when each step 0–7 was reached; null when not reached */
  at: (number | null)[]
  visitors: Visitor[]
}

export type LiveCommand =
  | { type: "step"; step: number }
  | { type: "reset"; visitors?: boolean }

export const MAX_VISITORS = 300

/** Persona order for new phones: one of each in turn, so three judges see the three journeys. */
export const PERSONA_ROTATION: PersonaKind[] = ["postpaid", "prepaid", "remote"]

const NAMES = [
  "عبدالله", "نورة", "فهد", "سارة", "خالد", "ريم", "سلطان", "هيا", "تركي", "لمى", "ماجد", "العنود",
  "فيصل", "جود", "بندر", "رهف", "نواف", "غادة", "سعود", "دانة", "مشعل", "شهد", "راكان", "أريج",
]
const PREFIX = ["050", "053", "054", "055", "056", "058", "059"]

export function initialLive(): LiveState {
  return { v: 0, step: 0, at: Array(LAST_STEP + 1).fill(null), visitors: [] }
}

export const clampStep = (n: number) => Math.max(0, Math.min(LAST_STEP, Math.round(Number(n) || 0)))

export function isCommand(x: unknown): x is LiveCommand {
  if (!x || typeof x !== "object") return false
  const c = x as { type?: unknown; step?: unknown }
  if (c.type === "step") return typeof c.step === "number" && Number.isFinite(c.step)
  return c.type === "reset"
}

/** Move to a step. Newly reached steps take `now`; steps after the new one are cleared, so going back and forward again restamps them. */
export function applyStep(s: LiveState, target: number, now: number): LiveState {
  const step = clampStep(target)
  if (step === s.step && (step === 0 || s.at[step] !== null)) return s
  const at = s.at.map((t, k) => (k === 0 ? null : k <= step ? (t ?? now) : null))
  return { ...s, v: s.v + 1, step, at }
}

export function applyCommand(s: LiveState, c: LiveCommand, now: number): LiveState {
  if (c.type === "step") return applyStep(s, c.step, now)
  return { ...initialLive(), v: s.v + 1, visitors: c.visitors ? [] : s.visitors }
}

/** Add a phone, or return the one it already is (same id). */
export function join(s: LiveState, now: number, rand: () => number, id?: string): { state: LiveState; visitor: Visitor } {
  const known = id ? s.visitors.find((v) => v.id === id) : undefined
  if (known) return { state: s, visitor: known }
  const n = s.visitors.length
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length) % xs.length]
  const visitor: Visitor = {
    id: `v${(now % 1e8).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
    name: pick(NAMES),
    kind: PERSONA_ROTATION[n % PERSONA_ROTATION.length],
    line: `${pick(PREFIX)} ••• ${String(1000 + Math.floor(rand() * 9000))}`,
    certId: `MZC-2026-${String(7000 + n).padStart(6, "0")}`,
    joinedAt: now,
  }
  const visitors = [...s.visitors, visitor].slice(-MAX_VISITORS)
  return { state: { ...s, v: s.v + 1, visitors }, visitor }
}
