import type { EnumValue } from "@workspace/contracts"

export const CHECKOUT_PHASE = {
  editing: "editing",
  // The sale is being written to the outbox; a second confirm is ignored.
  submitting: "submitting",
  done: "done",
  // Nothing was written; the owner can confirm again.
  failed: "failed",
} as const

export const CHECKOUT_FAILURE = {
  deviceNotRegistered: "device_not_registered",
  notRecorded: "not_recorded",
} as const

export type CheckoutFailure = EnumValue<typeof CHECKOUT_FAILURE>

export type CheckoutFlow =
  | { phase: typeof CHECKOUT_PHASE.editing }
  | { phase: typeof CHECKOUT_PHASE.submitting }
  | { phase: typeof CHECKOUT_PHASE.done; folio: string }
  | { phase: typeof CHECKOUT_PHASE.failed; failure: CheckoutFailure }
