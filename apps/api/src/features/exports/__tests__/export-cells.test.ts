import { CHANNEL, EXPENSE_CATEGORY, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  EXPENSE_EXPORT_COLUMNS,
  ORDER_EXPORT_COLUMNS,
  VOIDED_LABEL,
} from "../constants/export-columns"
import { toExpenseCells, toOrderLineCells } from "../helpers/export-cells"
import { formatLocalTime } from "../helpers/local-time"
import type { OrderLineExportRow } from "../types/export-rows"

// 18:05 UTC is 12:05 in Mexico City, which has kept UTC-6 all year since 2022.
const SOLD_AT_MS = Date.parse("2026-11-20T18:05:00.000Z")

const DIDI_LINE: OrderLineExportRow = {
  orderId: "order-1",
  folio: "A-042",
  businessDate: "2026-11-20",
  soldAt: SOLD_AT_MS,
  channel: CHANNEL.didiFood,
  paymentMethod: PAYMENT_METHOD.didiFood,
  customerName: null,
  externalRef: "DD-981",
  orderTotalCents: 14000,
  voidedAt: null,
  voidReason: null,
  lineNumber: 1,
  productName: "Banderilla",
  variantLabel: "Coreana · Queso",
  quantity: 2,
  unitPriceCents: 5500,
  lineTotalCents: 11000,
  unitCostCents: null,
}

describe("formatLocalTime", () => {
  it("shows the business clock in 24-hour time", () => {
    expect(formatLocalTime(SOLD_AT_MS)).toBe("12:05")
    expect(formatLocalTime(Date.parse("2026-11-21T03:30:00.000Z"))).toBe("21:30")
  })
})

describe("toOrderLineCells", () => {
  it("fills every column in order, with decimal pesos and empty unknowns", () => {
    const cells = toOrderLineCells(DIDI_LINE)

    expect(cells).toHaveLength(ORDER_EXPORT_COLUMNS.length)
    expect(cells).toEqual([
      "A-042",
      "2026-11-20",
      "12:05",
      "DiDi Food",
      "DiDi Food",
      "",
      "DD-981",
      "Banderilla",
      "Coreana · Queso",
      "2",
      "55.00",
      "110.00",
      "",
      "140.00",
      VOIDED_LABEL.live,
      "",
    ])
  })

  it("marks a voided order and keeps its reason", () => {
    const cells = toOrderLineCells({
      ...DIDI_LINE,
      voidedAt: SOLD_AT_MS,
      voidReason: "Cliente canceló",
      unitCostCents: 1850,
    })

    expect(cells.slice(-4)).toEqual(["18.50", "140.00", VOIDED_LABEL.voided, "Cliente canceló"])
  })
})

describe("toExpenseCells", () => {
  it("fills every column in order", () => {
    const cells = toExpenseCells({
      id: "expense-1",
      businessDate: "2026-11-20",
      spentAt: SOLD_AT_MS,
      category: EXPENSE_CATEGORY.packaging,
      description: "Vasos y tapas",
      supplier: null,
      amountCents: 4899,
    })

    expect(cells).toHaveLength(EXPENSE_EXPORT_COLUMNS.length)
    expect(cells).toEqual(["2026-11-20", "12:05", "Empaques", "Vasos y tapas", "", "48.99"])
  })
})
