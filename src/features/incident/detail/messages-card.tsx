import { Link } from "react-router-dom"
import { Check, ChevronLeft, Clock, Eye, Mail, MessageSquare, Smartphone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SectionCard } from "../section-card"
import { Pill } from "../status"

type Channel = "app" | "mail" | "sms"
const CHANNEL = {
  app: { icon: Smartphone, label: "التطبيق" },
  mail: { icon: Mail, label: "البريد" },
  sms: { icon: MessageSquare, label: "SMS" },
} as const

type Msg = {
  title: string
  body: string
  time: string
  channels: Channel[]
  recipients: string
  reached?: { count: string; split: string }
  status: { sent: boolean; label: string }
}

/** The three messages of the story, as each stands at the current step. */
function messages(step: number): Msg[] {
  const back = step >= 5
  return [
    {
      title: "الإبلاغ الأول",
      body: "«نعلم بوجود عطل في حيّك. السبب: قطع كيبل. الإصلاح المتوقع بين ١٢:٠٠ و١:٠٠ ظهرًا…»",
      time: "٩:٠٥ ص",
      channels: ["app", "mail"],
      recipients: "٤٥",
      reached: step >= 3 ? { count: "٣٧", split: "٣١ تطبيق · ٦ بريد" } : undefined,
      status: step >= 3 ? { sent: true, label: "وصلت ٨٢٪" } : { sent: false, label: "مجدولة" },
    },
    {
      title: "التحديث",
      body: "«الإصلاح جارٍ والموعد المتوقع لم يتغير. التحديث القادم عند عودة الخدمة.»",
      time: "١١:٠٠ ص",
      channels: ["app", "mail"],
      recipients: "٤٥",
      reached: step >= 4 ? { count: "٣٧", split: "٣١ تطبيق · ٦ بريد" } : undefined,
      status: step >= 4 ? { sent: true, label: "في موعدها" } : { sent: false, label: "مجدولة" },
    },
    {
      title: "رسالة العودة",
      body: back
        ? "«عادت الخدمة. لم نحتسب عليك ٤ ساعات، ومددنا صلاحية باقتك. شهادة الانقطاع: [رابط]»"
        : "«عادت الخدمة. لم نحتسب عليك مدة الانقطاع، ومددنا صلاحية باقتك. شهادة الانقطاع: [رابط]»",
      time: back ? "١:٠٠ م" : "عند العودة",
      channels: ["sms", "app"],
      recipients: "٤٥",
      reached: back ? { count: "٤٥", split: "٤٥ SMS · ٣٣ تطبيق" } : undefined,
      status: back ? { sent: true, label: "وصلت ١٠٠٪" } : { sent: false, label: "مجدولة" },
    },
  ]
}

/** «الرسائل المرسلة» on the incident page. */
export function MessagesCard({ step }: { step: number }) {
  return (
    <SectionCard
      title="الرسائل المرسلة"
      description="من الرقم الرسمي للمشغّل. الخط المنقطع لا تصله رسالة نصية، فيُبلَّغ عبر التطبيق على Wi-Fi أو البريد."
      action={
        <Button asChild variant="ghost" size="sm" className="rounded-lg">
          <Link to="/console/messages">
            مركز الرسائل
            <ChevronLeft data-icon="inline-end" />
          </Link>
        </Button>
      }
      className="pb-0 contain-inline-size"
      contentClassName="px-0"
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="ps-5 text-start">الرسالة</TableHead>
            <TableHead className="text-start">الوقت</TableHead>
            <TableHead className="text-start">القناة</TableHead>
            <TableHead className="text-start">المستلمون</TableHead>
            <TableHead className="text-start">وصلت</TableHead>
            <TableHead className="text-start">الحالة</TableHead>
            <TableHead className="pe-5">
              <span className="sr-only">معاينة</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {messages(step).map((m) => (
            <TableRow key={m.title}>
              <TableCell className="max-w-[28rem] py-3.5 ps-5 whitespace-normal">
                <p className="font-semibold">{m.title}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{m.body}</p>
              </TableCell>
              <TableCell>{m.time}</TableCell>
              <TableCell>
                <div className="flex gap-1.5">
                  {m.channels.map((c) => {
                    const ch = CHANNEL[c]
                    return (
                      <Badge key={c} variant="outline" className="h-6 gap-1 rounded-md bg-card px-2">
                        <ch.icon aria-hidden />
                        {ch.label}
                      </Badge>
                    )
                  })}
                </div>
              </TableCell>
              <TableCell>{m.recipients}</TableCell>
              <TableCell>
                {m.reached ? (
                  <>
                    <p className="font-medium">{m.reached.count}</p>
                    <p className="text-xs text-muted-foreground">{m.reached.split}</p>
                  </>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                {m.status.sent ? (
                  <Pill tone="success" icon={<Check />}>{m.status.label}</Pill>
                ) : (
                  <Pill tone="outline" icon={<Clock />}>{m.status.label}</Pill>
                )}
              </TableCell>
              <TableCell className="pe-5">
                <Button asChild variant="ghost" size="sm" className="rounded-lg">
                  <Link to="/console/messages">
                    <Eye data-icon="inline-start" />
                    معاينة
                  </Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SectionCard>
  )
}
