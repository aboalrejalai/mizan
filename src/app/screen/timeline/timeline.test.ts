import { describe, expect, test } from "bun:test";
import { calls, MIZAN, TODAY, visible } from "./feeds";

describe("timeline feeds", () => {
  test("at 11:00 the Mizan side shows the update message", () => {
    expect(visible(MIZAN, 660).some((i) => i.text.includes("رسالة التحديث"))).toBe(true);
    expect(visible(MIZAN, 659).some((i) => i.text.includes("رسالة التحديث"))).toBe(false);
  });
  test("today side has no restore notice before 13:00", () => {
    expect(visible(TODAY, 779).some((i) => i.text.includes("عادت"))).toBe(false);
  });
  test("illustrative calls: 33% without notice, 4% with", () => {
    expect(calls(780, 45, false)).toBe(15);
    expect(calls(780, 45, true)).toBe(2);
    expect(calls(545, 45, false)).toBe(0);
  });
});
