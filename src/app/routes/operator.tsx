import { usePresenterParams } from "../presenter/usePresenter";
import { useRoom } from "../room/useRoom";
import { StatusBadge } from "../room/StatusBadge";
import { Logo } from "../../brand/Logo";
import { CAUSES } from "../../core/engine";
import { worldOf, type RoomEvent, type RoomState } from "../../core/room";
import { metrics } from "../operator/metrics";
import { AuditLog } from "../operator/AuditLog";
import { RuleEditor } from "../operator/rules/RuleEditor";
import { ExportButtons, PrintReport } from "../operator/export/Export";

export function OperatorRoute() {
  const { code, key, local } = usePresenterParams();
  const room = useRoom(local ? { code, role: "operator", local } : key ? { code, role: "operator", key } : null);
  if (!key && !local) return <main className="min-h-dvh grid place-items-center p-6 text-muted">لوحة المشغّل تُفتح من جهاز العارض (تحتاج مفتاح العرض).</main>;
  return (
    <main className="min-h-dvh bg-bg text-fg" data-phase={room.state?.phase}>
      <StatusBadge status={room.status} />
      {room.state ? <Dashboard state={room.state} send={room.send} code={code} /> : <div className="min-h-dvh grid place-items-center text-muted">جارٍ الاتصال…</div>}
      {room.error && <div className="fixed top-3 left-1/2 -translate-x-1/2 text-sm text-amber">{room.error}</div>}
    </main>
  );
}

function Dashboard({ state, send, code }: { state: RoomState; send: (e: RoomEvent) => boolean; code: string }) {
  const m = metrics(state);
  const world = worldOf(state);
  const kpis: [string, string | number, string?][] = [
    ["خطوط متأثرة", m.affected],
    ["رسائل وصلت", m.messagesSent],
    ["حقوق أُدّيت", m.paid ? `${m.eligible} / ${m.affected}` : "—", m.paid && m.eligible === m.affected ? "good" : undefined],
    ["ساعات لم تُحتسب", m.hoursReturned],
    ["صلاحيات مُددت", m.prepaidExtended],
    ["شهادات صدرت", m.certificates],
    ["خطوط بانقطاع متكرر (30 يومًا)", m.repeatLines],
  ];
  return (
    <>
      <div className="max-w-7xl mx-auto p-5 space-y-5 print:hidden">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Logo size={36} />
            <div>
              <div className="font-semibold">لوحة المشغّل · {world.operator.nameAr}</div>
              <div className="text-xs text-muted num">غرفة {code} · {state.outage ? `حالة ${state.outage.id} · ${CAUSES[state.outage.cause].ar}` : "لا عطل الآن"}</div>
            </div>
          </div>
          <ExportButtons state={state} />
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {kpis.map(([label, value, tone]) => (
            <div key={label} data-kpi={label} className="rounded-xl bg-surface border border-line p-3">
              <div className="text-xs text-muted">{label}</div>
              <div className={`mt-1 text-2xl font-semibold num ${tone === "good" ? "text-balance" : ""}`}>{value}</div>
            </div>
          ))}
        </section>

        <div className="grid lg:grid-cols-[360px_1fr] gap-5 items-start">
          <RuleEditor state={state} send={send} />
          <section className="rounded-2xl bg-surface border border-line p-4">
            <div className="flex items-baseline justify-between mb-2">
              <h2 className="font-semibold">سجل التدقيق</h2>
              <span className="text-xs text-muted">كل حدث بوقته وتفاصيله · {state.audit.length} سطرًا</span>
            </div>
            <AuditLog entries={state.audit} />
          </section>
        </div>
        <p className="text-xs text-muted text-center">بيانات محاكاة لمشغّل تجريبي.</p>
      </div>
      <PrintReport state={state} />
    </>
  );
}
