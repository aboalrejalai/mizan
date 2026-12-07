import { useEffect, useRef, useState } from "react";
import { formatDuration } from "../../../core/messages";

function split(sec: number) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return { d, h, m, s };
}

/**
 * Validity counter for the prepaid persona. It ticks in real time; while the
 * line has no service it freezes; after restore it adds the extension.
 */
export function ValidityCounter({ baseMinutes, frozen, extensionMinutes }: { baseMinutes: number; frozen: boolean; extensionMinutes: number }) {
  const [remaining, setRemaining] = useState(baseMinutes * 60);
  const applied = useRef(0);

  useEffect(() => {
    if (frozen) return;
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [frozen]);

  useEffect(() => {
    const add = extensionMinutes - applied.current;
    if (add !== 0) {
      applied.current = extensionMinutes;
      setRemaining((r) => r + add * 60);
    }
  }, [extensionMinutes]);

  const { d, h, m, s } = split(remaining);
  return (
    <section data-validity={remaining} data-frozen={frozen} className={`rounded-2xl border p-4 transition-colors ${frozen ? "border-navy bg-surface-2" : "border-line bg-surface"}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">صلاحية باقتك</span>
        {frozen ? (
          <span className="text-xs font-semibold text-navy">❄︎ متوقفة وقت العطل</span>
        ) : extensionMinutes > 0 ? (
          <span className="text-xs font-semibold text-balance">+{formatDuration(extensionMinutes, "ar")}</span>
        ) : (
          <span className="text-xs text-muted">تعمل</span>
        )}
      </div>
      <div className={`mt-2 flex gap-3 justify-center num ${frozen ? "text-navy mz-frost" : ""}`} dir="ltr">
        {[
          [d, "يوم"],
          [h, "ساعة"],
          [m, "دقيقة"],
          [s, "ثانية"],
        ].map(([v, l]) => (
          <div key={l as string} className="text-center">
            <div className="text-3xl font-semibold tabular-nums">{String(v).padStart(2, "0")}</div>
            <div className="text-[11px] text-muted">{l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
