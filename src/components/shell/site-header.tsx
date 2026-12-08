import { Fragment } from "react"
import { Link, useLocation } from "react-router-dom"
import { ChevronLeft, Database } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { useStory } from "@/story/story"
import { SearchCommand } from "./search-command"
import { NotificationsMenu } from "./notifications-menu"
import { crumbs } from "./nav"

// Takwin's SiteHeader (sidebar trigger, separator, breadcrumb, actions). Light mode only: no theme toggle.
export function SiteHeader() {
  const { pathname } = useLocation()
  const trail = crumbs(pathname)
  const { clock } = useStory()
  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex min-w-0 items-center gap-2 px-4">
        <SidebarTrigger className="-ms-1" />
        <Separator orientation="vertical" className="me-2 h-4!" />
        <nav aria-label="مسار التنقل" className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          {trail.map((c, i) => {
            const last = i === trail.length - 1
            return (
              <Fragment key={i}>
                {i > 0 && <ChevronLeft className={i === 1 ? "hidden size-3.5 md:block" : "size-3.5"} />}
                {last || !c.path ? (
                  <span className="truncate font-medium text-foreground" dir="auto">{c.title}</span>
                ) : (
                  <Link to={c.path} className={i === 0 ? "hidden truncate hover:text-foreground md:block" : "truncate hover:text-foreground"}>
                    {c.title}
                  </Link>
                )}
              </Fragment>
            )
          })}
        </nav>
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-1 px-4 md:gap-2">
        <Badge variant="outline" className="hidden gap-1.5 border-warning/30 bg-warning/10 text-warning sm:flex">
          <Database className="size-3.5" />
          بيانات محاكاة · {clock}
        </Badge>
        <SearchCommand />
        <NotificationsMenu />
      </div>
    </header>
  )
}
