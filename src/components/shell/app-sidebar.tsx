import * as React from "react"
import { ChevronsUpDown, Scale } from "lucide-react"
import { Link } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { NavMain } from "./nav-main"
import { NavUser } from "./nav-user"
import { NAV_GROUPS } from "./nav"

// Takwin's sidebar-07 shell (from the personal site's app-sidebar), with the workspace block of the personal site.
export function AppSidebar() {
  const { isMobile, setOpen, setOpenMobile } = useSidebar()
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 768px) and (max-width: 1099px)")
    const wide = window.matchMedia("(min-width: 1100px)")
    const sync = () => {
      if (query.matches) setOpen(false)
      else if (wide.matches) setOpen(true)
    }
    sync()
    query.addEventListener("change", sync)
    wide.addEventListener("change", sync)
    return () => {
      query.removeEventListener("change", sync)
      wide.removeEventListener("change", sync)
    }
  }, [setOpen])
  const closeOnMobile = React.useCallback(() => {
    if (isMobile) setOpenMobile(false)
  }, [isMobile, setOpenMobile])

  return (
    <Sidebar collapsible="icon" side="right" dir="rtl">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="ميزان">
              <Link to="/console" onClick={closeOnMobile}>
                <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Scale className="size-4" />
                </span>
                <span className="grid flex-1 text-start text-sm leading-tight">
                  <span className="truncate font-semibold">ميزان</span>
                  <span className="truncate text-xs text-muted-foreground">مشغّل تجريبي · بيئة المحاكاة</span>
                </span>
                <ChevronsUpDown className="ms-auto size-4 text-muted-foreground" />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={NAV_GROUPS} onNavigate={closeOnMobile} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser onNavigate={closeOnMobile} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
