import { createStore } from "zustand/vanilla"
import { completeSale, EDITING, failSale, startSubmitting } from "../helpers/checkout-transitions"
import type { CheckoutFailure, CheckoutFlow } from "../types/checkout-flow"

export interface CheckoutActions {
  // Synchronous, so a double tap in the same frame sees the first one: true only for the call
  // that started the submission.
  beginSubmit: () => boolean
  completeSale: (folio: string) => void
  failSale: (failure: CheckoutFailure) => void
}

export interface CheckoutState {
  flow: CheckoutFlow
  actions: CheckoutActions
}

// One store per open checkout dialog; every transition is a pure function in helpers/.
export function createCheckoutStore() {
  return createStore<CheckoutState>()((set, get) => ({
    flow: EDITING,
    actions: {
      beginSubmit: () => {
        const current = get().flow
        const next = startSubmitting(current)
        set({ flow: next })
        return next !== current
      },
      completeSale: (folio) => set((state) => ({ flow: completeSale(state.flow, folio) })),
      failSale: (failure) => set((state) => ({ flow: failSale(state.flow, failure) })),
    },
  }))
}

export type CheckoutStore = ReturnType<typeof createCheckoutStore>
