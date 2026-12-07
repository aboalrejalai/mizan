import { Bell, FileBadge, MessageSquareText, ShieldCheck, UserRound } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { OPERATOR } from "@/data/demo"
import { PHONE_CUSTOMERS, rememberCustomer, type PhoneCustomer, type PhoneCustomerId } from "../data"
import { BellLink, ListRow, Ltr, PhoneCard, ScreenTitle, TopBar } from "../parts"

/** حسابي: who the line belongs to, the demo customer switch, and links to the SMS and the verify page. */
export function AccountScreen({ customer }: { customer: PhoneCustomer }) {
  const navigate = useNavigate()
  return (
    <>
      <TopBar action={<BellLink />} />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="حسابي" />
        <PhoneCard className="flex-row items-center gap-3 p-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[17px] leading-6 font-semibold">{customer.name}</p>
            <p className="text-[13px] leading-[18px] text-muted-foreground">
              {customer.label} · <Ltr>{customer.line}</Ltr>
            </p>
          </div>
        </PhoneCard>

        <PhoneCard className="gap-2 p-4">
          <p className="text-[13px] leading-[18px] font-semibold text-muted-foreground">العميل في هذا العرض</p>
          <ToggleGroup
            type="single"
            dir="rtl"
            variant="outline"
            value={customer.id}
            onValueChange={(v) => {
              if (!v) return
              rememberCustomer(v as PhoneCustomerId)
              navigate(`/app?c=${v}`)
            }}
            className="w-full"
          >
            {Object.values(PHONE_CUSTOMERS).map((c) => (
              <ToggleGroupItem key={c.id} value={c.id} className="h-11 flex-1 flex-col gap-0 leading-4">
                <span className="text-sm font-semibold">{c.name}</span>
                <span className="text-[11px] text-muted-foreground">{c.prepaid ? "مسبق الدفع" : c.id === "reem" ? "تعمل عن بُعد" : "مفوتر"}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </PhoneCard>

        <PhoneCard className="px-4">
          <ul>
            <ListRow icon={<Bell aria-hidden />} title="الإشعارات" sub="رسائل العطل والتحديثات" to="/app/notifications" />
            <ListRow icon={<FileBadge aria-hidden />} title="شهادات الانقطاع" sub="شهاداتك الموثّقة" to="/app/certificates" />
            <ListRow
              icon={<MessageSquareText aria-hidden />}
              title="رسالة SMS عند العودة"
              sub="ما يصل الخطوط التي لا تطبيق لها"
              to="/app/sms"
            />
            <ListRow
              icon={<ShieldCheck aria-hidden />}
              title="التحقق من شهادة"
              sub={`صفحة عامة من ${OPERATOR.name}`}
              to={`/verify/${customer.certId}`}
              last
            />
          </ul>
        </PhoneCard>
        <p className="px-1 text-xs leading-[18px] text-muted-foreground">{OPERATOR.name} · بيانات محاكاة، لا بيانات عملاء حقيقية.</p>
      </main>
    </>
  )
}
