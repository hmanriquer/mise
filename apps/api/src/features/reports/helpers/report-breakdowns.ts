import {
  CHANNEL,
  EXPENSE_CATEGORY,
  enumValues,
  PAYMENT_METHOD,
  type ReportSummary,
} from "@workspace/contracts"
import type { CategoryExpensesRow, PaymentSalesRow } from "../types/report-aggregates"
import { sumAmounts, sumSales } from "./report-totals"
import { sharePct } from "./share-pct"

// Every enum value gets an entry, so the tablero lists the same rows in every period.
function salesSharesBy<K extends string>(
  keys: readonly K[],
  rows: readonly PaymentSalesRow[],
  keyOf: (row: PaymentSalesRow) => K,
) {
  const { salesCents: totalCents } = sumSales(rows)
  return keys.map((key) => {
    const { salesCents, orderCount } = sumSales(rows.filter((row) => keyOf(row) === key))
    return { key, salesCents, orderCount, sharePct: sharePct(salesCents, totalCents) }
  })
}

export function salesByChannel(rows: readonly PaymentSalesRow[]): ReportSummary["byChannel"] {
  return salesSharesBy(enumValues(CHANNEL), rows, (row) => row.channel).map(
    ({ key, ...share }) => ({ channel: key, ...share }),
  )
}

export function salesByPaymentMethod(
  rows: readonly PaymentSalesRow[],
): ReportSummary["byPaymentMethod"] {
  return salesSharesBy(enumValues(PAYMENT_METHOD), rows, (row) => row.paymentMethod).map(
    ({ key, ...share }) => ({ paymentMethod: key, ...share }),
  )
}

export function expensesByCategory(
  rows: readonly CategoryExpensesRow[],
): ReportSummary["expensesByCategory"] {
  return enumValues(EXPENSE_CATEGORY).map((category) => ({
    category,
    amountCents: sumAmounts(rows.filter((row) => row.category === category)),
  }))
}
