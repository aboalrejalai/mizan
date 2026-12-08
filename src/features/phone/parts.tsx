import type { ComponentProps, ReactNode } from "react"
import { Link } from "react-router-dom"
import { Bell, ChevronLeft, ChevronRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Top navigation row of the boards: back link on the start side, title in the middle, action on the end side. */
export function TopBar({
  back,
  title,
  action,
}: {
  back?: { to: string; label: string } | ReactNode
  title?: string
  action?: ReactNode
}) {
  return (
    <div className="grid h-11 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-2.5">
      <div className="justify-self-start">
        {back && typeof back === "object" && "to" in back ? (
          <Link to={back.to} className="inline-flex h-11 items-center gap-0.5 text-[17px] text-primary">
            <ChevronRight className="size-[22px]" aria-hidden />
            {back.label}
          </Link>
        ) : (
          (back as ReactNode)
        )}
      </div>
      {title ? <span className="text-[17px] leading-[22px] font-semibold">{title}</span> : <span />}
      <div className="inline-flex items-center gap-1 justify-self-end">{action}</div>
    </div>
  )
}

export function BellLink() {
  return (
    <Link
      to="/app/notifications"
      aria-label="الإشعارات"
      className="inline-flex size-11 items-center justify-center rounded-full text-primary active:bg-muted"
    >
      <Bell className="size-[22px]" aria-hidden />
    </Link>
  )
}

/** Big title + subtitle at the top of a screen. */
export function ScreenTitle({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className="px-1 pt-1">
      <h1 className="text-[30px] leading-10 font-bold">{title}</h1>
      {sub ? <p className="mt-0.5 text-[15px] leading-[22px] text-muted-foreground">{sub}</p> : null}
    </div>
  )
}

/** The white rounded section of the boards (16px radius, e1 shadow, no ring). */
export function PhoneCard({ className, ...props }: ComponentProps<typeof Card>) {
  return <Card className={cn("shrink-0 gap-0 rounded-2xl py-0 shadow-e1 ring-0", className)} {...props} />
}

/** A list row: tinted icon tile, title over subtitle, optional trailing chevron. Renders a Link when `to` is set. */
export function ListRow({
  icon,
  title,
  sub,
  to,
  trailing,
  tone = "primary",
  last,
}: {
  icon: ReactNode
  title: ReactNode
  sub?: ReactNode
  to?: string
  trailing?: ReactNode
  tone?: "primary" | "muted"
  last?: boolean
}) {
  const body = (
    <>
      <span
        className={cn(
          "flex size-[34px] shrink-0 items-center justify-center rounded-[9px] [&_svg]:size-[18px]",
          tone === "primary" ? "bg-primary/10 text-primary" : "bg-muted text-label",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-[22px] font-medium">{title}</span>
        {sub ? <span className="block text-[13px] leading-[18px] text-muted-foreground">{sub}</span> : null}
      </span>
      {trailing ?? (to ? <ChevronLeft className="size-[18px] text-muted-foreground/60" aria-hidden /> : null)}
    </>
  )
  const cls = cn("flex items-center gap-3 py-[11px]", !last && "border-b border-muted")
  return to ? (
    <li className="list-none">
      <Link to={to} className={cn(cls, "active:opacity-70")}>
        {body}
      </Link>
    </li>
  ) : (
    <li className={cn("list-none", cls)}>{body}</li>
  )
}

/** Label / value row used on the certificate and verify pages. */
export function InfoRow({ label, value, last, pad = "py-2" }: { label: string; value: ReactNode; last?: boolean; pad?: string }) {
  return (
    <div className={cn("flex justify-between gap-3 text-sm leading-5", pad, !last && "border-b border-muted")}>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-semibold">{value}</span>
    </div>
  )
}

/** Latin text (IDs, masked numbers, URLs) inside Arabic copy. */
export function Ltr({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cn("[unicode-bidi:isolate] tabular-nums", className)}>
      {children}
    </span>
  )
}

/** Pill status chip of the boards (22px high, bordered, tinted). */
export function Chip({
  tone,
  children,
  className,
}: {
  tone: "error" | "info" | "success" | "warning"
  children: ReactNode
  className?: string
}) {
  const tones = {
    error: "border-(--status-error-border) bg-(--status-error-bg) text-destructive",
    info: "border-(--status-info-border) bg-(--status-info-bg) text-info",
    success: "border-(--status-success-border) bg-(--status-success-bg) text-success",
    warning: "border-(--status-warning-border) bg-(--status-warning-bg) text-warning",
  }
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-xs leading-4 font-medium whitespace-nowrap [&_svg]:size-3",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/** Full-width alert link (red outage banner on AppFrozen, green restored banner). */
export function AlertLink({ to, tone, icon, children }: { to: string; tone: "error" | "success"; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2.5 rounded-[14px] border px-3.5 py-3 active:opacity-80 [&>svg]:size-5 [&>svg]:shrink-0",
        tone === "error"
          ? "border-(--status-error-border) bg-(--status-error-bg) text-destructive"
          : "border-(--status-success-border) bg-(--status-success-bg) text-success",
      )}
    >
      {icon}
      <span className="flex-1 text-sm leading-5 font-medium">{children}</span>
      <ChevronLeft aria-hidden />
    </Link>
  )
}
