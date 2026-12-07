import type { ReactNode } from "react"
import { BadgeCheck, Clock, RadioTower } from "lucide-react"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { OPERATOR } from "@/data/demo"
import type { Cert } from "./certs-data"
import { Qr } from "./Qr"
import { Ltr, Pill } from "./shared"

export const verifyUrl = (c: Cert) => `${location.origin}/verify/${c.fullId}`

/** The certificate document from the Certificates board, with a real QR to the verify page. */
export function CertificateDoc({ cert }: { cert: Cert }) {
  const rows: [string, ReactNode][] = [
    ["رقم الشهادة", <Ltr key="id">{cert.fullId}</Ltr>],
    ["رقم الحالة", <Ltr key="ref">{cert.incidentRef}</Ltr>],
    ["الخط", <Ltr key="ph">{cert.phone}</Ltr>],
    ["نوع الخدمة", "جوال · صوت وبيانات"],
    ["المنطقة", cert.place.includes("،") ? cert.place : `${cert.place}، الرياض`],
    ["بداية الانقطاع", cert.start],
    ["نهاية الانقطاع", cert.end],
    ["المدة", cert.duration],
  ]
  return (
    <article aria-label="شهادة انقطاع خدمة" className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3 border-b-2 border-primary pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <RadioTower className="size-5" />
          </span>
          <div className="flex flex-col">
            <span className="font-bold">{OPERATOR.name}</span>
            <span className="text-[11px] text-muted-foreground">شركة اتصالات · بيانات محاكاة</span>
          </div>
        </div>
        <Pill tone="success" icon={BadgeCheck}>
          موثّقة
        </Pill>
      </div>
      <div>
        <h3 className="text-xl font-bold">شهادة انقطاع خدمة</h3>
        <p className="mt-1 text-xs text-muted-foreground">نشهد بأن الخط المبيّن أدناه كان بلا خدمة في المدة المذكورة.</p>
      </div>
      <dl className="flex flex-col divide-y text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-end font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center gap-4 rounded-lg border bg-muted/40 p-4">
        <Qr value={verifyUrl(cert)} size={88} label={`رمز التحقق من الشهادة ${cert.fullId}`} />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-bold">امسح الرمز للتحقق</span>
          <span className="text-xs text-muted-foreground">تفتح صفحة على موقع المشغّل تعرض البيانات نفسها.</span>
          <span dir="ltr" className="text-end text-xs font-semibold text-primary">
            verify.{OPERATOR.domain}
          </span>
        </div>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        تثبت هذه الشهادة انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. صدرت آليًا في {cert.today ? "٧" : "٦"} ديسمبر ٢٠٢٦ ·{" "}
        {cert.issued.replace(/^(اليوم|أمس) /, "")}. التوقيع الرقمي: <Ltr>{cert.signature}</Ltr>
      </p>
    </article>
  )
}

/** Shown in place of the document while the outage is still live. */
export function CertificatePending({ cert }: { cert: Cert }) {
  return (
    <Empty className="rounded-xl border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Clock />
        </EmptyMedia>
        <EmptyTitle>شهادة الخط <Ltr>{cert.phone}</Ltr> لم تصدر بعد</EmptyTitle>
        <EmptyDescription>
          الانقطاع ما زال جاريًا. تصدر الشهادة تلقائيًا مع رسالة عودة الخدمة، برقم <Ltr>{cert.fullId}</Ltr> ورمز QR وصفحة تحقق.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
