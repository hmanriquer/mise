import { describe, expect, it } from "vitest"
import { completeSale, EDITING, failSale, startSubmitting } from "../helpers/checkout-transitions"
import { CHECKOUT_FAILURE, CHECKOUT_PHASE, type CheckoutFlow } from "../types/checkout-flow"

const SUBMITTING: CheckoutFlow = { phase: CHECKOUT_PHASE.submitting }
const DONE: CheckoutFlow = { phase: CHECKOUT_PHASE.done, folio: "A-042" }
const FAILED: CheckoutFlow = {
  phase: CHECKOUT_PHASE.failed,
  failure: CHECKOUT_FAILURE.notRecorded,
}

describe("checkout transitions", () => {
  it("starts submitting from editing and from a failed attempt", () => {
    expect(startSubmitting(EDITING)).toEqual(SUBMITTING)
    expect(startSubmitting(FAILED)).toEqual(SUBMITTING)
  })

  it("ignores a second confirm while submitting or once done", () => {
    expect(startSubmitting(SUBMITTING)).toBe(SUBMITTING)
    expect(startSubmitting(DONE)).toBe(DONE)
  })

  it("ends a submission with the folio or with the failure", () => {
    expect(completeSale(SUBMITTING, "A-042")).toEqual(DONE)
    expect(failSale(SUBMITTING, CHECKOUT_FAILURE.notRecorded)).toEqual(FAILED)
  })

  it("only ends a submission that is running", () => {
    expect(completeSale(EDITING, "A-042")).toBe(EDITING)
    expect(failSale(DONE, CHECKOUT_FAILURE.deviceNotRegistered)).toBe(DONE)
  })
})
