import { toCsv } from "@/app/operator/export/csv"
import { OPERATOR } from "@/data/demo"
import { REPORT, type AuditEvent } from "./audit-data"
import { download } from "./shared"

export type ReportFormat = "pdf" | "excel" | "json"

export function auditCsv(events: AuditEvent[]) {
  return toCsv([
    ["time", "event", "reference", "actor", "details", "hash"],
    ...events.map((e) => [e.at, e.event, e.ref, e.actorRole ? `${e.actor} (${e.actorRole})` : e.actor, e.detail, e.hash]),
  ])
}

/** The regulator report in the chosen format. PDF opens the browser's print dialog ("Save as PDF"). */
export function downloadReport(format: ReportFormat, period: string, events: AuditEvent[], now: number = Date.now()) {
  const d = new Date(now)
  const name = `mizan-regulator-report-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
  if (format === "json") {
    const body = {
      operator: OPERATOR.name,
      period,
      simulated: true,
      evidence: REPORT.evidence.map((e) => ({ item: e.label, count: e.n })),
      clauses: REPORT.clauses.map((c) => ({ clause: c.id, requirement: c.text, evidence: c.n })),
      audit_today: events.map((e) => ({ time: e.at, event: e.event, reference: e.ref, actor: e.actor, details: e.detail, hash: e.hash })),
    }
    download(`${name}.json`, JSON.stringify(body, null, 2), "application/json")
    return
  }
  if (format === "excel") {
    const csv = toCsv([
      ["section", "item", "value"],
      ["meta", "operator", OPERATOR.name],
      ["meta", "period", period],
      ...REPORT.evidence.map((e) => ["evidence", e.label, e.n]),
      ...REPORT.clauses.map((c) => ["clause", `${c.id}: ${c.text}`, c.n]),
    ])
    download(`${name}.csv`, csv)
    return
  }
  const w = window.open("", "_blank", "width=900,height=1100")
  if (!w) return false
  const rows = (cells: string[][]) => cells.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير الهيئة · ${period}</title>
<style>body{font-family:"IBM Plex Sans Arabic",system-ui,sans-serif;margin:40px;color:#111}h1{font-size:22px}h2{font-size:16px;margin-top:28px}
table{width:100%;border-collapse:collapse;font-size:13px}td{border-bottom:1px solid #ddd;padding:8px 4px}.m{color:#666;font-size:12px}</style></head><body>
<h1>تقرير جاهز للهيئة · ${OPERATOR.name}</h1><p class="m">الفترة: ${period} · بيانات محاكاة · صدر من ميزان</p>
<h2>الأدلة</h2><table>${rows(REPORT.evidence.map((e) => [e.label, e.value]))}</table>
<h2>مطابقة تنظيمات حماية حقوق المستخدمين</h2><table>${rows(REPORT.clauses.map((c) => [c.id, c.text, c.proof]))}</table>
<h2>سجل التدقيق · عطل حي الياسمين</h2><table>${rows(events.map((e) => [e.time, e.event, e.ref, e.actor, e.detail, `<span dir="ltr">${e.hash}</span>`]))}</table>
</body></html>`)
  w.document.close()
  w.focus()
  w.print()
  return true
}
