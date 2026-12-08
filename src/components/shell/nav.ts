import type { LucideIcon } from "lucide-react"
import {
  FileCheck2,
  LayoutDashboard,
  Map,
  MessageSquareText,
  MonitorPlay,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  TriangleAlert,
} from "lucide-react"

// Sidebar structure from the approved boards: four groups of flat items.
export type NavItem = { path: string; title: string; icon: LucideIcon; badge?: string }
export type NavGroup = { id: string; title: string; items: NavItem[] }

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "monitor",
    title: "المتابعة",
    items: [
      { path: "/console", title: "لوحة التحكم", icon: LayoutDashboard },
      { path: "/console/incidents", title: "الأعطال", icon: TriangleAlert, badge: "3" },
      { path: "/console/map", title: "الخريطة الحية", icon: Map },
    ],
  },
  {
    id: "customers",
    title: "العملاء",
    items: [
      { path: "/console/lines", title: "الخطوط المتأثرة", icon: Smartphone },
      { path: "/console/messages", title: "مركز الرسائل", icon: MessageSquareText },
      { path: "/console/certificates", title: "الشهادات", icon: FileCheck2 },
    ],
  },
  {
    id: "governance",
    title: "الحوكمة",
    items: [
      { path: "/console/rules", title: "قواعد الاستحقاق", icon: SlidersHorizontal },
      { path: "/console/compliance", title: "السجل والامتثال", icon: ShieldCheck },
    ],
  },
  {
    id: "system",
    title: "النظام",
    items: [
      { path: "/stage", title: "وضع العرض", icon: MonitorPlay },
      { path: "/console/settings", title: "الإعدادات", icon: Settings },
    ],
  },
]

export function isNavActive(itemPath: string, pathname: string) {
  return itemPath === "/console" ? pathname === "/console" || pathname === "/console/" : pathname.startsWith(itemPath)
}

/** Breadcrumb trail for a console path: ميزان › section › (detail). */
export function crumbs(pathname: string): { title: string; path?: string }[] {
  const trail: { title: string; path?: string }[] = [{ title: "ميزان", path: "/console" }]
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isNavActive(item.path, pathname)) {
        trail.push({ title: item.title, path: item.path })
        const rest = pathname.slice(item.path.length).replace(/^\//, "")
        if (rest && item.path !== "/console") trail.push({ title: decodeURIComponent(rest) })
        return trail
      }
    }
  }
  return trail
}
