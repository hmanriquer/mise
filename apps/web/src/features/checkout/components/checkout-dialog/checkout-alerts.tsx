import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { CHECKOUT_COPY } from "../../constants/copy"
import { CHECKOUT_FAILURE, type CheckoutFailure } from "../../types/checkout-flow"

const FAILURE_DESCRIPTIONS: Record<CheckoutFailure, string> = {
  [CHECKOUT_FAILURE.deviceNotRegistered]: CHECKOUT_COPY.failure.deviceNotRegistered,
  [CHECKOUT_FAILURE.notRecorded]: CHECKOUT_COPY.failure.notRecorded,
}

// DiDi Food has no API: the owner records the order for their own control only.
export function ManualRecordAlert() {
  return (
    <Alert>
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{CHECKOUT_COPY.manualRecord.title}</AlertTitle>
      <AlertDescription>{CHECKOUT_COPY.manualRecord.description}</AlertDescription>
    </Alert>
  )
}

export function CheckoutFailureAlert({ failure }: { failure: CheckoutFailure }) {
  return (
    <Alert variant="destructive">
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
      <AlertTitle>{CHECKOUT_COPY.failure.title}</AlertTitle>
      <AlertDescription>{FAILURE_DESCRIPTIONS[failure]}</AlertDescription>
    </Alert>
  )
}
