import { Button } from "@workspace/ui/components/button"
import { DialogClose, DialogFooter } from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import { CHECKOUT_COPY } from "../../constants/copy"

interface CheckoutFooterProps {
  confirmLabel: string
  canConfirm: boolean
  submitting: boolean
}

// The dialog's one solid magenta button; disabled while the sale is being written, so a double
// tap cannot confirm twice.
export function CheckoutFooter({ confirmLabel, canConfirm, submitting }: CheckoutFooterProps) {
  return (
    <DialogFooter>
      <DialogClose render={<Button variant="outline" className="min-h-11" />} disabled={submitting}>
        {CHECKOUT_COPY.back}
      </DialogClose>
      <Button
        type="submit"
        className="min-h-11"
        disabled={!canConfirm || submitting}
        aria-busy={submitting}
      >
        {submitting ? <Spinner aria-hidden data-icon="inline-start" /> : null}
        {confirmLabel}
      </Button>
    </DialogFooter>
  )
}
