import { periodRange, previousPeriodRange, REPORT_PERIOD } from "@workspace/contracts"
import { beforeEach, describe, expect, it } from "vitest"
import { insertBulkOrders, LINES_PER_BULK_ORDER } from "../../shared/__tests__/support/bulk-orders"
import { fetchSummary, signedInOwner } from "../../shared/__tests__/support/report-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import { reportRowsRead } from "./support/report-rows"
import { createSalesFixtures } from "./support/sales-fixtures"

const MONTH_DATE = "2026-11-18"
const RANGES = {
  range: periodRange(REPORT_PERIOD.month, MONTH_DATE),
  previousRange: previousPeriodRange(REPORT_PERIOD.month, MONTH_DATE),
}
// November: 30 days × 100 = 3,000 orders. October, read for the comparison: 31 × 10.
const MONTH_ORDERS_PER_DAY = 100
const MONTH_ORDERS = 3000
const PREVIOUS_ORDERS_PER_DAY = 10
const PREVIOUS_ORDERS = 310
// The rest of the history, which the period queries must never touch: 14,720 orders.
const OTHER_RANGES = [
  { from: "2025-12-01", to: "2026-09-30" },
  { from: "2026-12-01", to: "2027-01-31" },
]
const OTHER_ORDERS_PER_DAY = 40
// Index entry, order row and two lines (each through the order_item key index): about 8.
const MAX_ROWS_READ_PER_WINDOW_ORDER = 10
// A range scan may read one index entry past its end: one per period statement at most.
const MAX_BOUNDARY_ROWS = 4

beforeEach(async () => {
  await seedMenu()
})

describe("report D1 reads", () => {
  it("stay proportional to the month, not to the whole order table", async () => {
    const owner = await signedInOwner()
    const { deviceId } = await createSalesFixtures()
    await insertBulkOrders(deviceId, RANGES.range, MONTH_ORDERS_PER_DAY)
    await insertBulkOrders(deviceId, RANGES.previousRange, PREVIOUS_ORDERS_PER_DAY)
    const monthOnly = await reportRowsRead(RANGES)

    for (const range of OTHER_RANGES) {
      await insertBulkOrders(deviceId, range, OTHER_ORDERS_PER_DAY)
    }
    const fullHistory = await reportRowsRead(RANGES)

    console.info(
      `rows_read for a ${MONTH_ORDERS}-order month: period queries ${fullHistory.period}, ` +
        `all-time supplies balance ${fullHistory.allTime} (${monthOnly.allTime} before ` +
        "the other months were added)",
    )
    expect(fullHistory.period).toBeLessThanOrEqual(monthOnly.period + MAX_BOUNDARY_ROWS)
    expect(fullHistory.period).toBeLessThanOrEqual(
      (MONTH_ORDERS + PREVIOUS_ORDERS) * MAX_ROWS_READ_PER_WINDOW_ORDER,
    )
    const summary = await fetchSummary(owner, REPORT_PERIOD.month, MONTH_DATE)
    expect(summary.totals.orderCount).toBe(MONTH_ORDERS)
    expect(summary.previousTotals.orderCount).toBe(PREVIOUS_ORDERS)
    const soldQuantity = summary.topProducts.byQuantity.reduce((sum, row) => sum + row.quantity, 0)
    expect(soldQuantity).toBe(MONTH_ORDERS * LINES_PER_BULK_ORDER)
  })
})
