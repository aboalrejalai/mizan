import { describe, expect, test } from "bun:test";
import { makeWorld, personaLine, towersOnCable } from "../sim";
import { DEFAULT_RULES, entitlementFor, type Outage } from "../engine";
import { formatDuration, formatTime, noticeMessage, restoreMessage, updateMessage } from ".";

const world = makeWorld();
const outage: Outage = {
  id: "O-1", cause: "third_party_cut", cableId: "C2", towers: towersOnCable(world, "C2"),
  startMin: 540, endMin: 780, etaFromMin: 720, etaToMin: 780, nextUpdateMin: 660,
};
const ent = (p: "postpaid" | "prepaid") => entitlementFor(personaLine(world, p), outage, DEFAULT_RULES, 780, world.storyDate);

describe("messages", () => {
  test("times and durations", () => {
    expect(formatTime(540, "ar")).toBe("9:00 صباحًا");
    expect(formatTime(780, "ar")).toBe("1:00 ظهرًا");
    expect(formatTime(780, "en")).toBe("1:00 PM");
    expect(formatDuration(240, "ar")).toBe("4 ساعات");
    expect(formatDuration(90, "ar")).toBe("ساعة و30 دقيقة");
    expect(formatDuration(240, "en")).toBe("4 hours");
  });

  test("notice has cause, repair window and next update in both languages", () => {
    const ar = noticeMessage(world.operator, outage, "ar");
    expect(ar.body).toContain("قطع كيبل");
    expect(ar.body).toContain("بين 12:00 ظهرًا و1:00 ظهرًا");
    expect(ar.body).toContain("التحديث القادم 11:00 صباحًا");
    const en = noticeMessage(world.operator, outage, "en");
    expect(en.body).toContain("Next update at 11:00 AM");
    expect(en.from).toBe("Demo Operator");
  });

  test("restore names the hours not charged", () => {
    expect(restoreMessage(world.operator, personaLine(world, "postpaid"), ent("postpaid"), "ar").body).toBe("لم نحتسب عليك 4 ساعات في فاتورتك.");
    expect(restoreMessage(world.operator, personaLine(world, "prepaid"), ent("prepaid"), "ar").body).toContain("مددنا صلاحية باقتك 4 ساعات");
    expect(restoreMessage(world.operator, personaLine(world, "postpaid"), ent("postpaid"), "en").body).toBe("We did not charge you for 4 hours on your bill.");
  });

  test("ineligible restore makes no promise", () => {
    const e = { ...ent("postpaid"), eligible: false, reason: "excluded_cause" as const };
    expect(restoreMessage(world.operator, personaLine(world, "postpaid"), e, "ar").body).toBe("نعتذر عن الانقطاع.");
  });

  test("update keeps the window", () => {
    expect(updateMessage(world.operator, outage, "ar").body).toContain("ما زال بين");
  });
});
