import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react"
import { BadgeCheck, Hourglass, Link as LinkIcon, Loader2, RadioTower, ScanLine, ShieldCheck, ShieldX } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { OPERATOR } from "@/data/demo"
import { cn } from "@/lib/utils"
import { checkedAt, checkedTime, type CertRecord } from "./data"

function Ltr({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className="[unicode-bidi:isolate] tabular-nums">
      {children}
    </span>
  )
}

function Section({ className, ...props }: ComponentProps<typeof Card>) {
  return <Card className={cn("gap-0 rounded-2xl py-0 shadow-e1 ring-0", className)} {...props} />
}

function Row({ label, value, last }: { label: string; value: ReactNode; last?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3 py-[9px] text-sm leading-5", !last && "border-b border-muted")}>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-semibold">{value}</span>
    </div>
  )
}

function IconTile({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-primary/10 text-primary [&_svg]:size-[18px]">
      {children}
    </span>
  )
}

/** Operator header of the verify boards: logo tile, name, purpose, «بيانات محاكاة». */
export function VerifyHeader() {
  return (
    <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <RadioTower className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-base leading-[22px] font-bold">{OPERATOR.name}</p>
          <p className="text-[13px] leading-[18px] text-muted-foreground">التحقق من شهادات الانقطاع</p>
        </div>
      </div>
      <span className="inline-flex h-[22px] items-center rounded-full border border-(--status-warning-border) bg-(--status-warning-bg) px-2 text-xs font-medium text-warning">
        بيانات محاكاة
      </span>
    </header>
  )
}

/** Board VerifyValid: «شهادة موثّقة». */
export function ValidCert({ cert, now }: { cert: CertRecord; now: Date }) {
  return (
    <>
      <section className="flex flex-col items-center rounded-2xl border border-(--status-success-border) bg-(--status-success-bg) px-4 py-5 text-center">
        <span className="flex size-[60px] items-center justify-center rounded-full bg-success text-primary-foreground">
          <BadgeCheck className="size-8" aria-hidden />
        </span>
        <h1 className="mt-3 text-[26px] leading-9 font-bold text-success">شهادة موثّقة</h1>
        <p className="mt-0.5 text-sm leading-[21px] text-label">صدرت عن {OPERATOR.name}، ولم يتغير فيها شيء منذ صدورها.</p>
      </section>
      <Section className="px-4 py-1.5">
        <Row label="رقم الشهادة" value={<Ltr>{cert.id}</Ltr>} />
        <Row label="الخط" value={<Ltr>{cert.line}</Ltr>} />
        <Row label="المنطقة" value={cert.area} />
        <Row label="بداية الانقطاع" value={cert.from} />
        <Row label="نهاية الانقطاع" value={cert.to} />
        <Row label="المدة" value={cert.duration} />
        <Row label="صدرت" value={cert.issued} last />
      </Section>
      <Section className="flex-row items-center gap-3 px-4 py-[13px]">
        <IconTile>
          <ShieldCheck aria-hidden />
        </IconTile>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-[22px] font-medium">التوقيع الرقمي سليم</span>
          <span className="block text-[13px] leading-[18px] text-muted-foreground">
            <Ltr>{cert.sig}</Ltr> · فُحص الآن، {checkedTime(now)}
          </span>
        </span>
      </Section>
      <p className="px-1 text-xs leading-[18px] text-muted-foreground">
        تثبت هذه الشهادة انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. لا تعرض الصفحة رقم الخط كاملًا ولا اسم صاحبه.
      </p>
    </>
  )
}

/** While the live room's first state is on its way: never call a number invalid before we know. */
export function CheckingCert({ id }: { id: string }) {
  return (
    <section role="status" className="flex flex-col items-center rounded-2xl border bg-card px-4 py-8 text-center">
      <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
      <h1 className="mt-3 text-xl leading-8 font-bold">جارٍ التحقق من الشهادة…</h1>
      <p className="mt-1 text-sm leading-[21px] text-muted-foreground">
        <Ltr>{id}</Ltr>
      </p>
    </section>
  )
}

/** A known number whose outage is still live: the certificate is issued when service returns. */
export function PendingCert({ id, line, now }: { id: string; line: string; now: Date }) {
  return (
    <>
      <section className="flex flex-col items-center rounded-2xl border border-(--status-warning-border) bg-(--status-warning-bg) px-4 py-5 text-center">
        <span className="flex size-[60px] items-center justify-center rounded-full bg-warning text-primary-foreground">
          <Hourglass className="size-8" aria-hidden />
        </span>
        <h1 className="mt-3 text-[26px] leading-9 font-bold text-warning">الشهادة لم تصدر بعد</h1>
        <p className="mt-0.5 text-sm leading-[21px] text-label">الانقطاع ما زال جاريًا. تصدر الشهادة تلقائيًا لحظة عودة الخدمة، وتصبح هذه الصفحة دليلها.</p>
      </section>
      <Section className="px-4 py-1.5">
        <Row label="رقم الشهادة" value={<Ltr>{id}</Ltr>} />
        <Row label="الخط" value={<Ltr>{line}</Ltr>} />
        <Row label="وقت الفحص" value={checkedAt(now)} last />
      </Section>
    </>
  )
}

/** Board VerifyInvalid: «شهادة غير صالحة», what to do, and a field to check another number. */
export function InvalidCert({ id, now }: { id: string; now: Date }) {
  return (
    <>
      <section className="flex flex-col items-center rounded-2xl border border-(--status-error-border) bg-(--status-error-bg) px-4 py-5 text-center">
        <span className="flex size-[60px] items-center justify-center rounded-full bg-destructive text-destructive-foreground">
          <ShieldX className="size-8" aria-hidden />
        </span>
        <h1 className="mt-3 text-[26px] leading-9 font-bold text-destructive">شهادة غير صالحة</h1>
        <p className="mt-0.5 text-sm leading-[21px] text-label">
          لا توجد عندنا شهادة بهذا الرقم، أو أن بياناتها عُدّلت بعد صدورها. لا تعتمد عليها.
        </p>
      </section>
      <Section className="px-4 py-1.5">
        <Row label="الرقم الذي فُحص" value={<Ltr>{id}</Ltr>} />
        <Row label="وقت الفحص" value={checkedAt(now)} />
        <Row label="النتيجة" value="التوقيع الرقمي لا يطابق" last />
      </Section>
      <Section className="px-4">
        <h2 className="pt-3 pb-1 text-[13px] leading-[18px] font-semibold">ماذا تفعل الآن؟</h2>
        <ul>
          <li className="flex items-center gap-3 border-b border-muted py-[11px]">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-muted text-label">
              <ScanLine className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] leading-[22px] font-medium">امسح الرمز من الشهادة نفسها</span>
              <span className="block text-[13px] leading-[18px] text-muted-foreground">لا من صورة مقصوصة أو معاد كتابتها</span>
            </span>
          </li>
          <li className="flex items-center gap-3 py-[11px]">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[9px] bg-muted text-label">
              <LinkIcon className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] leading-[22px] font-medium">اطلب الرابط الأصلي من صاحبها</span>
              <span className="block text-[13px] leading-[18px] text-muted-foreground">يرسله من تطبيق المشغّل بضغطة واحدة</span>
            </span>
          </li>
        </ul>
      </Section>
      <CheckForm />
    </>
  )
}

function CheckForm() {
  const navigate = useNavigate()
  const [value, setValue] = useState("")
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const v = value.trim()
    if (v) navigate(`/verify/${encodeURIComponent(v.toUpperCase())}`)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor="cert-id" className="px-1 text-sm font-semibold">
        أو أدخل رقم الشهادة
      </label>
      <div className="flex gap-2">
        <Input
          id="cert-id"
          dir="ltr"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="MZC-2026-000000"
          autoComplete="off"
          spellCheck={false}
          className="h-12 flex-1 rounded-[14px] bg-card text-base"
        />
        <Button type="submit" className="h-12 rounded-[14px] px-5 text-base font-semibold">
          تحقق
        </Button>
      </div>
    </form>
  )
}
