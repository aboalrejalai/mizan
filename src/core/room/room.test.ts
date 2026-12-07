import { describe, expect, test } from "bun:test";
import { DEFAULT_RULES } from "../engine";
import { entitlementsOf, initialState, personaOf, reduce, type RoomEvent } from ".";

const script: RoomEvent[] = [
  { type: "join", memberId: "a" },
  { type: "join", memberId: "b" },
  { type: "join", memberId: "c" },
  { type: "join", memberId: "a" },
  { type: "cut" },
  { type: "update" },
  { type: "restore" },
];
const run = (events: RoomEvent[]) => events.reduce(reduce, initialState());

describe("room reducer", () => {
  test("replaying the demo script gives the expected final state", () => {
    const s = run(script);
    expect(s.phase).toBe("restored");
    expect(s.members.map((m) => m.persona)).toEqual(["postpaid", "prepaid", "remote"]);
    expect(personaOf(s, "c")).toBe("remote");
    expect(s.outage?.startMin).toBe(540);
    expect(s.outage?.endMin).toBe(780);
    expect(s.sent.map((b) => b.kind)).toEqual(["notice", "update", "restore"]);
    expect(s.sent[0].lines).toBe(45);
    const ents = entitlementsOf(s);
    expect(ents.every((e) => e.eligible && e.minutes === 240)).toBe(true);
  });

  test("every applied event adds an audit entry; ignored events add nothing", () => {
    const s = run(script);
    // 3 joins + cut(2 entries) + update + restore; the duplicate join is ignored
    expect(s.audit.length).toBe(7);
    expect(s.version).toBe(6);
    const again = reduce(s, { type: "restore" });
    expect(again).toBe(s);
  });

  test("set_rule recomputes entitlements and is logged", () => {
    const s = run(script);
    const t = reduce(s, { type: "set_rule", rules: { ...DEFAULT_RULES, excludedCauses: ["third_party_cut"] } });
    expect(entitlementsOf(t).every((e) => !e.eligible)).toBe(true);
    expect(t.audit.at(-1)?.type).toBe("set_rule");
    expect(t.audit.at(-1)?.detail).toContain("قطع كيبل");
  });

  test("reset keeps members and clears the outage", () => {
    const s = reduce(run(script), { type: "reset" });
    expect(s.phase).toBe("idle");
    expect(s.outage).toBeUndefined();
    expect(s.members.length).toBe(3);
    expect(s.rules).toEqual(DEFAULT_RULES);
  });

  test("ongoing outage entitlements grow with the clock", () => {
    const s = run([{ type: "cut" }, { type: "update" }]);
    expect(entitlementsOf(s)[0].minutes).toBe(120);
  });
});
