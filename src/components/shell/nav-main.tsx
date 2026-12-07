import { Link, useLocation } from "react-router-dom"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { isNavActive, type NavGroup } from "./nav"

// Active item: Soft subtle fill plus a pill at the start edge (Takwin nav-main, Soft app-shell recipe).
export const ACTIVE_CLASS =
  "relative data-active:bg-primary/10 data-active:text-primary data-active:font-semibold data-active:before:absolute data-active:before:start-0 data-active:before:top-1.5 data-active:before:h-5 data-active:before:w-[3px] data-active:before:rounded-full data-active:before:bg-primary group-data-[collapsible=icon]:data-active:before:hidden"

export function NavMain({ groups, onNavigate }: { groups: NavGroup[]; onNavigate: () => void }) {
  const { pathname } = useLocation()
  return (
    <>
      {groups.map((group) => (
        <SidebarGroup key={group.id}>
          <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
          <SidebarMenu>
            {group.items.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton asChild tooltip={item.title} isActive={isNavActive(item.path, pathname)} className={ACTIVE_CLASS}>
                  <Link to={item.path} onClick={onNavigate}>
                    <item.icon />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
                {item.badge && (
                  <SidebarMenuBadge className="rounded-full bg-destructive/10 text-destructive">{item.badge}</SidebarMenuBadge>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  )
}
