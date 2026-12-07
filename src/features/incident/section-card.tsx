import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** A board section: Card with an h2 title, one-line description and an optional action at the end. */
export function SectionCard({
  title,
  description,
  icon: Icon,
  action,
  children,
  className,
  contentClassName,
}: {
  title: ReactNode
  description?: ReactNode
  icon?: LucideIcon
  action?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}) {
  return (
    <Card className={cn("gap-5 rounded-xl py-5 shadow-e1", className)}>
      <CardHeader className="px-5">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-[18px]" aria-hidden />
            </span>
          )}
          <div className="grid min-w-0 gap-1">
            <h2 className="text-lg font-bold leading-7">{title}</h2>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
        </div>
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className={cn("px-5", contentClassName)}>{children}</CardContent>
    </Card>
  )
}
