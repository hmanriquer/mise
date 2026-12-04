import { env } from "cloudflare:workers"
import type { DateRange } from "@workspace/contracts"
import { createDatabase } from "@workspace/db"
import { describe, expect, it } from "vitest"
import { createExpenseExportRepository } from "../repositories/expense-export-repository"
import { orderLinesPageQuery } from "../repositories/export-page-queries"
import { createOrderExportRepository } from "../repositories/order-export-repository"
import { createExportService } from "../services/export-service"
import { insertBulkOrders, LINES_PER_BULK_ORDER, measure } from "./support/bulk-sales"
import {
  COREANA_QUESO,
  EXPENSES_CSV_URL,
  ORDERS_CSV_URL,
  PAPAS,
  REFRESCO,
  rangeUrl,
  startExportSession,
} from "./support/export-client"
import { readBody, readStream, toRecords } from "./support/read-csv"

const SMALL_PAGE_SIZE = 2
const NOVEMBER: DateRange = { from: "2026-11-01", to: "2026-11-30" }

type PageReader<Args extends unknown[], Page> = { readPage(...args: Args): Promise<Page> }

function counting<Args extends unknown[], Page>(reader: PageReader<Args, Page>) {
  const counted = {
    pagesRead: 0,
    readPage(...args: Args): Promise<Page> {
      counted.pagesRead += 1
      return reader.readPage(...args)
    },
  }
  return counted
}

// The real repositories, counting each page read.
function countingService(pageSize: number) {
  const db = createDatabase(env.DB)
  const orders = counting(createOrderExportRepository(db))
  const expenses = counting(createExpenseExportRepository(db))
  return { service: createExportService({ pageSize, orders, expenses }), orders, expenses }
}

describe("paged CSV export", () => {
  it("writes the same orders file page by page, never splitting an order", async () => {
    const { owner, fixtures } = await startExportSession()
    const days = ["2026-11-01", "2026-11-01", "2026-11-02", "2026-11-15", "2026-11-30"]
    for (const businessDate of days) {
      await fixtures.addOrder({
        businessDate,
        lines: [
          { ...COREANA_QUESO, quantity: 1 },
          { ...REFRESCO, quantity: 2 },
          { ...PAPAS, quantity: 1 },
        ],
      })
    }
    const { service, orders } = countingService(SMALL_PAGE_SIZE)

    const paged = await readStream(service.ordersCsv(NOVEMBER))
    const whole = await readBody(await owner.request(rangeUrl(ORDERS_CSV_URL, NOVEMBER)))

    expect(orders.pagesRead).toBe(Math.ceil(days.length / SMALL_PAGE_SIZE))
    expect(paged).toBe(whole)
    expect(toRecords(paged).map((row) => row.Folio)).toEqual(
      ["A-001", "A-002", "A-003", "A-004", "A-005"].flatMap((folio) => [folio, folio, folio]),
    )
  })

  it("writes the same expenses file page by page, deleted ones left out", async () => {
    const { owner, fixtures } = await startExportSession()
    for (const amountCents of [1000, 2000, 3000, 4000]) {
      await fixtures.addExpense({ businessDate: "2026-11-10", amountCents })
    }
    await fixtures.deleteExpense(
      await fixtures.addExpense({ businessDate: "2026-11-11", amountCents: 99 }),
    )
    const { service, expenses } = countingService(SMALL_PAGE_SIZE)

    const paged = await readStream(service.expensesCsv(NOVEMBER))
    const whole = await readBody(await owner.request(rangeUrl(EXPENSES_CSV_URL, NOVEMBER)))

    // Four live expenses fill two pages; a third, empty page confirms the end.
    expect(expenses.pagesRead).toBe(3)
    expect(paged).toBe(whole)
    expect(
      toRecords(paged)
        .map((row) => row.Monto)
        .sort(),
    ).toEqual(["10.00", "20.00", "30.00", "40.00"])
  })

  it("reads about one page of rows per query deep inside a long range, not the rest of it", async () => {
    const { fixtures } = await startExportSession()
    const quarter = { from: "2026-01-01", to: "2026-03-31" }
    const ordersPerDay = 20
    const pageSize = 20
    await insertBulkOrders(fixtures.deviceId, quarter, ordersPerDay)
    const db = createDatabase(env.DB)
    const middle = { businessDate: "2026-02-15", id: "2026-02-15-010" }

    const page = await measure(orderLinesPageQuery(db, quarter, middle, pageSize))

    const linesInPage = pageSize * LINES_PER_BULK_ORDER
    expect(page.rows).toBe(linesInPage)
    // 1,800 orders and 3,600 lines in the range: a scan or a sort would read thousands.
    expect(page.rowsRead).toBeLessThanOrEqual(3 * (pageSize + linesInPage))
  })
})
