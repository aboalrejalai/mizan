import type { RoomEvent, RoomState } from "../../core/room";

const buttons: { label: string; hint: string; event: RoomEvent; when: (s: RoomState) => boolean }[] = [
  { label: "قطع الكيبل", hint: "C", event: { type: "cut" }, when: (s) => s.phase !== "outage" },
  { label: "رسالة التحديث", hint: "U", event: { type: "update" }, when: (s) => s.phase === "outage" },
  { label: "عودة الخدمة", hint: "R", event: { type: "restore" }, when: (s) => s.phase === "outage" },
  { label: "إعادة العرض", hint: "0", event: { type: "reset" }, when: () => true },
];

export function PresenterPanel({ state, send, code, local, offline }: { state: RoomState; send: (e: RoomEvent) => boolean; code: string; local: boolean; offline: boolean }) {
  return (
    <div className="fixed bottom-4 left-4 z-40 rounded-xl border border-line bg-surface/95 backdrop-blur p-3 shadow-xl w-60 space-y-2">
      <div className="flex justify-between text-xs text-muted">
        <span>لوحة العارض</span>
        <span dir="ltr" className="num">{local ? "LOCAL" : `room ${code}`} · v{state.version}</span>
      </div>
      {buttons.map((b) => (
        <button
          key={b.hint}
          disabled={!b.when(state)}
          onClick={() => send(b.event)}
          className="w-full flex justify-between items-center rounded-lg px-3 py-2 bg-surface-2 hover:bg-line disabled:opacity-35 text-sm"
        >
          <span>{b.label}</span>
          <kbd className="text-xs text-muted">{b.hint}</kbd>
        </button>
      ))}
      {offline && !local && (
        <a href={`/screen?room=${code}&local=1`} className="block text-center w-full rounded-lg px-3 py-2 bg-amber-soft text-amber text-sm font-semibold">
          الإنترنت متقطع: انتقل للوضع المحلي
        </a>
      )}
      {local && (
        <a href={`/screen?room=${code}&local=0`} className="block text-center w-full rounded-lg px-3 py-2 bg-surface-2 text-xs">
          الوضع المحلي يعمل · العودة للغرفة الحية
        </a>
      )}
      <p className="text-[11px] text-muted">P لإخفاء اللوحة · M لعرض الجوالات</p>
    </div>
  );
}
