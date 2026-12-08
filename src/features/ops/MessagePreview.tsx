import { useState } from "react"
import { Bell, Mail, RadioTower } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OPERATOR } from "@/data/demo"
import { fill } from "./messages-data"

type Kind = "sms" | "push" | "email"

/** Renders filled text, keeping Latin links left-to-right and underlined. */
function Body({ text }: { text: string }) {
  return (
    <>
      {text.split(/(op\.example\/\S+?)(?=$|\s|\.)/).map((p, i) =>
        p.startsWith("op.example") ? (
          <span key={i} dir="ltr" className="text-info underline">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  )
}

/** The phone preview on the Messages board: SMS, app push, or email, in Arabic or English. */
export function MessagePreview({ ar, en, at, title, values }: { ar: string; en: string; at: string; title: string; values: Record<string, string> }) {
  const [kind, setKind] = useState<Kind>("sms")
  const [lang, setLang] = useState<"ar" | "en">("ar")
  const text = fill(lang === "ar" ? ar : en, values)
  const dir = lang === "ar" ? "rtl" : "ltr"

  return (
    <div className="flex flex-col items-center gap-4">
      <Tabs value={kind} onValueChange={(v) => setKind(v as Kind)} className="w-full">
        <TabsList className="h-10 w-full rounded-lg">
          <TabsTrigger value="sms" className="rounded-md">
            رسالة نصية
          </TabsTrigger>
          <TabsTrigger value="push" className="rounded-md">
            إشعار التطبيق
          </TabsTrigger>
          <TabsTrigger value="email" className="rounded-md">
            بريد
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex h-[520px] w-full max-w-[280px] flex-col overflow-hidden rounded-[2.25rem] border-[10px] border-foreground bg-card">
        {kind === "sms" && (
          <>
            <div className="flex flex-col items-center gap-2 border-b bg-muted/40 pb-3 pt-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <RadioTower className="size-5" />
              </span>
              <span className="text-sm font-semibold">{OPERATOR.name}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-3" dir={dir}>
              <span className="text-center text-xs text-muted-foreground">{/^\d/.test(at) ? `اليوم ${at}` : at}</span>
              <div className="me-6 rounded-2xl rounded-ss-sm bg-muted px-3 py-2 text-sm leading-relaxed">
                <Body text={text} />
              </div>
              <span className="text-xs text-muted-foreground">{at}</span>
            </div>
            <div className="p-3">
              <div className="rounded-full border px-4 py-2 text-xs text-muted-foreground">لا يمكن الرد على هذا المرسل</div>
            </div>
          </>
        )}
        {kind === "push" && (
          <div className="flex flex-1 flex-col gap-3 bg-muted/60 p-3 pt-10">
            <span className="text-center text-4xl font-light tabular-nums">{/^\d/.test(at) ? at.replace(/\s?[صم]$/, "") : "—"}</span>
            <div className="rounded-2xl bg-card p-3 shadow-sm" dir={dir}>
              <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex size-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <Bell className="size-3" />
                </span>
                <span className="flex-1">{OPERATOR.name}</span>
                <span>الآن</span>
              </div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Body text={text} />
              </p>
            </div>
          </div>
        )}
        {kind === "email" && (
          <div className="flex flex-1 flex-col gap-3 p-4" dir={dir}>
            <div className="flex items-center gap-2 border-b pb-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Mail className="size-4" />
              </span>
              <div className="min-w-0 text-xs">
                <p className="font-semibold">{OPERATOR.name}</p>
                <p dir="ltr" className="truncate text-muted-foreground">
                  no-reply@{OPERATOR.domain}
                </p>
              </div>
            </div>
            <p className="text-sm font-bold">{title} · حي الياسمين</p>
            <p className="text-sm leading-relaxed">
              <Body text={text} />
            </p>
            <p className="mt-auto text-xs text-muted-foreground">رسالة آلية من ميزان · {at}</p>
          </div>
        )}
      </div>

      <Tabs value={lang} onValueChange={(v) => setLang(v as "ar" | "en")}>
        <TabsList className="h-9 rounded-lg">
          <TabsTrigger value="ar" className="rounded-md px-3">
            العربية
          </TabsTrigger>
          <TabsTrigger value="en" className="rounded-md px-3">
            English
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
