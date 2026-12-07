import type { Billing, Cable, Line, PersonaKind, Service, Tower, World } from "./types";
export * from "./types";

/** Deterministic PRNG (mulberry32), so the same seed always gives the same neighbourhood. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STORY_DATE = "2026-12-08";
export const CUT_CABLE = "C2";

const CABLES: Cable[] = [
  { id: "C1", path: "M40 120 C 260 90, 520 150, 960 110", cutAt: { x: 500, y: 128 } },
  { id: "C2", path: "M40 300 C 300 260, 600 340, 960 300", cutAt: { x: 230, y: 287 } },
  { id: "C3", path: "M40 480 C 320 520, 640 450, 960 500", cutAt: { x: 520, y: 488 } },
];

const TOWERS: Tower[] = [
  { id: "T1", cableId: "C1", x: 200, y: 100 },
  { id: "T2", cableId: "C1", x: 520, y: 130 },
  { id: "T3", cableId: "C1", x: 820, y: 112 },
  { id: "T4", cableId: "C2", x: 380, y: 292 },
  { id: "T5", cableId: "C2", x: 620, y: 318 },
  { id: "T6", cableId: "C2", x: 860, y: 304 },
  { id: "T7", cableId: "C3", x: 260, y: 500 },
  { id: "T8", cableId: "C3", x: 700, y: 470 },
];

const PERSONA_SLOTS: { tower: string; persona: PersonaKind; billing: Billing; service: Service }[] = [
  { tower: "T4", persona: "postpaid", billing: "postpaid", service: "home" },
  { tower: "T5", persona: "prepaid", billing: "prepaid", service: "mobile" },
  { tower: "T6", persona: "remote", billing: "postpaid", service: "home" },
];

export function makeWorld(seed = 2026, linesPerTower = 15): World {
  const r = rng(seed);
  const lines: Line[] = [];
  let n = 0;
  for (const t of TOWERS) {
    for (let i = 0; i < linesPerTower; i++) {
      n++;
      const slot = i === 0 ? PERSONA_SLOTS.find((p) => p.tower === t.id) : undefined;
      const billing: Billing = slot?.billing ?? (r() < 0.55 ? "prepaid" : "postpaid");
      const service: Service = slot?.service ?? (billing === "prepaid" ? "mobile" : r() < 0.6 ? "home" : "mobile");
      const angle = r() * Math.PI * 2;
      const dist = 22 + r() * 70;
      const fee = billing === "prepaid" ? [55, 85, 115, 165][Math.floor(r() * 4)] : [149, 199, 299, 399][Math.floor(r() * 4)];
      const repeat = r() < 0.18;
      lines.push({
        id: `L${String(n).padStart(3, "0")}`,
        masked: `05•• ••• ${String(100 + Math.floor(r() * 900))}`,
        billing,
        service,
        towerId: t.id,
        x: Math.round(Math.min(980, Math.max(20, t.x + Math.cos(angle) * dist))),
        y: Math.round(Math.min(585, Math.max(20, t.y + Math.sin(angle) * dist * 0.8))),
        monthlyFee: fee,
        validityEndMin: billing === "prepaid" ? Math.round((3 + r() * 25) * 24 * 60) : undefined,
        pastOutages: slot ? [] : repeat ? [`2026-11-${String(10 + Math.floor(r() * 18)).padStart(2, "0")}T10:00:00+03:00`] : [],
        persona: slot?.persona,
      });
    }
  }
  return {
    operator: { nameAr: "مشغّل تجريبي", nameEn: "Demo Operator" },
    area: { nameAr: "حي الريحان", nameEn: "Al Rayhan district" },
    storyDate: STORY_DATE,
    towers: TOWERS,
    cables: CABLES,
    lines,
  };
}

export function towersOnCable(world: World, cableId: string): string[] {
  return world.towers.filter((t) => t.cableId === cableId).map((t) => t.id);
}

export function personaLine(world: World, persona: PersonaKind): Line {
  const line = world.lines.find((l) => l.persona === persona);
  if (!line) throw new Error(`no persona line ${persona}`);
  return line;
}
