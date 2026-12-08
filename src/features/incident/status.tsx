import type { ReactNode } from "react"
import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { fmt } from "@/data/demo"
import type { IncidentStatus, Severity } from "./data"

/* Soft status pills used across the incident screens: a coloured dot (or check) and a short label. */

const TONE = {
  destructive: "border-destructive/20 bg-destructive/10 text-destructive",
  warning: "border-warning/25 bg-warning/10 text-warning",
  info: "border-info/20 bg-info/10 text-info",
  success: "border-success/20 bg-success/10 text-success",
  muted: "border-border bg-muted text-muted-foreground",
  outline: "border-border bg-card text-foreground",
} as const

export type Tone = keyof typeof TONE

export function Pill({ tone, dot, icon, children, className }: { tone: Tone; dot?: boolean; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Badge variant="outline" className={cn("h-6 gap-1.5 px-2.5", TONE[tone], className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {icon}
      {children}
    </Badge>
  )
}

const SEVERITY: Record<Severity, { label: string; tone: Tone }> = {
  high: { label: "مرتفعة", tone: "destructive" },
  medium: { label: "متوسطة", tone: "warning" },
  low: { label: "منخفضة", tone: "info" },
}

export function SeverityBadge({ level, prefix }: { level: Severity; prefix?: string }) {
  const s = SEVERITY[level]
  return (
    <Pill tone={s.tone} dot>
      {prefix ? `${prefix} ${s.label}` : s.label}
    </Pill>
  )
}

export function StatusBadge({ status }: { status: IncidentStatus }) {
  switch (status) {
    case "repair":
      return <Pill tone="warning" dot>قيد الإصلاح</Pill>
    case "verify":
      return <Pill tone="info" dot>تحقق من العودة</Pill>
    case "settled":
      return <Pill tone="success" icon={<Check />}>أُدّيت الحقوق</Pill>
    case "closed":
      return <Pill tone="outline" icon={<Check />}>مغلق</Pill>
    case "closed-none":
      return <Pill tone="muted">مغلق · بلا استحقاق</Pill>
  }
}

/** Notification reach: a thin bar and the percentage. */
export function NotifyMeter({
  notified,
  total,
  showCount,
  className,
  barClassName,
}: {
  notified: number
  total: number
  showCount?: boolean
  className?: string
  barClassName?: string
}) {
  const pct = Math.round((notified / total) * 100)
  return (
    <div className={cn("grid gap-1", className)}>
      <div className="flex items-center gap-2">
        <Progress value={pct} aria-label={`${fmt(pct)}%`} className={cn("h-1.5 w-20", barClassName)} />
        <span className="text-xs tabular-nums text-muted-foreground">{fmt(pct)}%</span>
      </div>
      {showCount && (
        <span className="text-xs text-muted-foreground">
          {fmt(notified)} من {fmt(total)}
        </span>
      )}
    </div>
  )
}
