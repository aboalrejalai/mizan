import { formatTime } from "../../core/messages";
import type { AuditEntry } from "../../core/room";

const TYPE: Record<AuditEntry["type"], string> = {
  join: "انضمام",
  cut: "عطل",
  update: "تحديث",
  restore: "عودة",
  set_rule: "قاعدة",
  reset: "إعادة",
};

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  return (
    <div className="overflow-auto max-h-[420px] print:max-h-none">
      <table data-audit className="w-full text-sm">
        <thead className="text-muted text-xs sticky top-0 bg-surface">
          <tr>
            <th className="text-start py-2 px-2 w-12">#</th>
            <th className="text-start py-2 px-2 w-28">وقت القصة</th>
            <th className="text-start py-2 px-2 w-20">النوع</th>
            <th className="text-start py-2 px-2">التفاصيل</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {[...entries].reverse().map((e) => (
            <tr key={e.seq} data-audit-row>
              <td className="py-2 px-2 num text-muted">{e.seq}</td>
              <td className="py-2 px-2 num">{formatTime(e.atMin, "ar")}</td>
              <td className="py-2 px-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${e.type === "cut" ? "bg-amber-soft text-amber" : e.type === "restore" ? "bg-balance-soft text-balance" : "bg-surface-2"}`}>{TYPE[e.type]}</span>
              </td>
              <td className="py-2 px-2">{e.detail}</td>
            </tr>
          ))}
          {entries.length === 0 && (
            <tr>
              <td colSpan={4} className="py-6 text-center text-muted">لا أحداث بعد.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
