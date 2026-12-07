import { useState } from "react"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { parts } from "./messages-data"

/**
 * One language of a template: shows variables as chips; click to edit the raw text,
 * where variables are written as {name}. Leaving the field returns to the chip view.
 */
export function TemplateBody({
  label,
  count,
  value,
  onChange,
  lang,
}: {
  label: string
  count: string
  value: string
  onChange: (v: string) => void
  lang: "ar" | "en"
}) {
  const [editing, setEditing] = useState(false)
  const dir = lang === "ar" ? "rtl" : "ltr"
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-xs text-muted-foreground">{count}</span>
      </div>
      {editing ? (
        <Textarea
          autoFocus
          dir={dir}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setEditing(false)}
          className="min-h-32 rounded-lg text-sm leading-7"
          aria-label={lang === "ar" ? "نص الرسالة بالعربية" : "نص الرسالة بالإنجليزية"}
        />
      ) : (
        <div
          role="textbox"
          tabIndex={0}
          dir={dir}
          aria-label={lang === "ar" ? "نص الرسالة بالعربية" : "نص الرسالة بالإنجليزية"}
          onClick={() => setEditing(true)}
          onKeyDown={(e) => e.key === "Enter" && setEditing(true)}
          className={cn(
            "min-h-32 cursor-text rounded-lg border bg-card px-3 py-2.5 text-sm leading-8 transition-colors hover:border-primary/40",
            "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
          )}
        >
          {parts(value).map((p, i) =>
            p.token ? (
              <span key={i} className="mx-0.5 rounded-md bg-primary/10 px-1.5 py-1 text-xs font-semibold text-primary">
                {p.text}
              </span>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </div>
      )}
    </div>
  )
}
