import { useEffect, useState } from "react";
import { animate, motion, useSpring, useTransform } from "motion/react";
import { totals } from "../../../core/engine";
import { entitlementsOf, type RoomState } from "../../../core/room";
import { tilt } from "./tilt";

function hours(min: number) {
  return String(Math.round(min / 60));
}

/**
 * The scale (الميزان). Right pan: hours customers lost. Left pan: hours returned.
 * On restore the returned hours count up line by line, and the beam settles with spring physics.
 */
export function Scale({ state }: { state: RoomState }) {
  const t = totals(entitlementsOf(state));
  const lost = t.minutesLost;
  const target = state.phase === "restored" ? t.minutesReturned : 0;
  const [returned, setReturned] = useState(0);

  useEffect(() => {
    const ctl = animate(returned, target, { duration: target > returned ? 3.2 : 0.4, ease: "easeInOut", onUpdate: (v) => setReturned(v) });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const angle = useSpring(0, { stiffness: 60, damping: 7, mass: 1.4 });
  useEffect(() => {
    // RTL: the lost pan sits on the right, so a heavier lost pan tilts the beam clockwise.
    angle.set(tilt(lost, returned));
  }, [lost, returned, angle]);
  const counter = useTransform(angle, (a) => -a);

  const balanced = state.phase === "restored" && lost > 0 && Math.abs(lost - returned) < 1;
  const tone = balanced ? "var(--mz-balance)" : state.phase === "outage" ? "var(--mz-amber)" : "var(--mz-fg)";

  return (
    <div data-scale data-tilt={tilt(lost, returned)} data-balanced={balanced || undefined} className="flex flex-col items-center">
      <svg viewBox="0 0 400 300" className="w-full max-w-[460px]" aria-label="الميزان">
        {/* stand: the bowl of ن */}
        <path d="M120 200c0 44 36 80 80 80s80-36 80-80" fill="none" stroke="var(--mz-fg)" strokeWidth="14" strokeLinecap="round" opacity="0.9" />
        <path d="M200 100V200" stroke="var(--mz-fg)" strokeWidth="6" opacity="0.5" />
        <motion.g style={{ rotate: angle, originX: "200px", originY: "100px" }}>
          <path d="M40 100H360" stroke={tone} strokeWidth="9" strokeLinecap="round" style={{ transition: "stroke 600ms" }} />
          {/* pans hang straight: counter-rotate around their hook */}
          <motion.g style={{ rotate: counter, originX: "350px", originY: "100px" }}>
            <Pan x={350} label="ما خسره العملاء" value={hours(lost)} tone={state.phase === "outage" ? "var(--mz-amber)" : "var(--mz-muted)"} />
          </motion.g>
          <motion.g style={{ rotate: counter, originX: "50px", originY: "100px" }}>
            <Pan x={50} label="ما عاد إليهم" value={hours(returned)} tone={balanced ? "var(--mz-balance)" : "var(--mz-muted)"} />
          </motion.g>
        </motion.g>
        {/* the dot of ن = the pivot */}
        <circle cx="200" cy="100" r="15" fill={balanced ? "var(--mz-balance)" : "var(--mz-amber)"} style={{ transition: "fill 600ms" }} />
      </svg>
      <div className="mt-1 text-center h-8">
        {balanced ? (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-balance text-xl font-semibold">
            اعتدل الميزان: أُدّي الحق قبل أن يُطلب
          </motion.div>
        ) : state.phase === "restored" && t.minutesReturned === 0 ? (
          <div className="text-amber text-lg">القاعدة الحالية لا تؤدي حقًا لهذا العطل</div>
        ) : state.phase === "outage" ? (
          <div className="text-muted text-lg">ساعات انقطاع تتراكم على {t.lines} خطًا</div>
        ) : null}
      </div>
    </div>
  );
}

function Pan({ x, label, value, tone }: { x: number; label: string; value: string; tone: string }) {
  return (
    <g>
      <path d={`M${x} 100 L${x - 34} 168 M${x} 100 L${x + 34} 168`} stroke="var(--mz-muted)" strokeWidth="2" />
      <path d={`M${x - 46} 168 H${x + 46} a46 26 0 0 1 -92 0z`} fill={tone} opacity="0.9" style={{ transition: "fill 600ms" }} />
      <text x={x} y={222} textAnchor="middle" fontSize="15" fill="var(--mz-muted)">{label}</text>
      <text x={x} y={252} textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--mz-fg)">{value} ساعة</text>
    </g>
  );
}
