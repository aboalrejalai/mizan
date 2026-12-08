import type * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// Soft page-header recipe (takwin-soft references/recipes.md): icon tile, title,
// one-line description, and actions that wrap under the title on phones.
export function PageHeader({
  icon: Icon,
  image,
  title,
  description,
  actions,
  className,
}: {
  icon?: LucideIcon
  image?: string
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <header className={cn("flex flex-col gap-4 md:flex-row md:items-start md:justify-between", className)}>
      <div className="flex min-w-0 items-start gap-3">
        {image ? (
          <img src={image} alt="" aria-hidden className="size-10 shrink-0 md:size-12" />
        ) : (
          Icon && (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary md:size-12">
              <Icon className="size-6" />
            </div>
          )
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground md:text-base">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
