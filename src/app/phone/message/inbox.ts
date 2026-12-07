import { entitlementsOf, worldOf, type RoomState } from "../../../core/room";
import { noticeMessage, restoreMessage, updateMessage, type Lang, type Message } from "../../../core/messages";
import type { Line } from "../../../core/sim/types";

export interface InboxItem extends Message {
  id: string;
  atMin: number;
}

/** The messages this line has received so far, derived from room state (nothing stored on the phone). */
export function inboxFor(state: RoomState, line: Line, lang: Lang): InboxItem[] {
  const { outage } = state;
  if (!outage || !outage.towers.includes(line.towerId)) return [];
  const op = worldOf(state).operator;
  const ent = entitlementsOf(state).find((e) => e.lineId === line.id);
  return state.sent.map((b, i) => {
    const m =
      b.kind === "notice"
        ? noticeMessage(op, { ...outage, nextUpdateMin: 660 }, lang)
        : b.kind === "update"
          ? updateMessage(op, outage, lang)
          : restoreMessage(op, line, ent!, lang, line.persona === "remote");
    return { ...m, id: `${outage.id}-${i}-${b.kind}`, atMin: b.atMin };
  });
}
