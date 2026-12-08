import type * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Soft KPI recipe: label with icon, a bold number (never a CardTitle), and an
// optional delta row. Lay several out in `grid gap-4 grid-cols-2 lg:grid-cols-4`.
export function KpiCard({
  icon: Icon,
  image,
  label,
  value,
  footer,
  className,
}: {
  icon?: LucideIcon
  image?: string
  label: React.ReactNode
  value: React.ReactNode
  footer?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-xl border border-primary/10 bg-gradient-to-br from-primary/10 to-transparent p-4 md:p-5",
        className
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {image ? (
          <img src={image} alt="" aria-hidden="true" className="size-6 shrink-0" />
        ) : (
          Icon && <Icon className="size-5" />
        )}
        {label}
      </div>
      <p className="text-2xl font-bold md:text-3xl">{value}</p>
      {footer && <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{footer}</div>}
    </div>
  )
}
