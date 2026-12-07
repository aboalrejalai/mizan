import { affectedLines, totals, type Entitlement } from "../../core/engine";
import { entitlementsOf, worldOf, type RoomState } from "../../core/room";
import type { Line } from "../../core/sim/types";

export interface LineRecord {
  line: Line;
  ent: Entitlement;
  messages: number;
  certificate: boolean;
}

/** Everything the dashboard shows, derived from room state (nothing kept on the page). */
export function metrics(state: RoomState) {
  const world = worldOf(state);
  const ents = entitlementsOf(state);
  const t = totals(ents);
  const lines = state.outage ? affectedLines(world, state.outage) : [];
  const byLine = new Map(ents.map((e) => [e.lineId, e]));
  const certs = new Set((state.certificates ?? []).map((c) => c.lineId));
  const records: LineRecord[] = lines.map((line) => ({
    line,
    ent: byLine.get(line.id)!,
    messages: state.sent.length,
    certificate: certs.has(line.id),
  }));
  const paid = state.phase === "restored";
  return {
    affected: lines.length,
    messagesSent: state.sent.reduce((n, b) => n + b.lines, 0),
    eligible: t.eligible,
    hoursReturned: paid ? Math.round(t.minutesReturned / 60) : 0,
    sarNotCharged: paid ? t.amountSar : 0,
    prepaidExtended: paid ? ents.filter((e) => e.eligible && e.kind === "extend_validity").length : 0,
    certificates: certs.size,
    repeatLines: ents.filter((e) => e.repeatCount >= 2).length,
    records,
    paid,
  };
}
