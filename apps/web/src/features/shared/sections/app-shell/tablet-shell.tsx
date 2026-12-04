import { SidebarLeftIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { SidebarProvider } from "@workspace/ui/components/sidebar"
import { useState } from "react"
import { BrandMark } from "../../components/brand-mark"
import { SHARED_COPY } from "../../constants/copy"
import { ShellHeader } from "./shell-header"
import { ShellNav } from "./shell-nav"
import { DeviceLine, ShellContent } from "./shell-parts"
import type { AppShellProps } from "./types"

// The tablet always uses the sheet, whatever its width; SidebarProvider only feeds the menu parts.
export function TabletShell({ account, banner, children }: AppShellProps) {
  const [navigationOpen, setNavigationOpen] = useState(false)
  const closeNavigation = () => setNavigationOpen(false)

  return (
    <SidebarProvider className="h-svh flex-col overflow-hidden">
      <Sheet open={navigationOpen} onOpenChange={setNavigationOpen}>
        <ShellHeader
          leading={
            <>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-11 min-w-11"
                    aria-label={SHARED_COPY.shell.openNavigation}
                  />
                }
              >
                <HugeiconsIcon icon={SidebarLeftIcon} strokeWidth={2} />
              </SheetTrigger>
              <BrandMark />
            </>
          }
          account={account}
        />
        <SheetContent side="left" className="w-72 gap-4 bg-sidebar p-4 text-sidebar-foreground">
          <SheetHeader className="p-0">
            <SheetTitle className="sr-only">{SHARED_COPY.nav.label}</SheetTitle>
            <BrandMark />
          </SheetHeader>
          <nav aria-label={SHARED_COPY.nav.label} className="flex-1">
            <ShellNav onNavigate={closeNavigation} />
          </nav>
          <SheetFooter className="p-0">
            <DeviceLine />
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <ShellContent banner={banner}>{children}</ShellContent>
    </SidebarProvider>
  )
}
