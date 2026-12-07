import { BarChart3, Check, Pencil, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { fmt } from "@/data/demo"
import { CAUSES, diff, outcome, signed, type Rule } from "./rules-model"
import { Pill, Section } from "./shared"

/** The "what if?" panel: the rule in force against the draft, recomputed on every change. */
export function WhatIf({
  current,
  draft,
  submitted,
  onApprove,
  onUndo,
}: {
  current: Rule
  draft: Rule
  submitted: boolean
  onApprove: () => void
  onUndo: () => void
}) {
  const a = outcome(current)
  const b = outcome(draft)
  const changes = diff(current, draft)
  const rows: { label: string; now: string; next: string; delta: string; bad: boolean }[] = [
    { label: "خطوط مستحقة", now: fmt(a.lines), next: fmt(b.lines), delta: signed(b.lines - a.lines), bad: b.lines < a.lines },
    { label: "ساعات تُعاد", now: fmt(a.hours), next: fmt(b.hours), delta: signed(b.hours - a.hours), bad: b.hours < a.hours },
    {
      label: "أعطال مشمولة",
      now: `${fmt(a.incidents)} من ${fmt(a.total)}`,
      next: `${fmt(b.incidents)} من ${fmt(b.total)}`,
      delta: signed(b.incidents - a.incidents),
      bad: b.incidents < a.incidents,
    },
    {
      label: "إيراد غير محتسب",
      now: `${fmt(a.revenue)} ر.س`,
      next: `${fmt(b.revenue)} ر.س`,
      delta: signed(b.revenue - a.revenue, " ر.س"),
      // More revenue not charged is a cost to the operator: shown in red, as on the board.
      bad: b.revenue > a.revenue,
    },
  ]
  const contract = CAUSES.filter((c) => c.contract)
  const cableOut = !draft.causes.cable

  return (
    <Section
      icon={BarChart3}
      title="ماذا لو؟"
      description="أثر المسودة على أعطال آخر ٣٠ يومًا"
      action={
        <Pill tone="muted" className="bg-card text-foreground">
          مثال توضيحي
        </Pill>
      }
      contentClassName="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2.5 text-sm">
        {changes.length === 0 ? (
          <span className="text-muted-foreground">المسودة مطابقة للقاعدة السارية. غيّر أي إعداد لترى أثره.</span>
        ) : (
          changes.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <Pencil className="size-3.5 shrink-0 text-primary" />
              <span>تغيير في المسودة: {c.label}</span>
              <b className="ms-auto">{c.change}</b>
            </span>
          ))
        )}
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-xs text-muted-foreground">
            <th scope="col" className="py-2 text-start font-normal" />
            <th scope="col" className="py-2 text-start font-normal">
              السارية
            </th>
            <th scope="col" className="py-2 text-start font-normal">
              المسودة
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="py-3 text-start font-normal">
                {r.label}
              </th>
              <td className="py-3">{r.now}</td>
              <td className="py-3 font-bold">
                {r.next}{" "}
                {r.delta && <span className={cn("text-xs", r.bad ? "text-destructive" : "text-success")}>{r.delta}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-col gap-3 border-t pt-4">
        <span className="text-sm font-bold">لو استثنيت سببًا تستثنيه العقود</span>
        {contract.map((c) => (
          <div key={c.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span>{c.label}</span>
              <span className="font-semibold text-destructive">
                {draft.causes[c.id] ? `−${fmt(c.lines)} خطًا` : "مستثنى في المسودة"}
              </span>
            </div>
            <Progress
              value={(c.lines / 5207) * 100}
              className="h-1.5 [&>[data-slot=progress-indicator]]:bg-destructive"
            />
          </div>
        ))}
      </div>

      <div className={cn("rounded-lg border px-3 py-3 text-sm leading-relaxed", cableOut ? "border-destructive/30 bg-destructive/10" : "bg-muted/40")}>
        عطل حي الياسمين اليوم سببه مقاول. لو استُثني قطع الطرف الثالث لما وصل شيء إلى <b>٤٥ خطًا</b>.
      </div>

      <div className="flex flex-col gap-2">
        <Button className="h-10 rounded-lg" onClick={onApprove} disabled={changes.length === 0 || submitted}>
          <Check />
          {submitted ? "أُرسلت للاعتماد" : "اعتماد القاعدة"}
        </Button>
        <Button variant="ghost" className="h-10 rounded-lg" onClick={onUndo} disabled={changes.length === 0}>
          <Undo2 />
          تراجع عن التغيير
        </Button>
        <span className="text-center text-xs text-muted-foreground">
          الاعتماد يحتاج موافقة ثانية من الامتثال، ويُسجَّل في السجل.
        </span>
      </div>
    </Section>
  )
}
