import { CHANNEL, PAYMENT_METHOD, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  initialCheckoutValues,
  paymentOptionsFor,
  toCheckoutPayment,
} from "../helpers/checkout-payment"

const TOTAL = toCents(85)

describe("checkout payment", () => {
  it("offers Efectivo (default) and Terminal propia at the counter, only DiDi Food on DiDi", () => {
    expect(paymentOptionsFor(CHANNEL.counter)).toEqual([
      PAYMENT_METHOD.cash,
      PAYMENT_METHOD.cardTerminal,
    ])
    expect(initialCheckoutValues(CHANNEL.counter).paymentMethod).toBe(PAYMENT_METHOD.cash)
    expect(paymentOptionsFor(CHANNEL.didiFood)).toEqual([PAYMENT_METHOD.didiFood])
    expect(initialCheckoutValues(CHANNEL.didiFood).paymentMethod).toBe(PAYMENT_METHOD.didiFood)
  })

  it("confirms cash only when the received amount covers the total", () => {
    const cash = (received: string) =>
      toCheckoutPayment({ paymentMethod: PAYMENT_METHOD.cash, received }, TOTAL)

    expect(cash("100")).toEqual({ method: PAYMENT_METHOD.cash, receivedCents: toCents(100) })
    expect(cash("85")).toEqual({ method: PAYMENT_METHOD.cash, receivedCents: TOTAL })
    expect(cash("80")).toBeNull()
    expect(cash("")).toBeNull()
    expect(cash("cien")).toBeNull()
  })

  it("needs no received amount for the terminal or DiDi Food", () => {
    for (const method of [PAYMENT_METHOD.cardTerminal, PAYMENT_METHOD.didiFood]) {
      expect(toCheckoutPayment({ paymentMethod: method, received: "" }, TOTAL)).toEqual({ method })
    }
  })
})
