import { CAUSES, type Cause, type Rules } from "../../../core/engine";
import type { RoomEvent, RoomState } from "../../../core/room";

const MIN_OPTIONS = [0, 15, 30, 60, 120];

/** The operator decides the rule; Mizan only applies it (IDEA.md). Every change is a logged `set_rule` event. */
export function RuleEditor({ state, send }: { state: RoomState; send: (e: RoomEvent) => boolean }) {
  const r = state.rules;
  const apply = (next: Rules) => send({ type: "set_rule", rules: next });
  const toggle = (c: Cause) =>
    apply({ ...r, excludedCauses: r.excludedCauses.includes(c) ? r.excludedCauses.filter((x) => x !== c) : [...r.excludedCauses, c] });

  return (
    <section data-rules className="rounded-2xl bg-surface border border-line p-4 space-y-4">
      <div>
        <h2 className="font-semibold">قاعدة الاستحقاق</h2>
        <p className="text-xs text-muted">التنظيمات لا تحدد معادلة. القرار للمشغّل، والنظام ينفذه فورًا على كل الخطوط.</p>
      </div>

      <label className="block space-y-1">
        <span className="text-sm">الحد الأدنى لمدة الانقطاع</span>
        <select
          data-rule-min
          value={r.minDurationMinutes}
          onChange={(e) => apply({ ...r, minDurationMinutes: Number(e.target.value) })}
          className="w-full rounded-lg bg-surface-2 border border-line px-3 py-2"
        >
          {MIN_OPTIONS.map((m) => (
            <option key={m} value={m}>{m === 0 ? "بلا حد أدنى" : `${m} دقيقة`}</option>
          ))}
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm mb-1">أسباب مستثناة من الاستحقاق</legend>
        {(Object.keys(CAUSES) as Cause[]).map((c) => {
          const current = state.outage?.cause === c;
          return (
            <label key={c} className={`flex items-center gap-3 rounded-lg px-3 py-2 ${current ? "bg-amber-soft" : "bg-surface-2"}`}>
              <input data-rule-cause={c} type="checkbox" checked={r.excludedCauses.includes(c)} onChange={() => toggle(c)} className="size-4 accent-[var(--mz-amber)]" />
              <span className="flex-1">{CAUSES[c].ar}</span>
              {current && <span className="text-xs text-amber">سبب العطل الحالي</span>}
            </label>
          );
        })}
      </fieldset>

      <div className="text-xs text-muted space-y-1">
        <div>المفوتر: لا تُحتسب فترة الانقطاع (البند 14-1).</div>
        <div>مسبق الدفع: تُمدد الصلاحية بمدة الانقطاع.</div>
        <div>عدّاد التكرار: آخر {r.repeatWindowDays} يومًا.</div>
      </div>
    </section>
  );
}
