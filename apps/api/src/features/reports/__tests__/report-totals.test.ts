import { CHANNEL, EXPENSE_CATEGORY, PAYMENT_METHOD } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { buildDailySeries } from "../helpers/daily-series"
import { buildTotals, rowsInRange, sumAmounts, sumSales } from "../helpers/report-totals"
import { sharePct } from "../helpers/share-pct"

const WEEK = { from: "2026-11-16", to: "2026-11-22" }

describe("buildTotals", () => {
  it("derives margin, cash flow and the average ticket", () => {
    const totals = buildTotals({
      salesCents: 875_000,
      orderCount: 68,
      expensesCents: 272_000,
      coveredSalesCents: 630_000,
      estimatedCostCents: 252_000,
    })

    expect(totals).toEqual({
      salesCents: 875_000,
      expensesCents: 272_000,
      estimatedCostCents: 252_000,
      estimatedMarginCents: 378_000,
      cashFlowCents: 603_000,
      orderCount: 68,
      averageTicketCents: 12_868,
    })
  })

  it("has no margin when no sale has a known cost", () => {
    const totals = buildTotals({
      salesCents: 4500,
      orderCount: 1,
      expensesCents: 0,
      coveredSalesCents: 0,
      estimatedCostCents: 0,
    })

    expect(totals.estimatedMarginCents).toBeNull()
  })

  it("lets cash flow go negative and keeps the average at 0 without orders", () => {
    const totals = buildTotals({
      salesCents: 0,
      orderCount: 0,
      expensesCents: 18_200,
      coveredSalesCents: 0,
      estimatedCostCents: 0,
    })

    expect(totals.cashFlowCents).toBe(-18_200)
    expect(totals.averageTicketCents).toBe(0)
  })
})

const COUNTER_CASH = { channel: CHANNEL.counter, paymentMethod: PAYMENT_METHOD.cash }
const COUNTER_TERMINAL = { channel: CHANNEL.counter, paymentMethod: PAYMENT_METHOD.cardTerminal }
const SUPPLIES = { category: EXPENSE_CATEGORY.supplies }
const PACKAGING = { category: EXPENSE_CATEGORY.packaging }

describe("rowsInRange with sumSales and sumAmounts", () => {
  it("adds only the sales inside the range", () => {
    const dailySales = [
      { businessDate: "2026-11-15", ...COUNTER_CASH, salesCents: 9_999, orderCount: 9 },
      { businessDate: "2026-11-16", ...COUNTER_CASH, salesCents: 8_500, orderCount: 1 },
      { businessDate: "2026-11-22", ...COUNTER_TERMINAL, salesCents: 4_000, orderCount: 2 },
    ]

    expect(sumSales(rowsInRange(dailySales, WEEK))).toEqual({ salesCents: 12_500, orderCount: 3 })
  })

  it("adds only the expenses inside the range", () => {
    const dailyExpenses = [
      { businessDate: "2026-11-23", ...SUPPLIES, amountCents: 1 },
      { businessDate: "2026-11-18", ...SUPPLIES, amountCents: 89_000 },
    ]

    expect(sumAmounts(rowsInRange(dailyExpenses, WEEK))).toBe(89_000)
  })
})

describe("buildDailySeries", () => {
  it("has one zero-filled entry per date of the range, adding up each day", () => {
    const series = buildDailySeries(
      WEEK,
      [
        { businessDate: "2026-11-16", ...COUNTER_CASH, salesCents: 100_000, orderCount: 8 },
        { businessDate: "2026-11-16", ...COUNTER_TERMINAL, salesCents: 40_000, orderCount: 3 },
      ],
      [
        { businessDate: "2026-11-18", ...SUPPLIES, amountCents: 80_000 },
        { businessDate: "2026-11-18", ...PACKAGING, amountCents: 9_000 },
      ],
    )

    expect(series).toHaveLength(7)
    expect(series[0]).toEqual({ date: "2026-11-16", salesCents: 140_000, expensesCents: 0 })
    expect(series[2]).toEqual({ date: "2026-11-18", salesCents: 0, expensesCents: 89_000 })
    expect(series[6]).toEqual({ date: "2026-11-22", salesCents: 0, expensesCents: 0 })
  })
})

describe("sharePct", () => {
  it.each([
    [482_000, 875_000, 55.1],
    [183_000, 875_000, 20.9],
    [665_000, 875_000, 76],
    [1, 3, 33.3],
    [0, 0, 0],
  ])("%i of %i is %d%%", (part, whole, expected) => {
    expect(sharePct(part, whole)).toBe(expected)
  })
})
