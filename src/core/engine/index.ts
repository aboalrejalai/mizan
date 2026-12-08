import type { Line, World } from "../sim/types";
import defaultRulesJson from "../rules/default.json";

export type Cause = "third_party_cut" | "weather" | "equipment" | "power";

export const CAUSES: Record<Cause, { ar: string; en: string }> = {
  third_party_cut: { ar: "قطع كيبل من طرف ثالث", en: "third-party cable cut" },
  weather: { ar: "أحوال جوية", en: "weather" },
  equipment: { ar: "عطل في المعدات", en: "equipment fault" },
  power: { ar: "انقطاع كهرباء", en: "power failure" },
};

/** The operator's rule, kept as data so it can be changed live (REQ-001). */
export interface Rules {
  minDurationMinutes: number;
  excludedCauses: Cause[];
  postpaid: "no_charge";
  prepaid: "extend_validity";
  repeatWindowDays: number;
}

export const DEFAULT_RULES = defaultRulesJson as Rules;

/** Times are story minutes from midnight of world.storyDate (540 = 09:00). */
export interface Outage {
  id: string;
  cause: Cause;
  cableId: string;
  towers: string[];
  startMin: number;
  endMin?: number;
  etaFromMin: number;
  etaToMin: number;
  nextUpdateMin: number;
}

export type Ineligible = "below_min" | "excluded_cause";

export interface Entitlement {
  lineId: string;
  minutes: number;
  eligible: boolean;
  reason?: Ineligible;
  kind: "no_charge" | "extend_validity";
  /** postpaid: prorated fee not charged, SAR (operator view only) */
  amountSar: number;
  /** prepaid: minutes added to validity */
  extensionMinutes: number;
  /** outages on this line inside the repeat window, this one included */
  repeatCount: number;
}

export function affectedLines(world: World, outage: Pick<Outage, "towers">): Line[] {
  const set = new Set(outage.towers);
  return world.lines.filter((l) => set.has(l.towerId));
}

export function outageMinutes(outage: Outage, nowMin: number): number {
  return Math.max(0, (outage.endMin ?? nowMin) - outage.startMin);
}

export function storyIso(storyDate: string, min: number): string {
  const h = String(Math.floor(min / 60)).padStart(2, "0");
  const m = String(Math.round(min % 60)).padStart(2, "0");
  return `${storyDate}T${h}:${m}:00+03:00`;
}

function repeatCount(line: Line, storyDate: string, windowDays: number): number {
  const at = Date.parse(`${storyDate}T00:00:00+03:00`);
  const from = at - windowDays * 86_400_000;
  return line.pastOutages.filter((iso) => {
    const t = Date.parse(iso);
    return t >= from && t <= at;
  }).length + 1;
}

export function entitlementFor(line: Line, outage: Outage, rules: Rules, nowMin: number, storyDate: string): Entitlement {
  const minutes = outageMinutes(outage, nowMin);
  const kind = line.billing === "prepaid" ? "extend_validity" : "no_charge";
  let reason: Ineligible | undefined;
  if (rules.excludedCauses.includes(outage.cause)) reason = "excluded_cause";
  else if (minutes < rules.minDurationMinutes) reason = "below_min";
  const eligible = !reason;
  const amountSar = eligible && kind === "no_charge" ? Math.round(((line.monthlyFee * minutes) / (30 * 24 * 60)) * 100) / 100 : 0;
  return {
    lineId: line.id,
    minutes,
    eligible,
    reason,
    kind,
    amountSar,
    extensionMinutes: eligible && kind === "extend_validity" ? minutes : 0,
    repeatCount: repeatCount(line, storyDate, rules.repeatWindowDays),
  };
}

export function computeEntitlements(world: World, outage: Outage, rules: Rules, nowMin: number): Entitlement[] {
  return affectedLines(world, outage).map((l) => entitlementFor(l, outage, rules, nowMin, world.storyDate));
}

export interface Totals {
  lines: number;
  eligible: number;
  minutesLost: number;
  minutesReturned: number;
  amountSar: number;
}

export function totals(ents: Entitlement[]): Totals {
  return ents.reduce<Totals>(
    (t, e) => ({
      lines: t.lines + 1,
      eligible: t.eligible + (e.eligible ? 1 : 0),
      minutesLost: t.minutesLost + e.minutes,
      minutesReturned: t.minutesReturned + (e.eligible ? e.minutes : 0),
      amountSar: Math.round((t.amountSar + e.amountSar) * 100) / 100,
    }),
    { lines: 0, eligible: 0, minutesLost: 0, minutesReturned: 0, amountSar: 0 },
  );
}
