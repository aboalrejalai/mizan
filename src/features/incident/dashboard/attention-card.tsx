import { Link } from "react-router-dom"
import { CalendarClock, HardHat, Repeat, WifiOff, type LucideIcon } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { fmt } from "@/data/demo"
import { useHero } from "../data"
import { SectionCard } from "../section-card"

type Item = { icon: LucideIcon; tone: string; title: string; body: string; link: string; to: string }

function items(restored: boolean, restoredAt: string): Item[] {
  return [

  {
    icon: HardHat,
    tone: "bg-warning/10 text-warning",
    title: "السبب مستثنى في العقود",
    body: "عطل الياسمين سببه مقاول. قاعدتك الحالية تشمله بالاستحقاق.",
    link: "القاعدة",
    to: "/console/rules",
  },
  {
    icon: WifiOff,
    tone: "bg-info/10 text-info",
    title: restored ? `${fmt(8)} خطوط بلغها الإبلاغ عند العودة` : `${fmt(8)} خطوط لم يصلها الإبلاغ بعد`,
    body: restored ? `بلا Wi-Fi ولا بريد. وصلتها رسالة نصية ${restoredAt} مع الاستحقاق.` : "بلا Wi-Fi ولا بريد. تصلها رسالة نصية فور عودة الخدمة.",
    link: "الرسائل",
    to: "/console/messages",
  },
  {
    icon: Repeat,
    tone: "bg-destructive/10 text-destructive",
    title: `${fmt(3)} خطوط تكرر عليها الانقطاع`,
    body: `انقطاعان خلال ${fmt(30)} يومًا في حي الياسمين.`,
    link: "الخطوط",
    to: "/console/lines",
  },
  {
    icon: CalendarClock,
    tone: "bg-primary/10 text-primary",
    title: "صيانة مجدولة الليلة 1:00 ص",
    body: `${fmt(86)} خطًا في حي الندى يُبلَّغون مسبقًا الساعة 6:00 م.`,
    link: "الخريطة",
    to: "/console/map",
  },
  ]
}

/** «يحتاج انتباهك»: four items, each with a link to the screen that handles it. */
export function AttentionCard() {
  const f = useHero()
  const ITEMS = items(f.restored, f.restoredAt)
  return (
    <SectionCard title="يحتاج انتباهك" description={`${fmt(ITEMS.length)} بنود`} className="pb-2" contentClassName="px-0">
      <ul>
        {ITEMS.map((item, i) => (
          <li key={item.title}>
            {i > 0 && <Separator />}
            <div className="flex items-start gap-3 px-5 py-4">
              <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", item.tone)}>
                <item.icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{item.body}</p>
              </div>
              <Link to={item.to} className="shrink-0 text-sm font-medium text-primary hover:underline">
                {item.link}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
