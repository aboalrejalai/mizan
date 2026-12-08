import { describe, expect, test } from "bun:test";
import { CUT_CABLE, makeWorld, personaLine, towersOnCable } from ".";

describe("sim", () => {
  test("same seed gives the same world", () => {
    expect(makeWorld(7)).toEqual(makeWorld(7));
    expect(makeWorld(7)).not.toEqual(makeWorld(8));
  });

  test("about 120 lines with both billing types", () => {
    const w = makeWorld();
    expect(w.lines.length).toBe(120);
    expect(w.lines.some((l) => l.billing === "prepaid")).toBe(true);
    expect(w.lines.some((l) => l.billing === "postpaid")).toBe(true);
    expect(w.lines.filter((l) => l.billing === "prepaid").every((l) => (l.validityEndMin ?? 0) > 0)).toBe(true);
  });

  test("three personas, all on the cable that gets cut", () => {
    const w = makeWorld();
    const cut = towersOnCable(w, CUT_CABLE);
    for (const p of ["postpaid", "prepaid", "remote"] as const) {
      const line = personaLine(w, p);
      expect(cut).toContain(line.towerId);
    }
    expect(personaLine(w, "prepaid").billing).toBe("prepaid");
    expect(personaLine(w, "remote").service).toBe("home");
  });

  test("operator is the demo operator, not a real brand", () => {
    expect(makeWorld().operator.nameEn).toBe("Demo Operator");
  });
});
