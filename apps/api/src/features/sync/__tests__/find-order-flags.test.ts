import { CHANNEL, type Channel, MAX_CLOCK_SKEW_MS, ORDER_FLAG } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { findOrderFlags } from "../helpers/find-order-flags"

const NOW_MS = Date.parse("2026-11-20T21:14:00.000Z")
const PRICES = new Map([
  [
    "refresco",
    new Map<Channel, number>([
      [CHANNEL.counter, 3000],
      [CHANNEL.didiFood, 3500],
    ]),
  ],
])

function order(unitPriceCents: number, channel: Channel = CHANNEL.counter, soldAt = NOW_MS) {
  return {
    channel,
    soldAt,
    items: [
      {
        variantId: "refresco",
        productName: "Refresco",
        variantLabel: "Refresco",
        quantity: 1,
        unitPriceCents,
        lineTotalCents: unitPriceCents,
        unitCostCents: null,
        note: null,
      },
    ],
  }
}

describe("findOrderFlags", () => {
  it("flags nothing for a sale at the current price of its channel", () => {
    expect(findOrderFlags(order(3000), PRICES, NOW_MS)).toEqual([])
    expect(findOrderFlags(order(3500, CHANNEL.didiFood), PRICES, NOW_MS)).toEqual([])
  })

  it("flags price_drift when a line differs from its channel's current price", () => {
    expect(findOrderFlags(order(3500), PRICES, NOW_MS)).toEqual([ORDER_FLAG.priceDrift])
  })

  it("flags clock_skew only past the allowed skew", () => {
    const atLimit = order(3000, CHANNEL.counter, NOW_MS + MAX_CLOCK_SKEW_MS)
    const pastLimit = order(3000, CHANNEL.counter, NOW_MS + MAX_CLOCK_SKEW_MS + 1)

    expect(findOrderFlags(atLimit, PRICES, NOW_MS)).toEqual([])
    expect(findOrderFlags(pastLimit, PRICES, NOW_MS)).toEqual([ORDER_FLAG.clockSkew])
  })
})
