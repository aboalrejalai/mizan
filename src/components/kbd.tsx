import type * as React from "react"
import { cn } from "@/lib/utils"

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "pointer-events-none inline-flex h-5 items-center rounded-md border bg-background px-1.5 font-sans text-[11px] text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}
