import * as React from "react"
import { useNavigate } from "react-router-dom"
import { FileCheck2, Search, Smartphone, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/kbd"
import { NAV_GROUPS } from "./nav"

const QUICK = [
  { group: "الأعطال", icon: TriangleAlert, title: "قطع كيبل ألياف · حي الياسمين", hint: "INC-1207-004", path: "/console/incidents/INC-1207-004" },
  { group: "الخطوط", icon: Smartphone, title: "نورة · خط مفوتر", hint: "05•• ••• 412", path: "/console/lines" },
  { group: "الخطوط", icon: Smartphone, title: "سلطان · باقة مسبقة الدفع", hint: "05•• ••• 087", path: "/console/lines" },
  { group: "الشهادات", icon: FileCheck2, title: "شهادة انقطاع", hint: "MZC-2026-004171", path: "/console/certificates" },
]

// Takwin's command palette (Ctrl/⌘ K), over the console pages and the demo records.
export function SearchCommand() {
  const [open, setOpen] = React.useState(false)
  const navigate = useNavigate()
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])
  const select = (path: string) => {
    setOpen(false)
    navigate(path)
  }
  const groups = [...new Set(QUICK.map((q) => q.group))]
  return (
    <>
      <Button
        variant="ghost"
        className="hidden h-9 w-64 justify-start gap-2 rounded-lg bg-muted/60 px-3 font-normal text-muted-foreground hover:bg-muted md:flex"
        onClick={() => setOpen(true)}
      >
        <Search data-icon="inline-start" />
        ابحث عن عطل أو خط أو شهادة
        <Kbd className="ms-auto">⌘K</Kbd>
      </Button>
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="بحث" onClick={() => setOpen(true)}>
        <Search />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="بحث" description="ابحث عن عطل أو خط أو شهادة">
        <Command>
          <CommandInput placeholder="ابحث عن عطل أو خط أو شهادة…" />
          <CommandList>
            <CommandEmpty>لا توجد نتائج.</CommandEmpty>
            {groups.map((g) => (
              <CommandGroup key={g} heading={g}>
                {QUICK.filter((q) => q.group === g).map((q) => (
                  <CommandItem key={q.title} value={`${q.title} ${q.hint}`} onSelect={() => select(q.path)}>
                    <q.icon />
                    <span className="truncate">{q.title}</span>
                    <span className="ms-auto truncate text-xs text-muted-foreground" dir="ltr">{q.hint}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
            <CommandGroup heading="الصفحات">
              {NAV_GROUPS.flatMap((g) => g.items).map((item) => (
                <CommandItem key={item.path} value={item.title} onSelect={() => select(item.path)}>
                  <item.icon />
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
