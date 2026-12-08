import type * as React from "react"
import type { LucideIcon } from "lucide-react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { KpiCard } from "@/components/shell/kpi-card"
import { fmt } from "@/data/demo"

/** Two-digit Arabic-Indic number (minutes on a clock). */
export const two = (n: number) => new Intl.NumberFormat("ar-SA-u-nu-latn", { minimumIntegerDigits: 2, useGrouping: false }).format(n)

/** Latin span for IDs, masked numbers and URLs inside Arabic copy. */
export function Ltr({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cn("inline-block tabular-nums", className)}>
      {children}
    </span>
  )
}

export type Stat = { icon?: LucideIcon; label: React.ReactNode; value: React.ReactNode; footer?: React.ReactNode }

/** The boards' KPI strip: one bordered band of KpiCards separated by hairlines. */
export function StatStrip({ items, className }: { items: Stat[]; className?: string }) {
  const cols = items.length === 5 ? "lg:grid-cols-5" : items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
  return (
    <div className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border", cols, className)}>
      {items.map((s, i) => (
        <KpiCard
          key={i}
          icon={s.icon}
          label={s.label}
          value={s.value}
          footer={s.footer}
          className={cn(
            "rounded-none border-0 bg-card bg-none md:p-5 [&>p]:text-2xl md:[&>p]:text-2xl",
            items.length % 2 === 1 && i === items.length - 1 && "col-span-2 lg:col-span-1",
          )}
        />
      ))}
    </div>
  )
}

/** Board section card: optional icon tile, title, one-line description, action at the end. */
export function Section({
  icon: Icon,
  title,
  description,
  action,
  children,
  className,
  contentClassName,
  id,
}: {
  icon?: LucideIcon
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  children?: React.ReactNode
  className?: string
  contentClassName?: string
  id?: string
}) {
  return (
    <Card id={id} className={cn("gap-5 rounded-xl py-5", className)}>
      <CardHeader className="flex items-start gap-3 px-5">
        {Icon && (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <CardTitle className="text-lg font-bold">{title}</CardTitle>
          {description && <CardDescription className="mt-1">{description}</CardDescription>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </CardHeader>
      {children !== undefined && <CardContent className={cn("px-5", contentClassName)}>{children}</CardContent>}
    </Card>
  )
}

type Tone = "success" | "warning" | "info" | "destructive" | "muted" | "primary"

const TONE: Record<Tone, string> = {
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  info: "border-info/30 bg-info/10 text-info",
  destructive: "border-destructive/30 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
  primary: "border-primary/20 bg-primary/10 text-primary",
}

/** Small outlined status pill, optionally with a leading dot. */
export function Pill({
  tone = "success",
  dot,
  icon: Icon,
  children,
  className,
}: {
  tone?: Tone
  dot?: boolean
  icon?: LucideIcon
  children: React.ReactNode
  className?: string
}) {
  return (
    <Badge variant="outline" className={cn("h-6 gap-1.5 px-2.5", TONE[tone], className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {Icon && <Icon />}
      {children}
    </Badge>
  )
}

/** Table footer: "عرض 1–10 من 45" and the pager. Pages past `loaded` are not in the simulation. */
export function Pager({
  summary,
  page,
  pages,
  loaded = pages,
  onPage,
}: {
  summary: React.ReactNode
  page: number
  pages: number
  loaded?: number
  onPage: (p: number) => void
}) {
  const go = (p: number) => {
    if (p < 1 || p > pages) return
    if (p > loaded) {
      toast.info("بيئة المحاكاة تعرض الصفحة الأولى فقط من هذا السجل.")
      return
    }
    onPage(p)
  }
  const shown = Array.from({ length: Math.min(3, pages) }, (_, i) => i + 1)
  if (page > 3) shown.push(page)
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row">
      <span className="text-sm text-muted-foreground">{summary}</span>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={() => go(page - 1)} disabled={page <= 1}>
          <ChevronRight />
          السابق
        </Button>
        {shown.map((p, i) => (
          <span key={p} className="flex items-center gap-1">
            {i === 3 && <span className="px-1 text-muted-foreground">…</span>}
            <Button
              variant={p === page ? "outline" : "ghost"}
              size="icon-sm"
              aria-current={p === page ? "page" : undefined}
              onClick={() => go(p)}
            >
              {fmt(p)}
            </Button>
          </span>
        ))}
        {pages > 3 && page < pages && <span className="px-1 text-muted-foreground" aria-hidden>…</span>}
        <Button variant="ghost" size="sm" onClick={() => go(page + 1)} disabled={page >= pages}>
          التالي
          <ChevronLeft />
        </Button>
      </div>
    </div>
  )
}

/** Save text as a file in the browser (CSV gets a BOM so Excel reads Arabic). */
export function download(name: string, content: string, mime = "text/csv") {
  const body = mime === "text/csv" ? "﻿" + content : content
  const url = URL.createObjectURL(new Blob([body], { type: `${mime};charset=utf-8` }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** A row with a title, a muted hint, and a control at the end (switch rows on the boards). */
export function SettingRow({
  title,
  hint,
  children,
  className,
}: {
  title: React.ReactNode
  hint?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <div className="min-w-0">
        <p className="text-sm font-semibold">{title}</p>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  )
}
