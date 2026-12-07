import { useMemo } from "react";
import { motion } from "motion/react";
import { affectedLines } from "../../../core/engine";
import { worldOf, type RoomState } from "../../../core/room";

const W = 1000;
const H = 600;

/** Our own SVG map (D4): towers, cables and one dot per line; the cut plays out on it. */
export function NeighbourhoodMap({ state }: { state: RoomState }) {
  const world = worldOf(state);
  const outage = state.outage;
  const cut = world.cables.find((c) => c.id === outage?.cableId);
  const affected = useMemo(() => new Set(outage ? affectedLines(world, outage).map((l) => l.id) : []), [world, outage]);
  const down = state.phase === "outage";
  const restored = state.phase === "restored";
  const notified = state.sent.length > 0;

  return (
    <div className="relative w-full h-full min-h-[320px]">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 w-full h-full" role="img" aria-label={`خريطة ${world.area.nameAr}`}>
        <defs>
          <radialGradient id="mz-glow">
            <stop offset="0%" stopColor="var(--mz-amber)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--mz-amber)" stopOpacity="0" />
          </radialGradient>
          <pattern id="mz-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="var(--mz-line)" strokeWidth="0.6" opacity="0.5" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#mz-grid)" />

        {/* blocks of the district */}
        {[[90, 170, 260, 80], [420, 180, 200, 70], [700, 170, 220, 90], [110, 350, 230, 90], [450, 360, 180, 70], [720, 360, 200, 80]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="10" fill="var(--mz-surface)" opacity="0.55" />
        ))}

        {/* outage glow over affected towers */}
        {outage &&
          world.towers
            .filter((t) => outage.towers.includes(t.id))
            .map((t) => (
              <motion.circle key={`g${t.id}`} cx={t.x} cy={t.y} r={130} fill="url(#mz-glow)" initial={{ opacity: 0 }} animate={{ opacity: down ? 1 : 0 }} transition={{ duration: 1.2 }} />
            ))}

        {/* cables */}
        {world.cables.map((c) => {
          const isCut = c.id === cut?.id && down;
          return (
            <g key={c.id}>
              <path d={c.path} fill="none" stroke={isCut ? "var(--mz-amber)" : "var(--mz-navy)"} strokeWidth={isCut ? 3 : 2.5} strokeDasharray={isCut ? "10 8" : undefined} opacity={isCut ? 1 : 0.55} />
            </g>
          );
        })}

        {/* line dots: go out one by one, come back on restore */}
        {world.lines.map((l) => {
          const hit = affected.has(l.id);
          const off = hit && down;
          const dist = cut ? Math.hypot(l.x - cut.cutAt.x, l.y - cut.cutAt.y) : 0;
          return (
            <circle
              key={l.id}
              data-line={l.id}
              data-off={off || undefined}
              cx={l.x}
              cy={l.y}
              r={4}
              fill={off ? "var(--mz-muted)" : hit && restored ? "var(--mz-balance)" : "var(--mz-fg)"}
              opacity={off ? 0.25 : 0.85}
              style={{ transition: `fill 400ms, opacity 400ms`, transitionDelay: `${hit ? Math.round(dist * (down ? 2.2 : 1.2)) + (down ? 1600 : 0) : 0}ms` }}
            />
          );
        })}

        {/* notice ripples from affected towers */}
        {notified &&
          down &&
          world.towers
            .filter((t) => outage?.towers.includes(t.id))
            .map((t, i) => (
              <motion.circle
                key={`r${t.id}-${state.sent.length}`}
                cx={t.x}
                cy={t.y}
                fill="none"
                stroke="var(--mz-amber)"
                strokeWidth="2"
                initial={{ r: 10, opacity: 0.9 }}
                animate={{ r: 110, opacity: 0 }}
                transition={{ duration: 1.8, delay: 2.6 + i * 0.2, repeat: 2, ease: "easeOut" }}
              />
            ))}

        {/* towers */}
        {world.towers.map((t) => {
          const dark = down && outage?.towers.includes(t.id);
          return (
            <g key={t.id} transform={`translate(${t.x} ${t.y})`}>
              <path d="M0 -18 L-9 10 M0 -18 L9 10 M-6 0 H6" stroke={dark ? "var(--mz-amber)" : "var(--mz-fg)"} strokeWidth="2.5" strokeLinecap="round" />
              <circle cy={-20} r={4} fill={dark ? "var(--mz-amber)" : "var(--mz-balance)"} />
            </g>
          );
        })}

        {/* the digger and the cut */}
        {cut && (state.phase !== "idle") && (
          <g>
            <motion.g initial={{ x: cut.cutAt.x - 260, y: cut.cutAt.y + 70, opacity: 1 }} animate={{ x: cut.cutAt.x - 8, y: cut.cutAt.y + 22, opacity: restored ? 0 : 1 }} transition={{ duration: 1.4, ease: "easeOut" }}>
              <Digger />
            </motion.g>
            {down && (
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 1] }} transition={{ delay: 1.4, duration: 0.5 }} style={{ originX: `${cut.cutAt.x}px`, originY: `${cut.cutAt.y}px` }}>
                <path d={`M${cut.cutAt.x - 10} ${cut.cutAt.y - 10} L${cut.cutAt.x + 10} ${cut.cutAt.y + 10} M${cut.cutAt.x + 10} ${cut.cutAt.y - 10} L${cut.cutAt.x - 10} ${cut.cutAt.y + 10}`} stroke="var(--mz-amber)" strokeWidth="4" strokeLinecap="round" />
              </motion.g>
            )}
          </g>
        )}
      </svg>

      <div className="absolute bottom-3 right-3 rounded-xl bg-surface/90 border border-line px-4 py-2 text-sm">
        <span className="text-muted">{world.area.nameAr} · </span>
        <span data-affected={affected.size} className="num font-semibold">
          {state.phase === "idle" ? `${world.lines.length} خطًا تعمل` : `${affected.size} خطًا متأثرًا`}
        </span>
      </div>
    </div>
  );
}

function Digger() {
  return (
    <g>
      <rect x="-34" y="-12" width="40" height="18" rx="4" fill="var(--mz-amber)" />
      <rect x="-28" y="-26" width="18" height="14" rx="3" fill="var(--mz-amber)" opacity="0.85" />
      <path d="M6 -6 L26 -26 L40 -8" stroke="var(--mz-amber)" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M36 -10 l10 6 l-8 6 z" fill="var(--mz-amber)" />
      <rect x="-38" y="6" width="48" height="8" rx="4" fill="var(--mz-muted)" />
    </g>
  );
}
