import { DeviceNotRegisteredError } from "@/features/sync"
import { CHECKOUT_FAILURE, type CheckoutFailure } from "../types/checkout-flow"

// A device without its code cannot take folios yet; anything else wrote nothing and can be retried.
export function toCheckoutFailure(error: unknown): CheckoutFailure {
  return error instanceof DeviceNotRegisteredError
    ? CHECKOUT_FAILURE.deviceNotRegistered
    : CHECKOUT_FAILURE.notRecorded
}
