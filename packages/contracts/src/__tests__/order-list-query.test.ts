import { describe, expect, it } from "vitest"
import { FIRST_PAGE } from "../api/pagination"
import { CHANNEL } from "../enums/channel"
import { PAYMENT_METHOD } from "../enums/payment-method"
import { ORDER_STATUS, orderListQuerySchema } from "../orders/order-list-schemas"

const RANGE = { from: "2026-11-01", to: "2026-11-30" }

describe("orderListQuerySchema", () => {
  it("lists every order of the range from the first page by default", () => {
    expect(orderListQuerySchema.parse(RANGE)).toEqual({
      ...RANGE,
      status: ORDER_STATUS.all,
      page: FIRST_PAGE,
    })
  })

  it("accepts every filter as query-string text", () => {
    const query = {
      ...RANGE,
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      status: ORDER_STATUS.voided,
      page: "2",
    }

    expect(orderListQuerySchema.parse(query)).toEqual({ ...query, page: 2 })
  })

  it.each([
    { from: "2026-11-30", to: "2026-11-01" },
    { from: "2026-02-30", to: "2026-03-01" },
    { from: "2026-11-01" },
    { ...RANGE, status: "deleted" },
    { ...RANGE, channel: "uber_eats" },
    { ...RANGE, page: "0" },
  ])("rejects %o", (query) => {
    expect(orderListQuerySchema.safeParse(query).success).toBe(false)
  })
})
