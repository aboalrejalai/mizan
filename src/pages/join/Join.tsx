import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, CalendarClock, FileBadge, Loader2, ReceiptText, RadioTower } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { PersonaKind, Visitor } from "@/live/model"
import { OPERATOR } from "@/data/demo"
import { KIND_LABEL, storedVisitor, VISITOR_STORE } from "@/features/phone/data"

const JOURNEY: Record<PersonaKind, { icon: typeof ReceiptText; text: string }> = {
  postpaid: { icon: ReceiptText, text: "خطك مفوتر: تابع كيف لا تُحتسب عليك مدة الانقطاع في فاتورتك." },
  prepaid: { icon: CalendarClock, text: "باقتك مسبقة الدفع: تابع كيف تتجمد صلاحيتها وقت العطل ثم تُمدَّد." },
  remote: { icon: FileBadge, text: "تعمل عن بُعد: تابع كيف تصلك شهادة انقطاع موثّقة تقدّمها لجهة عملك." },
}

/**
 * /join — the page behind the stage QR. Each phone gets its own simulated customer from the live room
 * (postpaid, prepaid or remote worker in turn), keeps it on this phone, and opens the customer app.
 */
export default function Join() {
  const navigate = useNavigate()
  const [visitor, setVisitor] = useState<Visitor | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    const mine = storedVisitor()
    fetch("/api/live/join", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: mine?.id }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(({ visitor: v }: { visitor: Visitor }) => {
        if (cancelled) return
        localStorage.setItem(VISITOR_STORE, JSON.stringify(v))
        setVisitor(v)
      })
      .catch(() => !cancelled && setError(true))
    return () => {
      cancelled = true
    }
  }, [])

  const go = () => navigate("/app", { replace: true })
  const j = visitor ? JOURNEY[visitor.kind] : null

  return (
    <div dir="rtl" className="flex min-h-dvh items-center justify-center bg-muted p-5">
      <div className="flex w-full max-w-[400px] flex-col items-center gap-5 rounded-3xl border bg-card p-6 text-center shadow-e4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <RadioTower className="size-7" aria-hidden />
        </span>
        {error ? (
          <>
            <p className="text-lg font-bold">تعذّر الاتصال بالعرض</p>
            <p className="text-sm text-muted-foreground">تأكد أن جوالك على نفس الشبكة، ثم امسح الرمز مرة أخرى.</p>
            <Button onClick={() => window.location.reload()} className="h-11 w-full">إعادة المحاولة</Button>
          </>
        ) : !visitor || !j ? (
          <>
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden />
            <p className="text-base font-semibold">نجهّز خطك التجريبي…</p>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">أهلًا بك في عرض ميزان</p>
              <p className="text-2xl font-bold">أنت الآن {visitor.name}</p>
              <p className="text-sm text-muted-foreground">
                عميل {KIND_LABEL[visitor.kind]} لدى {OPERATOR.name} · <span dir="ltr">{visitor.line}</span>
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-primary-subtle p-4 text-start">
              <j.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <p className="text-sm leading-6">{j.text}</p>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              خطك داخل الحي المتأثر. ما يحدث على الشاشة يصلك هنا في اللحظة نفسها. بيانات محاكاة، لا بيانات حقيقية.
            </p>
            <Button onClick={go} className="h-12 w-full text-base">
              افتح تطبيق المشغّل
              <ArrowLeft className="size-4" aria-hidden />
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
