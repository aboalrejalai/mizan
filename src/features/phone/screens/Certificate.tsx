import { BadgeCheck, ChevronRight, Download, FileBadge, Link as LinkIcon, RadioTower, Share } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Qr } from "@/app/ui/Qr"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { INCIDENT, OPERATOR } from "@/data/demo"
import { useStory } from "@/story/story"
import { longDate } from "@/live/time"
import { outageText } from "../data"
import type { PhoneCustomer } from "../data"
import { BellLink, InfoRow, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

export function verifyUrl(id: string) {
  return `${location.origin}/verify/${id}`
}

async function share(id: string) {
  const url = verifyUrl(id)
  try {
    if (navigator.share) {
      await navigator.share({ title: "شهادة انقطاع خدمة", text: `شهادة انقطاع موثّقة ${id}`, url })
      return
    }
    await navigator.clipboard.writeText(url)
    toast.success("نُسخ رابط التحقق من الشهادة")
  } catch {
    // The user closed the share sheet: nothing to do.
  }
}

function BackButton() {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => (history.length > 1 ? navigate(-1) : navigate("/app/certificates"))}
      className="inline-flex h-11 items-center gap-0.5 text-[17px] text-primary"
    >
      <ChevronRight className="size-[22px]" aria-hidden />
      رجوع
    </button>
  )
}

/** Board AppCertificate: the signed outage certificate with a real QR to /verify/<id>. */
export function CertificateScreen({ customer }: { customer: PhoneCustomer }) {
  const { step, phase, times, live } = useStory()
  const id = customer.certId
  const to = live.at[5] ?? times.start
  return (
    <div className="flex min-h-full flex-col">
      <TopBar
        back={<BackButton />}
        title="شهادة الانقطاع"
        action={
          step >= 7 ? (
            <button
              type="button"
              aria-label="نسخ رابط التحقق"
              onClick={async () => {
                await navigator.clipboard?.writeText(verifyUrl(id))
                toast.success("نُسخ رابط التحقق من الشهادة")
              }}
              className="flex size-11 items-center justify-center rounded-full text-primary active:bg-muted"
            >
              <LinkIcon className="size-[22px]" aria-hidden />
            </button>
          ) : null
        }
      />
      {step < 7 ? (
        <main className="flex flex-1 flex-col px-4">
          <Pending restored={phase === "restored"} />
        </main>
      ) : (
        <main className="flex flex-1 flex-col gap-3 px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)]">
          <article aria-label="شهادة انقطاع خدمة" className="overflow-hidden rounded-[20px] bg-card shadow-e3">
            <div className="flex items-center justify-between gap-3 bg-primary px-4 py-3.5 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-[10px] bg-primary-foreground/20">
                  <RadioTower className="size-5" aria-hidden />
                </span>
                <div>
                  <span className="block text-[15px] leading-5 font-bold">شهادة انقطاع خدمة</span>
                  <span className="block text-xs leading-4 text-primary-foreground/85">{OPERATOR.name} · بيانات محاكاة</span>
                </div>
              </div>
              <span className="inline-flex h-6 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-semibold text-secondary">
                <BadgeCheck className="size-3.5" aria-hidden />
                موثّقة
              </span>
            </div>
            <div className="flex flex-col items-center gap-2 px-4 pt-[18px] pb-1.5">
              <span className="flex rounded-[14px] border bg-card p-2.5">
                <Qr value={verifyUrl(id)} size={148} label={`رمز التحقق من الشهادة ${id}`} />
              </span>
              <span className="text-[13px] leading-[18px] text-muted-foreground">امسح الرمز للتحقق من الشهادة</span>
            </div>
            <div className="px-4 pt-1 pb-1.5">
              <InfoRow label="رقم الشهادة" value={<Ltr>{id}</Ltr>} />
              <InfoRow label="الخط" value={<Ltr>{customer.line}</Ltr>} />
              <InfoRow label="المنطقة" value={`${INCIDENT.place}، ${INCIDENT.city}`} />
              <InfoRow label="من" value={`${times.date} · ${times.detect}`} />
              <InfoRow label="إلى" value={`${longDate(to)} · ${times.restoredAt}`} />
              <InfoRow label="المدة" value={outageText(times)} />
              <InfoRow label="صدرت" value={`${times.dateShort} · ${times.stepTime(7)}`} last />
            </div>
            <p className="border-t border-muted bg-muted/50 px-4 pt-2.5 pb-3.5 text-xs leading-[18px] text-muted-foreground">
              تثبت انقطاع الخدمة عن الخط، ولا تثبت ما كان يفعله صاحبه. رقم الحالة <Ltr>{INCIDENT.ref}</Ltr>.
            </p>
          </article>
          <div className="mt-auto grid grid-cols-2 gap-2 pt-4 print:hidden">
            <Button onClick={() => share(id)} className="h-[50px] w-full rounded-[14px] text-base font-semibold">
              <Share className="size-5" aria-hidden />
              مشاركة
            </Button>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="h-[50px] w-full rounded-[14px] bg-card text-base font-semibold"
            >
              <Download className="size-5" aria-hidden />
              حفظ PDF
            </Button>
          </div>
        </main>
      )}
    </div>
  )
}

function Pending({ restored }: { restored: boolean }) {
  return (
    <Empty className="flex-none py-16">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
          {restored ? <Spinner /> : <FileBadge aria-hidden />}
        </EmptyMedia>
        <EmptyTitle>{restored ? "تُصدر شهادتك الآن" : "لا توجد شهادة بعد"}</EmptyTitle>
        <EmptyDescription>
          {restored
            ? "عادت الخدمة. نوقّع شهادة الانقطاع رقميًا وتصلك هنا خلال دقائق."
            : "عند انقطاع الخدمة عن خطك نصدر لك شهادة موثّقة برمز QR بعد عودتها، دون طلب منك."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

/** Certificates tab: the customer's certificates (one after this outage, from step 7). */
export function CertificatesScreen({ customer }: { customer: PhoneCustomer }) {
  const { step, phase, times } = useStory()
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="الشهادات" sub="شهادات انقطاع موثّقة يتحقق منها أي أحد" />
        {step >= 7 ? (
          <PhoneCard className="px-4">
            <ul>
              <ListRow
                icon={<FileBadge aria-hidden />}
                title={`قطع كيبل · ${INCIDENT.place}`}
                sub={
                  <>
                    <Ltr>{customer.certId}</Ltr> · {times.dateShort} · {outageText(times)}
                  </>
                }
                to="/app/certificate"
                last
              />
            </ul>
          </PhoneCard>
        ) : (
          <PhoneCard>
            <Pending restored={phase === "restored"} />
          </PhoneCard>
        )}
      </main>
    </>
  )
}
