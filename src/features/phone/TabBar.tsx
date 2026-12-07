import type { LucideIcon } from "lucide-react"
import { Activity, FileBadge, House, ReceiptText, UserRound } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"

/**
 * The floating tab bar, copied from the Taaib web tab bar (apps/mobile/app/(tabs)/_layout.web.tsx, board NG02):
 * a glass pill inset 16 from each side and 24 from the bottom (+ safe area), 64 high; each item is a 24 px icon
 * (26 selected) in a 52×32 box over an 11 px label (muted 500; deep green 700 when selected), and the selected
 * item sits on a white pill. Home is in the centre.
 */
type Tab = { to: string; label: string; icon: LucideIcon; match: (p: string) => boolean }

const TABS: Tab[] = [
  { to: "/app/service", label: "الخدمة", icon: Activity, match: (p) => p.startsWith("/app/service") },
  { to: "/app/bill", label: "الفواتير", icon: ReceiptText, match: (p) => p.startsWith("/app/bill") },
  { to: "/app", label: "الرئيسية", icon: House, match: (p) => p === "/app" || p === "/app/" || p.startsWith("/app/notifications") },
  { to: "/app/certificates", label: "الشهادات", icon: FileBadge, match: (p) => p.startsWith("/app/certificate") },
  { to: "/app/account", label: "حسابي", icon: UserRound, match: (p) => p.startsWith("/app/account") },
]

/** Height the content must keep clear at the bottom so the bar never covers it. */
export const TAB_BAR_CLEARANCE = "pb-[calc(env(safe-area-inset-bottom)+104px)]"

export function TabBar({ alertOn }: { alertOn?: string }) {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className={cn(
        "absolute inset-x-4 bottom-[calc(24px+env(safe-area-inset-bottom))] z-40 flex h-16 items-center rounded-full px-1.5",
        "border border-card/85 bg-card/80 backdrop-blur-xl backdrop-saturate-150",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_16px_-8px_rgba(16,24,40,0.22),0_12px_16px_-4px_rgba(16,24,40,0.08),0_4px_6px_-2px_rgba(16,24,40,0.03)]",
      )}
    >
      <ul role="tablist" className="flex size-full items-stretch">
        {TABS.map((t) => {
          const on = t.match(pathname)
          const Icon = t.icon
          return (
            <li key={t.to} role="presentation" className="flex flex-1">
              <Link
                to={t.to}
                role="tab"
                aria-selected={on}
                aria-label={t.label}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 transition-transform duration-150 select-none",
                  on ? "active:scale-[1.02]" : "active:scale-[0.94]",
                )}
              >
                {on ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-px inset-y-[3px] rounded-full border border-card/85 bg-card shadow-[0_1px_4px_rgba(16,24,40,0.10)]"
                  />
                ) : null}
                <span className="relative flex h-8 w-[52px] items-center justify-center">
                  <Icon
                    className={cn(on ? "size-[26px] text-primary-active" : "size-6 text-muted-foreground")}
                    strokeWidth={on ? 2.1 : 1.8}
                    aria-hidden
                  />
                  {alertOn === t.to ? (
                    <span aria-hidden className="absolute top-0.5 end-2.5 size-2 rounded-full bg-destructive ring-2 ring-card" />
                  ) : null}
                </span>
                <span
                  className={cn(
                    "relative truncate text-[11px] leading-[13px]",
                    on ? "font-bold text-primary-active" : "font-medium text-muted-foreground",
                  )}
                >
                  {t.label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
