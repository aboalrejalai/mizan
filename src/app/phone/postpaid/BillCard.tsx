import { formatDuration } from "../../../core/messages";
import type { Entitlement } from "../../../core/engine";

export function BillCard({ fee, ent, restored }: { fee: number; ent?: Entitlement; restored: boolean }) {
  const show = restored && ent?.eligible && ent.kind === "no_charge";
  return (
    <section data-bill className="rounded-2xl bg-surface border border-line p-4 space-y-2">
      <div className="flex justify-between text-sm text-muted">
        <span>فاتورة ديسمبر</span>
        <span>تقديرية</span>
      </div>
      <div className="flex justify-between">
        <span>الاشتراك الشهري</span>
        <span className="num">{fee.toFixed(2)} ر.س</span>
      </div>
      {show && (
        <div data-bill-line className="flex justify-between items-center rounded-lg bg-balance-soft text-balance px-3 py-2 mz-rise">
          <span className="font-semibold">لم تُحتسب فترة الانقطاع ({formatDuration(ent.minutes, "ar")})</span>
          <span className="num text-sm">−{ent.amountSar.toFixed(2)}</span>
        </div>
      )}
      <div className="flex justify-between border-t border-line pt-2 font-semibold">
        <span>الإجمالي</span>
        <span className="num">{(fee - (show ? ent.amountSar : 0)).toFixed(2)} ر.س</span>
      </div>
    </section>
  );
}
