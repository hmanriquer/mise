import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { BrandMark } from "../../components/brand-mark"
import { SHARED_COPY } from "../../constants/copy"
import { ShellHeader } from "./shell-header"
import { ShellNav } from "./shell-nav"
import { DeviceLine, ShellContent, TodayLabel } from "./shell-parts"
import type { AppShellProps } from "./types"

export function PcShell({ account, banner, children }: AppShellProps) {
  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <Sidebar variant="inset" collapsible="offcanvas">
        <SidebarHeader className="p-4">
          <BrandMark />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <nav aria-label={SHARED_COPY.nav.label}>
                <ShellNav />
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-4">
          <DeviceLine />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
        <ShellHeader
          leading={
            <>
              <SidebarTrigger className="min-h-11 min-w-11 md:hidden" />
              <TodayLabel />
            </>
          }
          account={account}
        />
        <ShellContent banner={banner}>{children}</ShellContent>
      </SidebarInset>
    </SidebarProvider>
  )
}
