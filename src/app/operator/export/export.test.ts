import { describe, expect, test } from "bun:test";
import { initialState, reduce, type RoomEvent } from "../../../core/room";
import { metrics } from "../metrics";
import { auditCsv, linesCsv, toCsv } from "./csv";

const s = ([{ type: "cut" }, { type: "update" }, { type: "restore" }] as RoomEvent[]).reduce(reduce, initialState());

describe("export", () => {
  test("audit CSV has one row per log entry plus a header", () => {
    expect(auditCsv(s.audit).split("\n").length).toBe(s.audit.length + 1);
  });
  test("line CSV has one row per affected line", () => {
    expect(linesCsv(metrics(s).records).split("\n").length).toBe(46);
  });
  test("cells with commas and quotes are escaped", () => {
    expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""');
  });
});
