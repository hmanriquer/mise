import { CHANNEL, EXPENSE_CATEGORY, PAYMENT_METHOD, REPORT_PERIOD } from "@workspace/contracts"
import { beforeEach, describe, expect, it } from "vitest"
import { fetchSummary, signedInOwner } from "../../shared/__tests__/support/report-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import { createSalesFixtures } from "./support/sales-fixtures"
import { PAPAS_FRANCESA, REFRESCO, SENCILLA_QUESO, seedWeek } from "./support/week-scenario"

const WEEK_DATE = "2026-11-18"

beforeEach(async () => {
  await seedMenu()
})

async function weekSummary() {
  const owner = await signedInOwner()
  await seedWeek(await createSalesFixtures())
  return fetchSummary(owner, REPORT_PERIOD.week, WEEK_DATE)
}

describe("GET /api/v1/reports/summary for the week of 2026-11-18", () => {
  it("runs Monday 2026-11-16 to Sunday 2026-11-22", async () => {
    const summary = await weekSummary()

    expect(summary.range).toEqual({ from: "2026-11-16", to: "2026-11-22" })
    expect(summary.previousRange).toEqual({ from: "2026-11-09", to: "2026-11-15" })
  })

  it("totals sales, expenses, cost, margin, flow, orders and the average ticket", async () => {
    const summary = await weekSummary()

    expect(summary.totals).toEqual({
      salesCents: 15_500,
      expensesCents: 27_200,
      estimatedCostCents: 5000,
      estimatedMarginCents: 7500,
      cashFlowCents: -11_700,
      orderCount: 3,
      averageTicketCents: 5167,
    })
  })

  it("reports the cost coverage and the variants sold without a cost", async () => {
    const summary = await weekSummary()

    expect(summary.costCoverage).toEqual({
      coveredSalesCents: 12_500,
      uncoveredSalesCents: 3000,
      coveredPct: 80.6,
      variantsWithoutCost: [
        { variantId: REFRESCO, productName: "Refresco", variantLabel: "Refresco" },
      ],
    })
  })

  it("breaks sales down by channel and payment method", async () => {
    const summary = await weekSummary()

    expect(summary.byChannel).toEqual([
      { channel: CHANNEL.counter, salesCents: 12_500, orderCount: 2, sharePct: 80.6 },
      { channel: CHANNEL.didiFood, salesCents: 3000, orderCount: 1, sharePct: 19.4 },
    ])
    expect(summary.byPaymentMethod).toEqual([
      { paymentMethod: PAYMENT_METHOD.cash, salesCents: 8000, orderCount: 1, sharePct: 51.6 },
      {
        paymentMethod: PAYMENT_METHOD.cardTerminal,
        salesCents: 4500,
        orderCount: 1,
        sharePct: 29,
      },
      { paymentMethod: PAYMENT_METHOD.didiFood, salesCents: 3000, orderCount: 1, sharePct: 19.4 },
    ])
  })

  it("breaks expenses down by category, leaving the deleted one out", async () => {
    const summary = await weekSummary()

    expect(summary.expensesByCategory).toEqual([
      { category: EXPENSE_CATEGORY.supplies, amountCents: 18_200 },
      { category: EXPENSE_CATEGORY.packaging, amountCents: 4800 },
      { category: EXPENSE_CATEGORY.utilities, amountCents: 4200 },
      { category: EXPENSE_CATEGORY.other, amountCents: 0 },
    ])
  })

  it("ranks the top products by variant with current catalog names", async () => {
    const summary = await weekSummary()

    expect(summary.topProducts.byRevenue).toEqual([
      {
        variantId: SENCILLA_QUESO,
        productName: "Banderilla",
        variantLabel: "Sencilla · Queso",
        quantity: 2,
        salesCents: 8000,
      },
      {
        variantId: PAPAS_FRANCESA,
        productName: "Papas a la francesa",
        variantLabel: "Papas a la francesa",
        quantity: 1,
        salesCents: 4500,
      },
      {
        variantId: REFRESCO,
        productName: "Refresco",
        variantLabel: "Refresco",
        quantity: 1,
        salesCents: 3000,
      },
    ])
    expect(summary.topProducts.byQuantity.map((row) => row.variantId)).toEqual([
      SENCILLA_QUESO,
      PAPAS_FRANCESA,
      REFRESCO,
    ])
  })

  it("has one zero-filled series entry per day", async () => {
    const summary = await weekSummary()

    expect(summary.series).toEqual([
      { date: "2026-11-16", salesCents: 8000, expensesCents: 18_200 },
      { date: "2026-11-17", salesCents: 0, expensesCents: 0 },
      { date: "2026-11-18", salesCents: 4500, expensesCents: 4800 },
      { date: "2026-11-19", salesCents: 0, expensesCents: 0 },
      { date: "2026-11-20", salesCents: 3000, expensesCents: 4200 },
      { date: "2026-11-21", salesCents: 0, expensesCents: 0 },
      { date: "2026-11-22", salesCents: 0, expensesCents: 0 },
    ])
  })

  it("totals the previous week for comparison", async () => {
    const summary = await weekSummary()

    expect(summary.previousTotals).toEqual({
      salesCents: 6000,
      expensesCents: 5000,
      estimatedCostCents: 0,
      estimatedMarginCents: null,
      cashFlowCents: 1000,
      orderCount: 1,
      averageTicketCents: 6000,
    })
  })

  it("compares each KPI with the previous week", async () => {
    const summary = await weekSummary()

    expect(summary.changes.salesCents).toEqual({ delta: 9500, pct: 158 })
    expect(summary.changes.estimatedCostCents).toEqual({ delta: 5000, pct: null })
    expect(summary.changes.estimatedMarginCents).toEqual({ delta: null, pct: null })
    expect(summary.changes.cashFlowCents).toEqual({ delta: -12_700, pct: -1270 })
    expect(summary.changes.averageTicketCents).toEqual({ delta: -833, pct: -14 })
  })

  // Supplies and packaging ever bought ($182 + $48 + $50) minus the cost of everything sold
  // ever ($30 + 2 × $20); utilities, the deleted expense and the voided order stay out.
  it("computes the all-time supplies balance", async () => {
    const summary = await weekSummary()

    expect(summary.suppliesBalanceCents).toBe(28_000 - 7000)
  })
})
