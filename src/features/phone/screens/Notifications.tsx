import { BellOff, RadioTower } from "lucide-react"
import { Link } from "react-router-dom"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { OPERATOR } from "@/data/demo"
import { useStory } from "@/story/story"
import { useNotes, type PhoneCustomer } from "../data"
import { PhoneCard, ScreenTitle, TopBar } from "../parts"

/** The messages the operator sent this line so far, newest first; driven by the story step. */
export function NotificationsScreen({ customer }: { customer: PhoneCustomer }) {
  const { step } = useStory()
  const notes = useNotes(customer)
    .filter((n) => n.step <= step)
    .reverse()
  return (
    <>
      <TopBar back={{ to: "/app", label: "الرئيسية" }} title="الإشعارات" />
      <main className="flex flex-col gap-3 px-4 pt-1">
        <ScreenTitle title="الإشعارات" sub="كل ما أرسلناه لك عن الخدمة في حيّك" />
        {notes.length === 0 ? (
          <PhoneCard>
            <Empty className="py-14">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <BellOff aria-hidden />
                </EmptyMedia>
                <EmptyTitle>لا إشعارات</EmptyTitle>
                <EmptyDescription>إن حدث عطل في حيّك نبلغك فورًا بسببه وموعد عودته.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </PhoneCard>
        ) : (
          <ol className="flex flex-col gap-2">
            {notes.map((n) => (
              <li key={n.step} className="list-none">
                <Link to={n.to} className="block active:opacity-80">
                  <PhoneCard className="flex-row items-start gap-3 p-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
                      <RadioTower className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[13px] leading-[18px] font-semibold text-label">{OPERATOR.name}</span>
                        <span className="text-xs leading-4 text-muted-foreground tabular-nums">{n.time}</span>
                      </span>
                      <span className="block text-[15px] leading-[22px] font-bold">{n.title}</span>
                      <span className="block text-sm leading-5 text-label">{n.body}</span>
                    </span>
                  </PhoneCard>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </main>
    </>
  )
}
