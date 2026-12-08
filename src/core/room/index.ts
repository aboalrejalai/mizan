import { CUT_CABLE, makeWorld, towersOnCable } from "../sim";
import type { PersonaKind, World } from "../sim/types";
import { affectedLines, CAUSES, computeEntitlements, DEFAULT_RULES, totals, type Cause, type Entitlement, type Outage, type Rules } from "../engine";
import type { MessageKind } from "../messages";
import type { Cert } from "../cert";

export const PERSONA_ORDER: PersonaKind[] = ["postpaid", "prepaid", "remote"];

/** Story times for the demo outage (minutes from midnight). */
export const STORY = { start: 540, update: 660, etaFrom: 720, etaTo: 780 } as const;

export type RoomEvent =
  | { type: "join"; memberId: string }
  | { type: "cut"; cause?: Cause }
  | { type: "update" }
  | { type: "restore" }
  | { type: "set_rule"; rules: Rules }
  | { type: "reset" };

export type EventType = RoomEvent["type"];

export interface Member {
  id: string;
  persona: PersonaKind;
}

export interface SentBatch {
  kind: MessageKind;
  atMin: number;
  lines: number;
}

export interface AuditEntry {
  seq: number;
  atMin: number;
  type: EventType;
  detail: string;
}

export interface RoomState {
  seed: number;
  version: number;
  phase: "idle" | "outage" | "restored";
  rules: Rules;
  outage?: Outage;
  /** story clock */
  nowMin: number;
  members: Member[];
  sent: SentBatch[];
  audit: AuditEntry[];
  /** signed outage certificates, added by the server on restore (not by the reducer) */
  certificates?: Cert[];
}

export function initialState(seed = 2026): RoomState {
  return { seed, version: 0, phase: "idle", rules: DEFAULT_RULES, nowMin: STORY.start - 5, members: [], sent: [], audit: [] };
}

const worlds = new Map<number, World>();
export function worldOf(state: Pick<RoomState, "seed">): World {
  let w = worlds.get(state.seed);
  if (!w) worlds.set(state.seed, (w = makeWorld(state.seed)));
  return w;
}

function audit(s: RoomState, type: EventType, detail: string): RoomState {
  return { ...s, audit: [...s.audit, { seq: s.audit.length + 1, atMin: s.nowMin, type, detail }] };
}

function rulesDetail(r: Rules): string {
  const ex = r.excludedCauses.length ? r.excludedCauses.map((c) => CAUSES[c].ar).join("، ") : "لا شيء";
  return `القاعدة: الحد الأدنى ${r.minDurationMinutes} دقيقة · الأسباب المستثناة: ${ex}`;
}

/** Pure reducer shared by the Durable Object and the offline mode. Unknown or out-of-phase events change nothing. */
export function reduce(state: RoomState, event: RoomEvent): RoomState {
  const s = reduceInner(state, event);
  return s === state ? state : { ...s, version: state.version + 1 };
}

function reduceInner(s: RoomState, e: RoomEvent): RoomState {
  const world = worldOf(s);
  switch (e.type) {
    case "join": {
      if (!e.memberId || s.members.some((m) => m.id === e.memberId)) return s;
      const persona = PERSONA_ORDER[s.members.length % PERSONA_ORDER.length];
      const label = { postpaid: "مفوتر", prepaid: "مسبق الدفع", remote: "موظف عن بُعد" }[persona];
      return audit({ ...s, members: [...s.members, { id: e.memberId, persona }] }, "join", `انضم مشترك (${label})`);
    }
    case "cut": {
      if (s.phase === "outage") return s;
      const outage: Outage = {
        id: `O-${s.seed}-${s.audit.length + 1}`,
        cause: e.cause ?? "third_party_cut",
        cableId: CUT_CABLE,
        towers: towersOnCable(world, CUT_CABLE),
        startMin: STORY.start,
        etaFromMin: STORY.etaFrom,
        etaToMin: STORY.etaTo,
        nextUpdateMin: STORY.update,
      };
      const n = affectedLines(world, outage).length;
      const next: RoomState = { ...s, phase: "outage", outage, nowMin: STORY.start, sent: [], certificates: undefined };
      const cut = audit(next, "cut", `رُصد عطل: ${CAUSES[outage.cause].ar} · ${outage.towers.length} أبراج · ${n} خطًا متأثرًا`);
      return audit({ ...cut, nowMin: STORY.start + 5, sent: [{ kind: "notice", atMin: STORY.start + 5, lines: n }] }, "cut", `أُرسلت رسالة الإبلاغ إلى ${n} خطًا`);
    }
    case "update": {
      if (s.phase !== "outage" || !s.outage) return s;
      const n = affectedLines(world, s.outage).length;
      const atMin = Math.max(s.nowMin, s.outage.nextUpdateMin);
      const outage = { ...s.outage, nextUpdateMin: s.outage.etaFromMin };
      return audit({ ...s, outage, nowMin: atMin, sent: [...s.sent, { kind: "update", atMin, lines: n }] }, "update", `أُرسلت رسالة التحديث في موعدها إلى ${n} خطًا`);
    }
    case "restore": {
      if (s.phase !== "outage" || !s.outage) return s;
      const outage = { ...s.outage, endMin: s.outage.etaToMin };
      const nowMin = outage.endMin;
      const t = totals(computeEntitlements(world, outage, s.rules, nowMin));
      const next = { ...s, phase: "restored" as const, outage, nowMin, sent: [...s.sent, { kind: "restore" as const, atMin: nowMin, lines: t.lines }] };
      return audit(next, "restore", `عادت الخدمة · أُدّي الحق لـ ${t.eligible} من ${t.lines} خطًا · ${Math.round(t.minutesReturned / 60)} ساعة لم تُحتسب`);
    }
    case "set_rule": {
      return audit({ ...s, rules: e.rules }, "set_rule", rulesDetail(e.rules));
    }
    case "reset": {
      return { ...initialState(s.seed), members: s.members, version: s.version };
    }
  }
}

export function entitlementsOf(s: RoomState): Entitlement[] {
  return s.outage ? computeEntitlements(worldOf(s), s.outage, s.rules, s.nowMin) : [];
}

export function personaOf(s: RoomState, memberId: string): PersonaKind | undefined {
  return s.members.find((m) => m.id === memberId)?.persona;
}

/** Which events each role may send; enforced by the room server. */
export const ROLE_EVENTS: Record<"presenter" | "operator" | "member", EventType[]> = {
  presenter: ["join", "cut", "update", "restore", "set_rule", "reset"],
  operator: ["set_rule"],
  member: ["join"],
};

export function isRoomEvent(x: unknown): x is RoomEvent {
  if (!x || typeof x !== "object") return false;
  const t = (x as { type?: unknown }).type;
  return t === "join" || t === "cut" || t === "update" || t === "restore" || t === "set_rule" || t === "reset";
}
