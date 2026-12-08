import type { ReactNode } from "react"
import { ChevronRight, Info, RadioTower } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { INCIDENT, OPERATOR, fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { Ltr } from "../parts"
import { outageText } from "../data"

/**
 * Board AppSms: the text a line without the app (and without Wi-Fi) gets when the network comes back.
 * Drawn like the phone's Messages thread; before the restore the thread is still empty.
 */
export function SmsScreen() {
  const navigate = useNavigate()
  const { phase, times } = useStory()
  const sent = phase === "restored"
  return (
    <div className="flex min-h-full flex-col bg-card">
      <header className="relative flex shrink-0 flex-col items-center gap-1.5 border-b bg-muted/40 px-4 pt-3 pb-3">
        <button
          type="button"
          aria-label="رجوع"
          onClick={() => navigate("/app/account")}
          className="absolute top-1/2 start-2 flex size-11 -translate-y-1/2 items-center justify-center text-info"
        >
          <ChevronRight className="size-6" aria-hidden />
        </button>
        <span className="flex size-[46px] items-center justify-center rounded-full bg-primary text-primary-foreground">
          <RadioTower className="size-6" aria-hidden />
        </span>
        <span className="text-xs leading-4 font-semibold">{OPERATOR.name}</span>
      </header>

      <main className="flex flex-1 flex-col gap-2 px-3.5 pt-3.5 pb-2">
        {sent ? (
          <>
            <span className="self-center text-xs leading-4 text-muted-foreground">رسالة نصية · اليوم {times.restoredAt}</span>
            <Bubble>
              انقطعت الخدمة في حيّك اليوم من {times.detect} إلى {times.restoredAt} بسبب قطع كيبل، وتعذّر إبلاغك وقتها لأن خطك كان بلا شبكة.
            </Bubble>
            <Bubble>
              عادت الخدمة. لم نحتسب عليك {outageText(times, true)}، ومددنا صلاحية باقتك. شهادة الانقطاع:{" "}
              <Ltr className="text-info underline">op.example/c/4172</Ltr>
            </Bubble>
            <span className="self-start px-2 text-xs leading-4 text-muted-foreground">{times.restoredAt}</span>
          </>
        ) : (
          <span className="mt-6 self-center text-center text-[13px] leading-5 text-muted-foreground">
            لا رسائل بعد.
            <br />
            {phase === "live" ? "الخط بلا شبكة الآن؛ تصله الرسالة عند عودتها." : "تصل هنا رسالة نصية إن انقطعت الخدمة عن خط بلا تطبيق."}
          </span>
        )}
        <div className="mt-auto flex items-start gap-2 rounded-[14px] bg-muted/50 px-3 py-2.5 text-[13px] leading-[19px] text-label">
          <Info className="mt-px size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            الخطوط التي لا تطبيق لها ولا Wi-Fi تصلها الرسالة نفسها عند عودة الشبكة: {fmt(INCIDENT.unreached)} خطوط في هذا العطل.
          </span>
        </div>
      </main>
      <div className="shrink-0 px-3.5 pt-2 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <div className="flex h-[38px] items-center rounded-full border border-muted-foreground/30 px-3.5 text-[15px] text-muted-foreground/70">
          لا يمكن الرد على هذا المرسل
        </div>
      </div>
    </div>
  )
}

function Bubble({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-[84%] self-start rounded-[20px] rounded-es-md bg-muted px-3.5 py-2.5 text-base leading-6">{children}</div>
  )
}
