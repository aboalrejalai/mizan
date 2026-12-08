import { describe, expect, test } from "bun:test"
import { applyCommand, applyStep, initialLive, isCommand, join } from "./model"
import { creditFor, durationText, elapsedClock, liveTimes } from "./time"

const T0 = Date.UTC(2026, 11, 8, 13, 0) // 4:00 pm Riyadh
const MIN = 60_000

describe("live room", () => {
  test("steps keep the real time they were reached; going back clears later steps", () => {
    let s = applyStep(initialLive(), 1, T0)
    s = applyStep(s, 4, T0 + 3 * MIN)
    expect(s.at[1]).toBe(T0)
    expect(s.at[2]).toBe(T0 + 3 * MIN)
    expect(s.at[4]).toBe(T0 + 3 * MIN)
    s = applyStep(s, 2, T0 + 4 * MIN)
    expect(s.at[3]).toBeNull()
    expect(s.at[1]).toBe(T0)
    s = applyStep(s, 5, T0 + 9 * MIN)
    expect(s.at[5]).toBe(T0 + 9 * MIN)
    expect(applyStep(s, 5, T0 + 20 * MIN)).toBe(s)
  })

  test("reset clears the outage and optionally the phones", () => {
    let s = applyStep(initialLive(), 5, T0)
    s = join(s, T0, () => 0.5).state
    expect(applyCommand(s, { type: "reset" }, T0).visitors.length).toBe(1)
    const r = applyCommand(s, { type: "reset", visitors: true }, T0)
    expect(r.visitors.length).toBe(0)
    expect(r.at.every((x) => x === null)).toBe(true)
  })

  test("each new phone gets the next persona; a known phone keeps its own", () => {
    let s = initialLive()
    const kinds: string[] = []
    let first = ""
    for (let i = 0; i < 4; i++) {
      const r = join(s, T0 + i, Math.random)
      s = r.state
      kinds.push(r.visitor.kind)
      if (!i) first = r.visitor.id
    }
    expect(kinds).toEqual(["postpaid", "prepaid", "remote", "postpaid"])
    const again = join(s, T0 + 9, Math.random, first)
    expect(again.state).toBe(s)
    expect(again.visitor.id).toBe(first)
    expect(new Set(s.visitors.map((v) => v.certId)).size).toBe(4)
  })

  test("only step and reset commands are accepted", () => {
    expect(isCommand({ type: "step", step: 3 })).toBe(true)
    expect(isCommand({ type: "reset" })).toBe(true)
    expect(isCommand({ type: "step", step: "3" })).toBe(false)
    expect(isCommand({ type: "join" })).toBe(false)
  })
})

describe("real-clock times", () => {
  test("duration, credit and eta come from the real outage", () => {
    let s = applyStep(initialLive(), 1, T0)
    s = applyStep(s, 5, T0 + 7 * MIN)
    const t = liveTimes(s, T0 + 30 * MIN)
    expect(t.minutes).toBe(7)
    expect(t.duration).toBe("7 دقائق")
    expect(t.credit).toBe(0.02)
    expect(t.restored).toBe(true)
    expect(t.detect).toBe(new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { hour: "numeric", minute: "2-digit" }).format(T0))
    expect(t.eta).toMatch(/^\d{1,2}:\d{2}–\d{1,2}:\d{2}\s[صم]$/)
  })

  test("Arabic durations", () => {
    expect(durationText(1)).toBe("دقيقة")
    expect(durationText(2)).toBe("دقيقتان")
    expect(durationText(2, true)).toBe("دقيقتين")
    expect(durationText(11)).toBe("11 دقيقة")
    expect(durationText(65)).toBe("ساعة و5 دقائق")
    expect(durationText(240)).toBe("4 ساعات")
    expect(elapsedClock(125)).toBe("2:05")
    expect(creditFor(240)).toBe(0.83)
  })
})
