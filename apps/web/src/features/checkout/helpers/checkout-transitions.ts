import { CHECKOUT_PHASE, type CheckoutFailure, type CheckoutFlow } from "../types/checkout-flow"

export const EDITING: CheckoutFlow = { phase: CHECKOUT_PHASE.editing }

// A transition that does not apply returns the same flow, so callers can tell nothing moved.
export function startSubmitting(flow: CheckoutFlow): CheckoutFlow {
  if (flow.phase === CHECKOUT_PHASE.editing || flow.phase === CHECKOUT_PHASE.failed) {
    return { phase: CHECKOUT_PHASE.submitting }
  }
  return flow
}

export function completeSale(flow: CheckoutFlow, folio: string): CheckoutFlow {
  if (flow.phase !== CHECKOUT_PHASE.submitting) {
    return flow
  }
  return { phase: CHECKOUT_PHASE.done, folio }
}

export function failSale(flow: CheckoutFlow, failure: CheckoutFailure): CheckoutFlow {
  if (flow.phase !== CHECKOUT_PHASE.submitting) {
    return flow
  }
  return { phase: CHECKOUT_PHASE.failed, failure }
}
