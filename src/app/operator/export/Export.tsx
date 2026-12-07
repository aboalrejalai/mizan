import { formatDuration, formatTime } from "../../../core/messages";
import { CAUSES } from "../../../core/engine";
import { worldOf, type RoomState } from "../../../core/room";
import { metrics } from "../metrics";
import { AuditLog } from "../AuditLog";
import { auditCsv, linesCsv } from "./csv";

function download(name: string, csv: string) {
  // BOM so Excel opens Arabic text correctly
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportButtons({ state }: { state: RoomState }) {
  const id = state.outage?.id ?? "no-outage";
  return (
    <div className="flex gap-2">
      <button data-export-print onClick={() => window.print()} className="rounded-lg bg-navy text-bg px-4 py-2 text-sm font-semibold">
        تقرير جاهز للهيئة (PDF)
      </button>
      <button data-export-csv onClick={() => download(`mizan-audit-${id}.csv`, auditCsv(state.audit))} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
        السجل CSV
      </button>
      <button onClick={() => download(`mizan-lines-${id}.csv`, linesCsv(metrics(state).records))} className="rounded-lg bg-surface-2 px-3 py-2 text-sm">
        الخطوط CSV
      </button>
    </div>
  );
}

/** Print-only report: summary, rule in force, per-line entitlements and the full audit log. */
export function PrintReport({ state }: { state: RoomState }) {
  const m = metrics(state);
  const world = worldOf(state);
  const o = state.outage;
  return (
    <article data-print-report className="hidden print:block p-8 text-black bg-white text-sm space-y-5" data-theme="light">
      <header className="border-b pb-3">
        <h1 className="text-2xl font-bold">تقرير انقطاع · {world.operator.nameAr}</h1>
        <div>نظام ميزان · بيانات محاكاة · صدر {new Date().toLocaleString("ar-SA-u-nu-latn")}</div>
      </header>
      {o ? (
        <section className="grid grid-cols-2 gap-1">
          <div>رقم الحالة: {o.id}</div>
          <div>السبب: {CAUSES[o.cause].ar}</div>
          <div>المنطقة: {world.area.nameAr}</div>
          <div>المدة: {o.endMin ? formatDuration(o.endMin - o.startMin, "ar") : "جارٍ"}</div>
          <div>البداية: {formatTime(o.startMin, "ar")}</div>
          <div>النهاية: {o.endMin ? formatTime(o.endMin, "ar") : "—"}</div>
          <div>الخطوط المتأثرة: {m.affected}</div>
          <div>الرسائل المرسلة: {m.messagesSent}</div>
          <div>الحقوق المؤداة: {m.eligible} / {m.affected}</div>
          <div>الشهادات: {m.certificates}</div>
        </section>
      ) : (
        <p>لا يوجد عطل مسجل.</p>
      )}
      <section>
        <h2 className="font-semibold">القاعدة المطبقة</h2>
        <div>الحد الأدنى: {state.rules.minDurationMinutes} دقيقة · الأسباب المستثناة: {state.rules.excludedCauses.map((c) => CAUSES[c].ar).join("، ") || "لا شيء"}</div>
      </section>
      <section>
        <h2 className="font-semibold mb-1">الاستحقاق لكل خط</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-start">الخط</th><th className="text-start">النوع</th><th className="text-start">المدة</th><th className="text-start">الاستحقاق</th><th className="text-start">التكرار</th>
            </tr>
          </thead>
          <tbody>
            {m.records.map((r) => (
              <tr key={r.line.id} className="border-b">
                <td>{r.line.id}</td>
                <td>{r.line.billing === "prepaid" ? "مسبق الدفع" : "مفوتر"}</td>
                <td>{formatDuration(r.ent.minutes, "ar")}</td>
                <td>{!r.ent.eligible ? "لا استحقاق" : r.ent.kind === "extend_validity" ? `تمديد ${formatDuration(r.ent.extensionMinutes, "ar")}` : `عدم احتساب (${r.ent.amountSar.toFixed(2)} ر.س)`}</td>
                <td>{r.ent.repeatCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2 className="font-semibold mb-1">سجل التدقيق</h2>
        <AuditLog entries={state.audit} />
      </section>
    </article>
  );
}
