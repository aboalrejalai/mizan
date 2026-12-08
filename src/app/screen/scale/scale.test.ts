import { describe, expect, test } from "bun:test";
import { MAX_TILT, tilt } from "./tilt";

describe("scale tilt", () => {
  test("level when nothing is lost", () => expect(tilt(0, 0)).toBe(0));
  test("level when returned equals lost", () => expect(tilt(240, 240)).toBe(0));
  test("full tilt when nothing returned", () => expect(tilt(240, 0)).toBe(MAX_TILT));
  test("half way", () => expect(tilt(240, 120)).toBe(MAX_TILT / 2));
  test("never past the limits", () => {
    expect(tilt(100, 300)).toBe(0);
    expect(tilt(100, -5)).toBe(MAX_TILT);
  });
});
