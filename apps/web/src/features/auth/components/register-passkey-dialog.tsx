import { FingerPrintIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import { AUTH_COPY } from "../constants/copy"

interface RegisterPasskeyDialogProps {
  open: boolean
  registering: boolean
  onRegister: () => void
  onDismiss: () => void
}

export function RegisterPasskeyDialog({
  open,
  registering,
  onRegister,
  onDismiss,
}: RegisterPasskeyDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onDismiss()
        }
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{AUTH_COPY.registerPasskey.title}</DialogTitle>
          <DialogDescription>{AUTH_COPY.registerPasskey.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={onDismiss}>
            {AUTH_COPY.registerPasskey.notNow}
          </Button>
          <Button className="min-h-11" disabled={registering} onClick={onRegister}>
            {registering ? (
              <Spinner
                aria-label={AUTH_COPY.registerPasskey.registering}
                data-icon="inline-start"
              />
            ) : (
              <HugeiconsIcon icon={FingerPrintIcon} strokeWidth={2} data-icon="inline-start" />
            )}
            {AUTH_COPY.registerPasskey.register}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
