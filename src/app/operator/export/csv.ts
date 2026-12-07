import { formatTime } from "../../../core/messages";
import type { AuditEntry } from "../../../core/room";
import type { LineRecord } from "../metrics";

function cell(v: string | number) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map(cell).join(",")).join("\n");
}

export function auditCsv(entries: AuditEntry[]): string {
  return toCsv([["seq", "story_time", "type", "detail"], ...entries.map((e) => [e.seq, formatTime(e.atMin, "en"), e.type, e.detail])]);
}

export function linesCsv(records: LineRecord[]): string {
  return toCsv([
    ["line_ref", "billing", "outage_minutes", "eligible", "reason", "kind", "sar_not_charged", "validity_extension_min", "repeat_count", "messages", "certificate"],
    ...records.map((r) => [
      r.line.id, r.line.billing, r.ent.minutes, r.ent.eligible ? "yes" : "no", r.ent.reason ?? "", r.ent.kind,
      r.ent.amountSar, r.ent.extensionMinutes, r.ent.repeatCount, r.messages, r.certificate ? "yes" : "no",
    ]),
  ]);
}
