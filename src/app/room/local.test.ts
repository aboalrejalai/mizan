import { describe, expect, test } from "bun:test";
import { LocalRoom } from "./local";
import type { RoomState } from "../../core/room";

const tick = () => new Promise((r) => setTimeout(r, 20));

describe("local room", () => {
  test("an operator tab's event reaches the screen tab and comes back as state", async () => {
    let screen: RoomState | null = null;
    let operator: RoomState | null = null;
    const a = new LocalRoom("T", true, (s) => (screen = s), () => {});
    const b = new LocalRoom("T", false, (s) => (operator = s), () => {});
    await tick();
    expect(operator).not.toBeNull();
    a.send({ type: "cut" });
    await tick();
    expect(operator!.phase).toBe("outage");
    b.send({ type: "restore" });
    await tick();
    expect(screen!.phase).toBe("restored");
    expect(operator!.phase).toBe("restored");
    a.stop();
    b.stop();
  });
});
