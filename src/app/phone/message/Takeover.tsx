import { useEffect } from "react";
import { formatTime } from "../../../core/messages";
import type { InboxItem } from "./inbox";
import { buzz, chime } from "../sound";

/** Full-screen incoming message: flash, chime and vibration where the phone allows it. */
export function Takeover({ item, channel, onClose, onCertificate }: { item: InboxItem; channel: string; onClose: () => void; onCertificate?: () => void }) {
  const good = item.kind === "restore";
  useEffect(() => {
    chime(good ? "good" : "alert");
    buzz(good ? "good" : "alert");
  }, [item.id, good]);
  const en = item.lang === "en";
  return (
    <div data-takeover={item.kind} className="fixed inset-0 z-50 flex flex-col" dir={en ? "ltr" : "rtl"}>
      <div className={`absolute inset-0 mz-flash ${good ? "bg-balance" : "bg-amber"}`} aria-hidden />
      <div className="relative flex-1 flex flex-col justify-end p-5 pb-8 bg-gradient-to-t from-bg via-bg/95 to-bg/60">
        <div className="rounded-3xl bg-surface border border-line shadow-2xl p-5 space-y-3 mz-rise">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="font-medium text-fg">{item.from}</span>
            <span>{channel} · <span className="num">{formatTime(item.atMin, item.lang)}</span></span>
          </div>
          <h2 className={`text-2xl font-bold ${good ? "text-balance" : "text-amber"}`}>{item.title}</h2>
          <p className="text-lg leading-relaxed">{item.body}</p>
          {item.certificate && onCertificate && (
            <button onClick={onCertificate} className="w-full rounded-xl bg-balance-soft text-balance font-semibold py-3">
              {en ? "Open outage certificate" : "شهادة الانقطاع"}
            </button>
          )}
          <button onClick={onClose} className="w-full rounded-xl bg-surface-2 py-3 font-medium">{en ? "OK" : "حسنًا"}</button>
        </div>
      </div>
    </div>
  );
}
