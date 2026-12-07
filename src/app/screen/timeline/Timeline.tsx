import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatTime } from "../../../core/messages";
import { STORY, type RoomState } from "../../../core/room";
import { calls, MIZAN, TODAY, visible, type FeedItem } from "./feeds";

const FROM = STORY.start;
const TO = STORY.etaTo + 15;

/**
 * The same outage twice: "today" against "with Mizan". Follows the live story
 * clock until someone drags the scrubber; double-click returns to live.
 */
export function Timeline({ state, affected }: { state: RoomState; affected: number }) {
  const live = state.phase === "idle" ? FROM - 1 : state.nowMin;
  const [scrub, setScrub] = useState<number | null>(null);
  useEffect(() => setScrub(null), [state.phase]);
  const at = scrub ?? live;

  return (
    <section data-timeline={at} className="rounded-2xl bg-surface border border-line p-4">
      <div className="flex items-center gap-4">
        <span className="text-sm text-muted w-24">{scrub === null ? "مباشر" : "إعادة"}</span>
        <input
          aria-label="الشريط الزمني"
          type="range"
          min={FROM}
          max={TO}
          step={5}
          value={Math.max(FROM, at)}
          onChange={(e) => setScrub(Number(e.target.value))}
          onDoubleClick={() => setScrub(null)}
          className="flex-1 accent-[var(--mz-amber)]"
          dir="ltr"
        />
        <span className="num text-2xl font-semibold w-36 text-left">{at < FROM ? "—" : formatTime(at, "ar")}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <Column title="اليوم" sub="بدون ميزان" items={visible(TODAY, at)} calls={calls(at, affected, false)} />
        <Column title="مع ميزان" sub="العطل نفسه" items={visible(MIZAN, at)} calls={calls(at, affected, true)} mizan />
      </div>
    </section>
  );
}

function Column({ title, sub, items, calls, mizan }: { title: string; sub: string; items: FeedItem[]; calls: number; mizan?: boolean }) {
  return (
    <div data-column={mizan ? "mizan" : "today"} className={`rounded-xl p-3 ${mizan ? "bg-surface-2" : "bg-bg/40"}`}>
      <div className="flex items-baseline justify-between">
        <div>
          <span className={`text-lg font-semibold ${mizan ? "text-balance" : ""}`}>{title}</span>
          <span className="text-sm text-muted"> · {sub}</span>
        </div>
        <div className="text-left">
          <div className={`num text-2xl font-bold ${mizan ? "text-balance" : "text-amber"}`}>{calls}</div>
          <div className="text-[11px] text-muted">اتصالات بالدعم · مثال توضيحي</div>
        </div>
      </div>
      <ul className="mt-2 space-y-1 min-h-[132px]">
        <AnimatePresence initial={false}>
          {items.map((i) => (
            <motion.li
              key={i.text}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`flex gap-2 text-[15px] ${i.tone === "bad" ? "text-amber" : i.tone === "good" ? "text-balance" : i.tone === "muted" ? "text-muted" : ""}`}
            >
              <span className="num text-muted w-16 shrink-0">{formatTime(i.atMin, "ar").replace(/ .*/, "")}</span>
              <span>{i.text}</span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
