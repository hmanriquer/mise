import { describe, expect, it } from "vitest"
import {
  changeCents,
  estimatedCostCents,
  lineTotalCents,
  orderTotalCents,
} from "../sync/order-math"

const LINES = [
  { quantity: 2, unitPriceCents: 5500, unitCostCents: 2000 },
  { quantity: 1, unitPriceCents: 3000, unitCostCents: null },
  { quantity: 3, unitPriceCents: 1500, unitCostCents: 500 },
]

describe("order math", () => {
  it("multiplies the unit price by the quantity for a line", () => {
    expect(lineTotalCents({ quantity: 3, unitPriceCents: 1500 })).toBe(4500)
  })

  it("adds every line into the order total", () => {
    expect(orderTotalCents(LINES)).toBe(18500)
  })

  it("estimates cost over the lines with a known cost only", () => {
    expect(estimatedCostCents(LINES)).toBe(5500)
  })

  it("has no estimated cost when no line has a known cost", () => {
    expect(estimatedCostCents([{ quantity: 1, unitCostCents: null }])).toBeNull()
  })

  it("counts a known zero cost as known", () => {
    expect(estimatedCostCents([{ quantity: 4, unitCostCents: 0 }])).toBe(0)
  })

  it("gives the change as cash received minus total", () => {
    expect(changeCents(20000, 14000)).toBe(6000)
  })
})
