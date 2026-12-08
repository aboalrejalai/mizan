import { useState } from "react"
import { Link } from "react-router-dom"
import {
  ChevronLeft,
  GripVertical,
  Mail,
  MessageSquare,
  MessageSquareText,
  Phone,
  Plus,
  ReceiptText,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/shell/page-header"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { INCIDENT, fmt } from "@/data/demo"
import { useStory } from "@/story/story"
import { MessagePreview } from "@/features/ops/MessagePreview"
import { TemplateBody } from "@/features/ops/TemplateEditor"
import { TEMPLATES, countLabel, liveValues, templateAt, type TemplateId } from "@/features/ops/messages-data"
import { useHero } from "@/features/incident/data"
import { Pill, Section, StatStrip } from "@/features/ops/shared"

const CHANNELS = [
  { id: "app", icon: Smartphone, title: "تطبيق المشغّل عبر Wi-Fi", hint: "إشعار فوري. يصل والخط منقطع.", on: true },
  { id: "email", icon: Mail, title: "البريد الإلكتروني", hint: "للعملاء الذين سجّلوا بريدًا.", on: true },
  { id: "sms", icon: MessageSquare, title: "رسالة نصية عند عودة الخدمة", hint: "الخط المنقطع لا تصله رسالة نصية قبل ذلك.", on: true },
  { id: "alt", icon: Phone, title: "رسالة نصية لرقم بديل", hint: "إن سجّل العميل رقمًا على شبكة أخرى.", on: false },
]

export default function MessagesPage() {
  const { step, phase } = useStory()
  const [selected, setSelected] = useState<TemplateId>("first")
  const [bodies, setBodies] = useState(() => Object.fromEntries(TEMPLATES.map((t) => [t.id, { ar: t.ar, en: t.en }])))
  const [channels, setChannels] = useState(() => Object.fromEntries(CHANNELS.map((c) => [c.id, c.on])))
  const [verify, setVerify] = useState(true)

  const t = TEMPLATES.find((x) => x.id === selected)!
  const body = bodies[selected]
  const hero = useHero()
  const values = liveValues(hero)
  const counts = [countLabel(body.ar, true, values), countLabel(body.en, false, values)]
  const restored = phase === "restored"
  let priority = 0

  const status = (id: TemplateId) => {
    if (id === "restore") return restored ? { tone: "success" as const, text: `أُرسلت ${hero.restoredAt}` } : { tone: "warning" as const, text: "مجدولة" }
    if (id === "update" && step >= 1 && step < 4) return { tone: "warning" as const, text: `مجدولة ${hero.nextUpdate}` }
    return { tone: "success" as const, text: "مفعّل" }
  }
  const st = status(selected)

  return (
    <>
      <PageHeader
        icon={MessageSquareText}
        title="مركز الرسائل"
        description="قوالب الإبلاغ بالعربية والإنجليزية، وترتيب القنوات، ونسب الوصول."
        actions={
          <>
            <Button asChild variant="outline" className="rounded-lg bg-card">
              <Link to="/console/compliance">
                <ReceiptText />
                سجل الإرسال
              </Link>
            </Button>
            <Button className="rounded-lg" onClick={() => toast.info("القوالب الجديدة تُضاف من بيئة المشغّل الفعلية.")}>
              <Plus />
              قالب جديد
            </Button>
          </>
        }
      />

      <StatStrip
        items={[
          { label: "رسائل أُرسلت", value: "17,420", footer: "آخر 30 يومًا · 38 عطلًا" },
          { label: "وصلت", value: "98.2%", footer: "17,106 رسائل" },
          { label: "خلال 5 دقائق من الرصد", value: "96.4%", footer: "للإبلاغ الأول" },
          {
            label: "اتصلوا بالدعم بعد الإبلاغ",
            value: "4%",
            footer: (
              <>
                مقابل 33% دون إبلاغ
                <Pill tone="muted" className="h-5 bg-card text-foreground">
                  مثال توضيحي
                </Pill>
              </>
            ),
          },
        ]}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[264px_minmax(0,1fr)] xl:grid-cols-[264px_minmax(0,1fr)_316px]">
        <Section title="القوالب" description="6 قوالب · بالعربية والإنجليزية" contentClassName="px-3">
          <ul className="flex flex-col gap-1">
            {TEMPLATES.map((x) => {
              const Icon = x.icon
              const active = x.id === selected
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(x.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border border-transparent px-3 py-3 text-start transition-colors hover:bg-muted",
                      active && "border-primary/25 bg-primary/10 hover:bg-primary/10",
                    )}
                  >
                    <Icon className={cn("mt-0.5 size-4 shrink-0 text-muted-foreground", active && "text-primary")} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-2 font-semibold">
                        {x.title}
                        {x.id === "restore" && !restored && (
                          <Pill tone="warning" className="h-5 px-1.5">
                            مجدولة
                          </Pill>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">{x.hint}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Section>

        <Section
          title={t.title}
          description={t.lead}
          action={
            <Pill tone={st.tone} dot>
              {st.text}
            </Pill>
          }
          contentClassName="flex flex-col gap-5"
        >
          <TemplateBody
            key={`${selected}-ar`}
            lang="ar"
            label="العربية"
            count={counts[0]}
            value={body.ar}
            onChange={(ar) => setBodies((b) => ({ ...b, [selected]: { ...b[selected], ar } }))}
          />
          <TemplateBody
            key={`${selected}-en`}
            lang="en"
            label="English"
            count={counts[1]}
            value={body.en}
            onChange={(en) => setBodies((b) => ({ ...b, [selected]: { ...b[selected], en } }))}
          />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">المتغيرات:</span>
            {t.vars.map((v) => (
              <Button
                key={v}
                variant="outline"
                size="xs"
                className="rounded-md bg-card font-normal"
                title="أضف المتغير إلى النص العربي"
                onClick={() => setBodies((b) => ({ ...b, [selected]: { ...b[selected], ar: `${b[selected].ar} {${v}}` } }))}
              >
                {v}
              </Button>
            ))}
          </div>

          <Separator />

          <div className="flex flex-col gap-3">
            <span className="text-sm font-semibold">القنوات بالترتيب</span>
            {CHANNELS.map((c) => {
              const Icon = c.icon
              const on = channels[c.id]
              if (on) priority += 1
              return (
                <div key={c.id} className="flex items-center gap-3 rounded-lg border px-3 py-3">
                  <GripVertical className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{c.title}</span>
                    <span className="text-xs text-muted-foreground">{c.hint}</span>
                  </span>
                  <Pill tone="muted" className="h-6 border-transparent">
                    {on ? `الأولوية ${fmt(priority)}` : "متوقفة"}
                  </Pill>
                  <Switch
                    checked={on}
                    onCheckedChange={(v) => setChannels((s) => ({ ...s, [c.id]: v }))}
                    aria-label={c.title}
                  />
                </div>
              )
            })}
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3">
            <ShieldCheck className="size-5 shrink-0 text-warning" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold text-warning">التحقق قبل الإرسال</span>
              <span className="text-xs text-muted-foreground">
                لا تُرسل الرسالة إلا بعد تأكيد العطل من مصدرين. التنبيه الخاطئ يضر الثقة.
              </span>
            </span>
            <Switch checked={verify} onCheckedChange={setVerify} aria-label="التحقق قبل الإرسال" />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button className="rounded-lg" onClick={() => toast.success(`حُفظ قالب «${t.title}».`)}>
              <Save />
              حفظ القالب
            </Button>
            <Button
              variant="outline"
              className="rounded-lg bg-card"
              onClick={() => toast.success("أُرسلت نسخة تجريبية إلى رقمك المسجّل (محاكاة).")}
            >
              <Send />
              إرسال تجريبي لرقمي
            </Button>
          </div>
        </Section>

        <Section
          title="المعاينة"
          description={`كما تظهر للعميل في عطل ${INCIDENT.place}`}
          className="lg:col-span-2 xl:col-span-1"
        >
          <MessagePreview key={selected} ar={body.ar} en={body.en} at={templateAt(t.id, hero)} title={t.title} values={values} />
        </Section>
      </div>

      <Delivery step={step} restoredAt={hero.restoredAt} />
    </>
  )
}

function Delivery({ step, restoredAt }: { step: number; restoredAt: string }) {
  const notified = step >= 3
  const segs = [
    { n: 31, label: "التطبيق عبر Wi-Fi · 31 خطًا", cls: "bg-primary" },
    { n: 6, label: "البريد · 6 خطوط", cls: "bg-primary/60" },
    { n: 8, label: step >= 5 ? "رسالة نصية عند العودة · 8 خطوط" : "بانتظار عودة الخدمة · 8 خطوط", cls: step >= 5 ? "bg-info" : "bg-muted-foreground/25" },
  ]
  return (
    <Section
      title={`وصول الإبلاغ الأول · عطل ${INCIDENT.place}`}
      description={
        notified ? "37 من 45 خطًا وصلهم الإبلاغ والخدمة منقطعة" : "لم يُرسل الإبلاغ الأول بعد. يُرسل بعد تأكيد العطل من مصدرين."
      }
      action={
        <Button asChild variant="ghost" size="sm">
          <Link to={`/console/incidents/${INCIDENT.id}`}>
            تفاصيل العطل
            <ChevronLeft />
          </Link>
        </Button>
      }
      contentClassName="flex flex-col gap-3"
    >
      <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full bg-muted">
        {notified && segs.map((s) => <span key={s.label} className={cn("h-full rounded-full", s.cls)} style={{ width: `${(s.n / 45) * 100}%` }} />)}
      </div>
      {notified && (
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
          {segs.map((s) => (
            <span key={s.label} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2.5 rounded-sm", s.cls)} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      {step >= 1 && (
        <p className="mt-1 flex flex-wrap items-center gap-2 border-t pt-3 text-sm">
          <span className="font-semibold">رسالة عودة الخدمة:</span>
          {step >= 5 ? (
            <>
              <Pill tone="success" dot>
                أُرسلت {restoredAt}
              </Pill>
              <span className="text-muted-foreground">وصلت 45 من 45، منها 8 خطوط بلغها الإبلاغ الأول متأخرًا برسالة نصية.</span>
            </>
          ) : (
            <>
              <Pill tone="warning" dot>
                مجدولة
              </Pill>
              <span className="text-muted-foreground">تُرسل تلقائيًا لكل الخطوط الـ45 لحظة عودة الخدمة، مع الاستحقاق ورابط الشهادة.</span>
            </>
          )}
        </p>
      )}
    </Section>
  )
}
