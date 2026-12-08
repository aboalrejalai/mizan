import { Link, useNavigate, useParams } from "react-router-dom"
import { CircleCheck, Ellipsis, FileText, HardHat, Map as MapIcon, MessageSquareText, MonitorPlay, Send, TriangleAlert, Unplug } from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/shell/page-header"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { INCIDENT } from "@/data/demo"
import { useStory } from "@/story/story"
import { Pill, SeverityBadge } from "@/features/incident/status"
import { useHero } from "@/features/incident/data"
import { KpiStrip } from "@/features/incident/detail/kpi-strip"
import { DetailMapCard } from "@/features/incident/detail/map-card"
import { TimelineCard } from "@/features/incident/detail/timeline-card"
import { BalanceCard } from "@/features/incident/detail/balance-card"
import { BillingCard } from "@/features/incident/detail/billing-card"
import { MessagesCard } from "@/features/incident/detail/messages-card"

// Boards: design/IncidentLive.dc.html (live) and design/IncidentRestored.dc.html (restored), on the real demo clock.
export default function IncidentDetailPage() {
  const { id } = useParams()
  const { phase } = useStory()
  const hero = useHero()
  const navigate = useNavigate()
  const restored = phase === "restored"

  if (id !== INCIDENT.id) return <UnknownIncident id={id} />

  return (
    <>
      <PageHeader
        icon={Unplug}
        title={`${INCIDENT.title} · ${INCIDENT.place}`}
        description={
          <>
            <span dir="ltr">{INCIDENT.ref}</span> · {INCIDENT.city} · {INCIDENT.cause}
            <span className="mt-1 block">
              {hero.started
                ? restored
                  ? `${hero.date} · من ${hero.start} إلى ${hero.restoredAt} · دام ${hero.duration}`
                  : `${hero.date} · بدأ ${hero.start} · منذ ${hero.duration} · العودة المتوقعة ${hero.eta}`
                : `${hero.date} · لم يبدأ العطل بعد`}
            </span>
            <span className="mt-3 flex flex-wrap gap-2">
              {restored ? (
                <Pill tone="success" icon={<CircleCheck />}>عادت الخدمة</Pill>
              ) : (
                <Pill tone="warning" dot>قيد الإصلاح</Pill>
              )}
              <SeverityBadge level={INCIDENT.severity} prefix="خطورة" />
              <Pill tone="outline" icon={<HardHat />}>{INCIDENT.causeTag}</Pill>
            </span>
          </>
        }
        actions={
          <>
            {restored ? (
              <Button asChild variant="outline" className="rounded-lg">
                <Link to="/console/compliance">
                  <FileText data-icon="inline-start" />
                  تقرير العطل
                </Link>
              </Button>
            ) : (
              <Button variant="outline" className="rounded-lg" onClick={() => toast.success("أُرسل التحديث إلى 37 خطًا عبر التطبيق والبريد")}>
                <Send data-icon="inline-start" />
                أرسل تحديثًا الآن
              </Button>
            )}
            <Button asChild className="rounded-lg">
              <Link to="/stage">
                <MonitorPlay data-icon="inline-start" />
                وضع العرض
              </Link>
            </Button>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-lg" aria-label="إجراءات أخرى">
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate("/console/map")}>
                  <MapIcon />
                  فتح في الخريطة الحية
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/console/messages")}>
                  <MessageSquareText />
                  مركز الرسائل
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/console/compliance")}>
                  <FileText />
                  تقرير العطل
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />
      <KpiStrip />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <DetailMapCard key={restored ? "restored" : "live"} restored={restored} />
        <TimelineCard />
        <BalanceCard />
        <BillingCard />
      </div>
      <MessagesCard />
    </>
  )
}

function UnknownIncident({ id }: { id?: string }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <TriangleAlert />
        </EmptyMedia>
        <EmptyTitle>
          العطل <span dir="ltr">{id}</span> خارج بيانات العرض
        </EmptyTitle>
        <EmptyDescription>بيئة المحاكاة تعرض تفاصيل عطل حي الياسمين فقط.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button asChild className="rounded-lg">
          <Link to={`/console/incidents/${INCIDENT.id}`}>عطل حي الياسمين</Link>
        </Button>
        <Button asChild variant="outline" className="rounded-lg">
          <Link to="/console/incidents">كل الأعطال</Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
