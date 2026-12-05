import { HugeiconsIcon } from "@hugeicons/react"
import { Link, useMatchRoute } from "@tanstack/react-router"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@workspace/ui/components/sidebar"
import { NAV_ITEMS } from "../../constants/navigation"
import { ROUTES } from "../../constants/routes"

interface ShellNavProps {
  onNavigate?: () => void
}

export function ShellNav({ onNavigate }: ShellNavProps) {
  const matchRoute = useMatchRoute()

  return (
    <SidebarMenu>
      {NAV_ITEMS.map((item) => (
        <SidebarMenuItem key={item.to}>
          <SidebarMenuButton
            className="min-h-11"
            isActive={Boolean(matchRoute({ to: item.to, fuzzy: item.to !== ROUTES.home }))}
            render={<Link to={item.to} onClick={onNavigate} />}
          >
            <HugeiconsIcon icon={item.icon} strokeWidth={2} />
            <span>{item.label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}
