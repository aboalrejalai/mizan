import { useState } from "react"
import {
  Activity,
  Bell,
  Lock,
  Mail,
  MessageSquare,
  Plug,
  Plus,
  RadioTower,
  ReceiptText,
  Save,
  Settings,
  Smartphone,
  Webhook,
} from "lucide-react"
import { toast } from "sonner"
import { PageHeader } from "@/components/shell/page-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { OPERATOR, fmt } from "@/data/demo"
import { useHero } from "@/features/incident/data"
import { Pill, Section, SettingRow } from "@/features/ops/shared"

type Tab = "general" | "integrations" | "members" | "notifications" | "security"

const SEG =
  "h-10 px-4 first:rounded-s-lg! last:rounded-e-lg! data-[state=on]:bg-primary/10 data-[state=on]:font-bold data-[state=on]:text-primary"

const MEMBERS = [
  { initials: "سق", name: "سارة القحطاني", role: "مشرفة تجربة العملاء", perms: "إدارة كاملة" },
  { initials: "فع", name: "فيصل العنزي", role: "عمليات الشبكة", perms: "الأعطال والخريطة" },
  { initials: "نش", name: "نوف الشمري", role: "الامتثال", perms: "السجل، تقرير الهيئة، اعتماد القواعد" },
  { initials: "خد", name: "خالد الدوسري", role: "دعم العملاء", perms: "الخطوط وكشف الأرقام" },
]

const soon = () => toast.info("الإعداد يتم مع فريق المشغّل عند الربط الفعلي.")

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("general")
  const show = (t: Tab) => tab === "general" || tab === t

  return (
    <>
      <PageHeader
        icon={Settings}
        title="الإعدادات"
        description="هوية المشغّل، مصادر البيانات، الأعضاء، والخصوصية."
        actions={
          <Button className="rounded-lg" onClick={() => toast.success("حُفظت التغييرات.")}>
            <Save />
            حفظ التغييرات
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="h-10 rounded-lg">
          <TabsTrigger value="general" className="rounded-md px-3">
            عام
          </TabsTrigger>
          <TabsTrigger value="integrations" className="rounded-md px-3">
            التكاملات
          </TabsTrigger>
          <TabsTrigger value="members" className="rounded-md px-3">
            الأعضاء والأدوار
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-md px-3">
            الإشعارات
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-md px-3">
            الأمان
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,484px)]">
        {tab === "general" && <OperatorCard />}
        {show("integrations") && <SourcesCard />}
        {show("members") && <MembersCard />}
        {show("security") && <PrivacyCard />}
        {tab === "notifications" && <NotificationsCard />}
      </div>
    </>
  )
}

function OperatorCard() {
  const [name, setName] = useState<string>(OPERATOR.name)
  const [sender, setSender] = useState<string>(OPERATOR.sms)
  const [domain, setDomain] = useState(`verify.${OPERATOR.domain}`)
  const [lang, setLang] = useState("customer")
  const [digits, setDigits] = useState("arabic")
  return (
    <Section icon={RadioTower} title="المشغّل" description="يظهر في الرسائل والشهادات وصفحة التحقق">
      <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="op-name" className="font-semibold">
            اسم المشغّل
          </Label>
          <Input id="op-name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 rounded-lg bg-card" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="op-sender" className="font-semibold">
            اسم المرسل في الرسائل النصية
          </Label>
          <Input
            id="op-sender"
            dir="ltr"
            value={sender}
            maxLength={11}
            onChange={(e) => setSender(e.target.value.toUpperCase())}
            className="h-10 rounded-lg bg-card"
          />
          <p className="text-xs text-muted-foreground">يظهر للعميل بدل الرقم.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="op-domain" className="font-semibold">
            نطاق صفحة التحقق
          </Label>
          <Input id="op-domain" dir="ltr" value={domain} onChange={(e) => setDomain(e.target.value)} className="h-10 rounded-lg bg-card" />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold">المنطقة الزمنية</Label>
          <Select defaultValue="riyadh">
            <SelectTrigger className="h-10! w-full rounded-lg bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="riyadh">الرياض (GMT+3)</SelectItem>
              <SelectItem value="dubai">دبي (GMT+4)</SelectItem>
              <SelectItem value="cairo">القاهرة (GMT+2)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold">لغة الرسائل الافتراضية</Label>
          <ToggleGroup type="single" variant="outline" spacing={0} value={lang} onValueChange={(v) => v && setLang(v)}>
            <ToggleGroupItem value="ar" className={SEG}>
              العربية
            </ToggleGroupItem>
            <ToggleGroupItem value="en" className={SEG}>
              English
            </ToggleGroupItem>
            <ToggleGroupItem value="customer" className={SEG}>
              حسب لغة العميل
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="font-semibold">الأرقام في اللوحة</Label>
          <ToggleGroup type="single" variant="outline" spacing={0} value={digits} onValueChange={(v) => v && setDigits(v)}>
            <ToggleGroupItem value="arabic" className={SEG}>
              عربية 123
            </ToggleGroupItem>
            <ToggleGroupItem value="latin" className={SEG}>
              لاتينية 123
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </Section>
  )
}

function SourcesCard() {
  const hero = useHero()
  const lastEvent = hero.step >= 5 ? hero.restoredAt : hero.step >= 1 ? hero.at(1) : "قبل دقائق"
  const sources = [
    { icon: Activity, title: "نظام مراقبة الشبكة", hint: `مصدر أحداث الأعطال · آخر حدث ${lastEvent}`, state: "متصل · محاكاة", on: true },
    { icon: ReceiptText, title: "نظام الفوترة", hint: "قيود عدم الاحتساب وتمديد الصلاحية", state: "متصل · محاكاة", on: true },
    { icon: MessageSquare, title: "بوابة الرسائل النصية", hint: "من الرقم الرسمي للمشغّل", state: "متصلة", on: true },
    { icon: Smartphone, title: "تطبيق المشغّل", hint: "إشعارات عبر Wi-Fi", state: "متصل", on: true },
    { icon: Mail, title: "البريد الإلكتروني", hint: "للعملاء الذين سجّلوا بريدًا", state: "متصل", on: true },
    { icon: Webhook, title: "Webhook للأنظمة الأخرى", hint: "لم يُضبط بعد", state: "غير مفعّل", on: false },
  ]
  return (
    <Section icon={Plug} title="مصادر البيانات والقنوات" description="ميزان يقرأ من أنظمة المشغّل القائمة ولا يعيد بناءها">
      <ul className="flex flex-col divide-y border-t">
        {sources.map((s) => {
          const Icon = s.icon
          return (
            <li key={s.title} className="flex items-center gap-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground">
                <Icon className="size-4" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{s.title}</span>
                <span className="text-xs text-muted-foreground">{s.hint}</span>
              </span>
              <Pill tone={s.on ? "success" : "muted"} dot className={s.on ? undefined : "bg-card"}>
                {s.state}
              </Pill>
              <Button variant="ghost" size="sm" onClick={soon}>
                إعداد
              </Button>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

function MembersCard() {
  return (
    <Section
      title="الأعضاء والأدوار"
      description={`${fmt(MEMBERS.length)} أعضاء`}
      action={
        <Button variant="outline" className="rounded-lg bg-card" onClick={() => toast.info("الدعوات تُرسل من بيئة المشغّل الفعلية.")}>
          <Plus />
          دعوة عضو
        </Button>
      }
      className="pb-0"
      contentClassName="px-0"
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {["العضو", "الدور", "الصلاحيات", "الحالة"].map((h) => (
              <TableHead key={h} className="h-11 px-3 text-muted-foreground first:ps-5 last:pe-5">
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {MEMBERS.map((m) => (
            <TableRow key={m.name} className="h-[53px]">
              <TableCell className="ps-5 pe-3">
                <span className="flex items-center gap-2.5">
                  <Avatar className="size-7">
                    <AvatarFallback className="bg-muted text-[11px] font-semibold">{m.initials}</AvatarFallback>
                  </Avatar>
                  <span className="font-semibold">{m.name}</span>
                </span>
              </TableCell>
              <TableCell className="px-3">{m.role}</TableCell>
              <TableCell className="px-3">{m.perms}</TableCell>
              <TableCell className="pe-5 ps-3">
                <Pill tone="success" dot>
                  نشط
                </Pill>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Section>
  )
}

function PrivacyCard() {
  const [sim, setSim] = useState(true)
  const [mask, setMask] = useState(true)
  const [second, setSecond] = useState(true)
  return (
    <Section icon={Lock} title="البيانات والخصوصية" description="بيانات العملاء لا تخرج من بيئة المشغّل" contentClassName="flex flex-col divide-y border-t">
      <SettingRow className="py-4" title="بيئة المحاكاة" hint="أبراج ومشتركون وهميون. تظهر شارة «بيانات محاكاة» في كل شاشة.">
        <Switch checked={sim} onCheckedChange={setSim} aria-label="بيئة المحاكاة" />
      </SettingRow>
      <SettingRow className="py-4" title="تقنيع أرقام الخطوط" hint="تظهر آخر أربعة أرقام فقط لغير المخوّلين.">
        <Switch checked={mask} onCheckedChange={setMask} aria-label="تقنيع أرقام الخطوط" />
      </SettingRow>
      <SettingRow className="py-4" title="موافقة ثانية على تغيير القواعد" hint="من عضو بدور الامتثال.">
        <Switch checked={second} onCheckedChange={setSecond} aria-label="موافقة ثانية على تغيير القواعد" />
      </SettingRow>
      <SettingRow className="pt-4" title="مدة الاحتفاظ بالسجل">
        <Select defaultValue="5y">
          <SelectTrigger className="h-10! min-w-32 rounded-lg bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3y">3 سنوات</SelectItem>
            <SelectItem value="5y">5 سنوات</SelectItem>
            <SelectItem value="10y">10 سنوات</SelectItem>
          </SelectContent>
        </Select>
      </SettingRow>
    </Section>
  )
}

function NotificationsCard() {
  const items = [
    { title: "عطل جديد", hint: "إشعار فوري لفريق العمليات وتجربة العملاء عند رصد عطل.", on: true },
    { title: "تأخر رسالة التحديث", hint: "تنبيه إذا اقترب موعد التحديث المعلن دون إرسال.", on: true },
    { title: "قيود استحقاق فشلت", hint: "تنبيه للفوترة إذا رفض النظام قيدًا.", on: true },
    { title: "ملخص يومي بالبريد", hint: "الأعطال والرسائل والشهادات في رسالة واحدة صباحًا.", on: false },
  ]
  return (
    <Section icon={Bell} title="الإشعارات" description="تنبيهات فريق المشغّل، لا العملاء" contentClassName="flex flex-col divide-y border-t">
      {items.map((i) => (
        <SettingRow key={i.title} className="py-4" title={i.title} hint={i.hint}>
          <Switch defaultChecked={i.on} aria-label={i.title} />
        </SettingRow>
      ))}
    </Section>
  )
}
