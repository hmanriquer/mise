import {
  CHANNEL,
  type DateRange,
  EXPENSE_CATEGORY,
  PAYMENT_METHOD,
  REPORT_PERIOD,
  reportSummarySchema,
  toCents,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import type { OwnerClient } from "../../shared/__tests__/support/owner-client"
import { VOIDED_LABEL } from "../constants/export-columns"
import { insertBulkOrders, LINES_PER_BULK_ORDER } from "./support/bulk-sales"
import {
  COREANA_QUESO,
  EXPENSES_CSV_URL,
  ORDERS_CSV_URL,
  PAPAS,
  REFRESCO,
  rangeUrl,
  startExportSession,
} from "./support/export-client"
import { readBody, toRecords } from "./support/read-csv"

const NOVEMBER: DateRange = { from: "2026-11-01", to: "2026-11-30" }
const SUMMARY_URL = "/api/v1/reports/summary"
const BULK_ORDER_TOTAL_CENTS = 8500

async function csvRecords(owner: OwnerClient, url: string, range: DateRange) {
  const response = await owner.request(rangeUrl(url, range))
  expect(response.status).toBe(200)
  return toRecords(await readBody(response))
}

function sumCents(records: Record<string, string>[], column: string): number {
  return records.reduce((sum, record) => sum + toCents(Number(record[column])), 0)
}

describe("exported totals", () => {
  it("equal the dashboard's sales and expenses for the same month, voids left out", async () => {
    const { owner, fixtures } = await startExportSession()
    await fixtures.addOrder({
      businessDate: "2026-11-02",
      lines: [
        { ...COREANA_QUESO, quantity: 3 },
        { ...REFRESCO, quantity: 2 },
      ],
    })
    await fixtures.addOrder({
      businessDate: "2026-11-18",
      channel: CHANNEL.didiFood,
      paymentMethod: PAYMENT_METHOD.didiFood,
      lines: [{ ...PAPAS, quantity: 1 }],
    })
    const voided = await fixtures.addOrder({
      businessDate: "2026-11-20",
      lines: [{ ...PAPAS, quantity: 4 }],
    })
    await fixtures.voidOrder(voided, "Pedido duplicado")
    await fixtures.addOrder({ businessDate: "2026-12-01", lines: [{ ...REFRESCO, quantity: 1 }] })
    await fixtures.addExpense({ businessDate: "2026-11-05", amountCents: 18250 })
    await fixtures.addExpense({
      businessDate: "2026-11-25",
      amountCents: 4899,
      category: EXPENSE_CATEGORY.packaging,
    })
    await fixtures.deleteExpense(
      await fixtures.addExpense({ businessDate: "2026-11-26", amountCents: 9999 }),
    )

    const orders = await csvRecords(owner, ORDERS_CSV_URL, NOVEMBER)
    const expenses = await csvRecords(owner, EXPENSES_CSV_URL, NOVEMBER)
    const summaryQuery = new URLSearchParams({ period: REPORT_PERIOD.month, date: "2026-11-15" })
    const summary = reportSummarySchema.parse(
      await (await owner.request(`${SUMMARY_URL}?${summaryQuery}`)).json(),
    )

    const live = orders.filter((record) => record.Cancelado === VOIDED_LABEL.live)
    expect(orders.some((record) => record.Cancelado === VOIDED_LABEL.voided)).toBe(true)
    expect(summary.totals.salesCents).toBeGreaterThan(0)
    expect(sumCents(live, "Importe")).toBe(summary.totals.salesCents)
    expect(sumCents(expenses, "Monto")).toBe(summary.totals.expensesCents)
  })

  it("cover a whole year of daily sales, every line of it", async () => {
    const { owner, fixtures } = await startExportSession()
    const year: DateRange = { from: "2026-01-01", to: "2026-12-31" }
    const ordersPerDay = 10
    const days = 365
    await insertBulkOrders(fixtures.deviceId, year, ordersPerDay)

    const orders = await csvRecords(owner, ORDERS_CSV_URL, year)

    expect(orders).toHaveLength(days * ordersPerDay * LINES_PER_BULK_ORDER)
    expect(sumCents(orders, "Importe")).toBe(days * ordersPerDay * BULK_ORDER_TOTAL_CENTS)
    expect(orders.at(-1)?.Fecha).toBe(year.to)
  })
})
