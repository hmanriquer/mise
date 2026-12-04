import { CHANNEL, EXPENSE_CATEGORY, PAYMENT_METHOD, TOP_PRODUCTS_LIMIT } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  expensesByCategory,
  salesByChannel,
  salesByPaymentMethod,
} from "../helpers/report-breakdowns"
import { rankTopProducts } from "../helpers/top-products"
import { buildVariantLines } from "./support/variant-lines"

const PAYMENT_ROWS = [
  {
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cash,
    salesCents: 482_000,
    orderCount: 40,
  },
  {
    channel: CHANNEL.counter,
    paymentMethod: PAYMENT_METHOD.cardTerminal,
    salesCents: 183_000,
    orderCount: 12,
  },
  {
    channel: CHANNEL.didiFood,
    paymentMethod: PAYMENT_METHOD.didiFood,
    salesCents: 210_000,
    orderCount: 16,
  },
]

describe("salesByChannel", () => {
  it("adds the payment rows of each channel and shares the total", () => {
    expect(salesByChannel(PAYMENT_ROWS)).toEqual([
      { channel: CHANNEL.counter, salesCents: 665_000, orderCount: 52, sharePct: 76 },
      { channel: CHANNEL.didiFood, salesCents: 210_000, orderCount: 16, sharePct: 24 },
    ])
  })

  it("lists every channel at zero without sales", () => {
    expect(salesByChannel([])).toEqual([
      { channel: CHANNEL.counter, salesCents: 0, orderCount: 0, sharePct: 0 },
      { channel: CHANNEL.didiFood, salesCents: 0, orderCount: 0, sharePct: 0 },
    ])
  })
})

describe("salesByPaymentMethod", () => {
  it("lists every method with its share", () => {
    expect(salesByPaymentMethod(PAYMENT_ROWS.slice(1))).toEqual([
      { paymentMethod: PAYMENT_METHOD.cash, salesCents: 0, orderCount: 0, sharePct: 0 },
      {
        paymentMethod: PAYMENT_METHOD.cardTerminal,
        salesCents: 183_000,
        orderCount: 12,
        sharePct: 46.6,
      },
      {
        paymentMethod: PAYMENT_METHOD.didiFood,
        salesCents: 210_000,
        orderCount: 16,
        sharePct: 53.4,
      },
    ])
  })
})

describe("expensesByCategory", () => {
  it("lists every category, zero-filled", () => {
    const rows = [{ category: EXPENSE_CATEGORY.supplies, amountCents: 182_000 }]

    expect(expensesByCategory(rows)).toEqual([
      { category: EXPENSE_CATEGORY.supplies, amountCents: 182_000 },
      { category: EXPENSE_CATEGORY.packaging, amountCents: 0 },
      { category: EXPENSE_CATEGORY.utilities, amountCents: 0 },
      { category: EXPENSE_CATEGORY.other, amountCents: 0 },
    ])
  })
})

describe("rankTopProducts", () => {
  const papas = buildVariantLines({
    variantId: "papas-preparadas",
    productName: "Papas preparadas",
    variantLabel: "Papas preparadas",
    quantity: 16,
    salesCents: 96_000,
  })
  const sencilla = buildVariantLines({
    variantId: "banderilla-sencilla-salchicha",
    productName: "Banderilla",
    variantLabel: "Sencilla · Salchicha",
    quantity: 22,
    salesCents: 55_000,
  })
  const refresco = buildVariantLines({
    variantId: "refresco",
    productName: "Refresco",
    variantLabel: "Refresco",
    quantity: 19,
    salesCents: 57_000,
  })

  it("ranks variants by quantity and by revenue", () => {
    const top = rankTopProducts([sencilla, papas, refresco])

    expect(top.byQuantity.map((row) => row.variantId)).toEqual([
      "banderilla-sencilla-salchicha",
      "refresco",
      "papas-preparadas",
    ])
    expect(top.byRevenue.map((row) => row.variantId)).toEqual([
      "papas-preparadas",
      "refresco",
      "banderilla-sencilla-salchicha",
    ])
    expect(top.byRevenue[0]).toEqual({
      variantId: "papas-preparadas",
      productName: "Papas preparadas",
      variantLabel: "Papas preparadas",
      quantity: 16,
      salesCents: 96_000,
    })
  })

  it(`keeps only the top ${TOP_PRODUCTS_LIMIT}`, () => {
    const rows = Array.from({ length: TOP_PRODUCTS_LIMIT + 2 }, (_, index) =>
      buildVariantLines({ variantId: `variant-${index}`, quantity: index + 1 }),
    )

    const top = rankTopProducts(rows)

    expect(top.byQuantity).toHaveLength(TOP_PRODUCTS_LIMIT)
    expect(top.byQuantity[0]?.variantId).toBe(`variant-${TOP_PRODUCTS_LIMIT + 1}`)
  })
})
