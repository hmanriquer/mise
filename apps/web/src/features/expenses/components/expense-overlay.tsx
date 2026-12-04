import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@workspace/ui/components/drawer"
import type { ReactNode } from "react"
import { SHELL_LAYOUT, useShellLayout } from "@/features/shared"

interface ExpenseOverlayProps {
  open: boolean
  title: string
  description: string
  onClose: () => void
  children: ReactNode
}

function closeOnDismiss(onClose: () => void) {
  return (nextOpen: boolean) => (nextOpen ? undefined : onClose())
}

// Same rule as the variant picker: the shell layout picks the container, not the width, so a
// 1280 px tablet still gets the drawer and the PC gets a dialog.
export function ExpenseOverlay({
  open,
  title,
  description,
  onClose,
  children,
}: ExpenseOverlayProps) {
  const layout = useShellLayout()
  if (layout === SHELL_LAYOUT.tablet) {
    return (
      <Drawer open={open} onOpenChange={closeOnDismiss(onClose)} showSwipeHandle>
        <DrawerContent>
          <div className="mx-auto w-full max-w-2xl overflow-y-auto px-4 pb-4">
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    )
  }
  return (
    <Dialog open={open} onOpenChange={closeOnDismiss(onClose)}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
