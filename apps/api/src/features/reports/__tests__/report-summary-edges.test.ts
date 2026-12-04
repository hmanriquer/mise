import { REPORT_PERIOD, toBusinessDate } from "@workspace/contracts"
import { beforeEach, describe, expect, it } from "vitest"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import {
  fetchSummary,
  signedInOwner,
  summaryUrl,
} from "../../shared/__tests__/support/report-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import { createSalesFixtures } from "./support/sales-fixtures"
import { PAPAS_FRANCESA, REFRESCO } from "./support/week-scenario"

// 23:59 on Friday 2026-11-20 and 00:01 on Saturday 2026-11-21 in Mexico City (UTC-6).
const LATE_FRIDAY_MS = Date.parse("2026-11-21T05:59:00.000Z")
const EARLY_SATURDAY_MS = Date.parse("2026-11-21T06:01:00.000Z")
const REFRESCO_LINE = { variantId: REFRESCO, quantity: 1, unitPriceCents: 3000 }

beforeEach(async () => {
  await seedMenu()
})

describe("GET /api/v1/reports/summary exclusions", () => {
  it("leaves voided orders and deleted expenses out of every total", async () => {
    const owner = await signedInOwner()
    const fixtures = await createSalesFixtures()
    await fixtures.setCatalogCost(PAPAS_FRANCESA, 2000)
    const orderId = await fixtures.addOrder({
      businessDate: "2026-11-18",
      lines: [{ variantId: PAPAS_FRANCESA, quantity: 1, unitPriceCents: 4500 }],
    })
    await fixtures.voidOrder(orderId)
    await fixtures.deleteExpense(
      await fixtures.addExpense({ businessDate: "2026-11-18", amountCents: 5000 }),
    )

    const summary = await fetchSummary(owner, REPORT_PERIOD.week, "2026-11-18")

    expect(summary.totals).toMatchObject({ salesCents: 0, expensesCents: 0, orderCount: 0 })
    expect(summary.topProducts.byRevenue).toEqual([])
    expect(summary.series.every((day) => day.salesCents === 0 && day.expensesCents === 0)).toBe(
      true,
    )
    expect(summary.suppliesBalanceCents).toBe(0)
  })

  it("has no margin when no sale of the period has a known cost", async () => {
    const owner = await signedInOwner()
    const fixtures = await createSalesFixtures()
    await fixtures.addOrder({ businessDate: "2026-11-18", lines: [REFRESCO_LINE] })

    const summary = await fetchSummary(owner, REPORT_PERIOD.day, "2026-11-18")

    expect(summary.totals.estimatedMarginCents).toBeNull()
    expect(summary.costCoverage).toMatchObject({ coveredPct: 0, uncoveredSalesCents: 3000 })
  })
})

describe("GET /api/v1/reports/summary business dates", () => {
  it("puts a sale at 23:59 and one at 00:01 Mexico City on their own days", async () => {
    const owner = await signedInOwner()
    const fixtures = await createSalesFixtures()
    for (const soldAt of [LATE_FRIDAY_MS, EARLY_SATURDAY_MS]) {
      await fixtures.addOrder({
        businessDate: toBusinessDate(soldAt),
        soldAt,
        lines: [REFRESCO_LINE],
      })
    }

    const friday = await fetchSummary(owner, REPORT_PERIOD.day, "2026-11-20")
    const saturday = await fetchSummary(owner, REPORT_PERIOD.day, "2026-11-21")

    expect(friday.totals.orderCount).toBe(1)
    expect(saturday.totals.orderCount).toBe(1)
    expect(saturday.previousTotals.orderCount).toBe(1)
  })

  it("covers the whole calendar month", async () => {
    const owner = await signedInOwner()
    const fixtures = await createSalesFixtures()
    for (const businessDate of ["2026-10-31", "2026-11-01", "2026-11-30", "2026-12-01"]) {
      await fixtures.addOrder({ businessDate, lines: [REFRESCO_LINE] })
    }

    const summary = await fetchSummary(owner, REPORT_PERIOD.month, "2026-11-18")

    expect(summary.range).toEqual({ from: "2026-11-01", to: "2026-11-30" })
    expect(summary.totals.orderCount).toBe(2)
    expect(summary.previousTotals.orderCount).toBe(1)
    expect(summary.series).toHaveLength(30)
  })
})

describe("GET /api/v1/reports/summary requests", () => {
  it.each([
    ["year", "2026-11-18"],
    [REPORT_PERIOD.week, "2026-02-30"],
    [REPORT_PERIOD.week, "mañana"],
  ])("returns 400 for period=%s&date=%s", async (period, date) => {
    const owner = await signedInOwner()

    const response = await owner.request(summaryUrl(period, date))

    expect(response.status).toBe(400)
  })

  it("returns 401 without a session", async () => {
    const response = await createOwnerClient().request(summaryUrl(REPORT_PERIOD.week, "2026-11-18"))

    expect(response.status).toBe(401)
  })
})
