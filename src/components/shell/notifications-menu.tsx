import { Link } from "react-router-dom"
import { Bell, CircleCheck, MessageSquareWarning, TriangleAlert } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { INCIDENT, fmt } from "@/data/demo"
import { minutesCount, useHero, type Hero } from "@/features/incident/data"

type Note = { id: string; icon: LucideIcon; title: string; body: string; time: string; link: string; minStep: number }

/** The live incident's notifications, each at the real time its step was reached. */
const notes = (h: Hero): Note[] => [
  { id: "n1", icon: TriangleAlert, title: "عطل جديد عالي الخطورة", body: `قطع كيبل ألياف في حي الياسمين · ${fmt(INCIDENT.lines)} خطًا`, time: h.at(1), link: `/console/incidents/${INCIDENT.id}`, minStep: 1 },
  { id: "n2", icon: MessageSquareWarning, title: "8 خطوط لم يصلها الإبلاغ", body: "بلا Wi-Fi ولا بريد. تُرسل رسالة نصية عند العودة.", time: h.at(3), link: "/console/messages", minStep: 3 },
  { id: "n3", icon: CircleCheck, title: "عادت الخدمة وأُدّيت الحقوق", body: `${minutesCount(INCIDENT.lines * h.mins)}-خط أُعيدت تلقائيًا · دام العطل ${h.duration}`, time: h.at(6), link: "/console/certificates", minStep: 6 },
]

// Takwin's header bell, fed by the demo story.
export function NotificationsMenu() {
  const hero = useHero()
  const list = notes(hero).filter((n) => hero.step >= n.minStep).reverse()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={list.length ? `الإشعارات، ${list.length} جديدة` : "الإشعارات"}>
          <Bell />
          {list.length > 0 && <span className="absolute end-1.5 top-1.5 size-2 rounded-full border-2 border-background bg-destructive" aria-hidden />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-1 md:w-96">
        <DropdownMenuLabel className="px-2 py-1.5 text-sm font-semibold">الإشعارات</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {list.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">لا توجد إشعارات لعرضها.</p>
        ) : (
          list.map((n) => (
            <DropdownMenuItem key={n.id} asChild className="items-start gap-3">
              <Link to={n.link}>
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <n.icon />
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="text-sm font-medium leading-snug">{n.title}</span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">{n.body}</span>
                  <span className="text-xs text-muted-foreground">{n.time}</span>
                </span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
