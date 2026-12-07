import { describe, expect, test } from "bun:test";
import { makeWorld, personaLine, towersOnCable } from "../sim";
import { computeEntitlements, DEFAULT_RULES, entitlementFor, totals, type Outage, type Rules } from ".";

const world = makeWorld();
const outage = (over: Partial<Outage> = {}): Outage => ({
  id: "O-1",
  cause: "third_party_cut",
  cableId: "C2",
  towers: towersOnCable(world, "C2"),
  startMin: 9 * 60,
  endMin: 13 * 60,
  etaFromMin: 12 * 60,
  etaToMin: 13 * 60,
  nextUpdateMin: 11 * 60,
  ...over,
});

describe("entitlement engine", () => {
  test("IDEA.md example: 4 h cable cut → postpaid not charged 4 h", () => {
    const e = entitlementFor(personaLine(world, "postpaid"), outage(), DEFAULT_RULES, 13 * 60, world.storyDate);
    expect(e.eligible).toBe(true);
    expect(e.kind).toBe("no_charge");
    expect(e.minutes).toBe(240);
    expect(e.amountSar).toBeGreaterThan(0);
  });

  test("prepaid validity extended by the outage time", () => {
    const e = entitlementFor(personaLine(world, "prepaid"), outage(), DEFAULT_RULES, 13 * 60, world.storyDate);
    expect(e.kind).toBe("extend_validity");
    expect(e.extensionMinutes).toBe(240);
    expect(e.amountSar).toBe(0);
  });

  test("excluded cause gives zero", () => {
    const rules: Rules = { ...DEFAULT_RULES, excludedCauses: ["third_party_cut"] };
    const ents = computeEntitlements(world, outage(), rules, 13 * 60);
    expect(ents.every((e) => !e.eligible && e.reason === "excluded_cause")).toBe(true);
    expect(totals(ents).minutesReturned).toBe(0);
  });

  test("below minimum duration gives zero", () => {
    const ents = computeEntitlements(world, outage({ endMin: 9 * 60 + 20 }), DEFAULT_RULES, 0);
    expect(ents.every((e) => e.reason === "below_min")).toBe(true);
  });

  test("ongoing outage counts up to now", () => {
    const e = entitlementFor(personaLine(world, "postpaid"), outage({ endMin: undefined }), DEFAULT_RULES, 10 * 60, world.storyDate);
    expect(e.minutes).toBe(60);
  });

  test("only lines on the cut cable are affected", () => {
    const ents = computeEntitlements(world, outage(), DEFAULT_RULES, 13 * 60);
    expect(ents.length).toBe(45);
  });

  test("repeat counter counts earlier outages in the window", () => {
    const line = { ...personaLine(world, "postpaid"), pastOutages: ["2026-11-20T10:00:00+03:00", "2026-09-01T10:00:00+03:00"] };
    const e = entitlementFor(line, outage(), DEFAULT_RULES, 13 * 60, world.storyDate);
    expect(e.repeatCount).toBe(2);
  });
});
