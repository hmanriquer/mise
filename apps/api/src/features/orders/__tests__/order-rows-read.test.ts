import { CHANNEL, FIRST_PAGE, ORDER_STATUS, ORDERS_PAGE_SIZE } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { toPageWindow } from "../../shared"
import { insertBulkOrders } from "../../shared/__tests__/support/bulk-orders"
import { queryPlan, rowsReadBy } from "../../shared/__tests__/support/rows-read"
import { startSyncSession } from "../../shared/__tests__/support/sync-session"
import { testDatabase } from "../../shared/__tests__/support/test-database"
import { buildOrderListQueries } from "../repositories/order-list-queries"
import { fetchOrders } from "./support/order-requests"

const MONTH = { from: "2026-11-01", to: "2026-11-30" }
const FILTERS = { ...MONTH, status: ORDER_STATUS.all, channel: CHANNEL.counter }
// November: 30 days × 50 = 1,500 orders.
const MONTH_ORDERS_PER_DAY = 50
const MONTH_ORDERS = 1500
// The rest of the history, which the list must never touch: 13,500 orders.
const OTHER_RANGES = [
  { from: "2026-01-01", to: "2026-10-31" },
  { from: "2026-12-01", to: "2027-01-31" },
]
const OTHER_ORDERS_PER_DAY = 30
// The count reads each order's index entry and row; the page does it again to sort.
const MAX_ROWS_READ_PER_MONTH_ORDER = 4
// A range scan may read one index entry past its end: one per statement at most.
const MAX_BOUNDARY_ROWS = 2

function listQueries() {
  return buildOrderListQueries(testDatabase(), FILTERS, toPageWindow(FIRST_PAGE, ORDERS_PAGE_SIZE))
}

describe("order list D1 reads", () => {
  it("search order_business_date_id_idx for the date range", async () => {
    for (const query of listQueries()) {
      expect(await queryPlan(query)).toContain("USING INDEX order_business_date_id_idx")
    }
  })

  it("stay proportional to the range, not to the whole order table", async () => {
    const { client, deviceId } = await startSyncSession()
    await insertBulkOrders(deviceId, MONTH, MONTH_ORDERS_PER_DAY)
    const monthOnly = await rowsReadBy(listQueries())

    for (const range of OTHER_RANGES) {
      await insertBulkOrders(deviceId, range, OTHER_ORDERS_PER_DAY)
    }
    const fullHistory = await rowsReadBy(listQueries())

    console.info(`rows_read for one page of a ${MONTH_ORDERS}-order month: ${fullHistory}`)
    expect(fullHistory).toBeLessThanOrEqual(monthOnly + MAX_BOUNDARY_ROWS)
    expect(fullHistory).toBeLessThanOrEqual(MONTH_ORDERS * MAX_ROWS_READ_PER_MONTH_ORDER)
    const response = await fetchOrders(client, { ...MONTH, channel: CHANNEL.counter })
    expect(response.totalItems).toBe(MONTH_ORDERS)
  })
})
