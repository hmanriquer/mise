import type { BusinessDate, DateRange, ReportTotals } from "@workspace/contracts"

type TotalsInput = {
  salesCents: number
  orderCount: number
  expensesCents: number
  coveredSalesCents: number
  estimatedCostCents: number
}

type SalesAndCount = { salesCents: number; orderCount: number }

export function buildTotals(input: TotalsInput): ReportTotals {
  const { salesCents, orderCount, expensesCents, coveredSalesCents, estimatedCostCents } = input
  return {
    salesCents,
    expensesCents,
    estimatedCostCents,
    // Margin only means something over sales whose cost is known.
    estimatedMarginCents: coveredSalesCents > 0 ? coveredSalesCents - estimatedCostCents : null,
    cashFlowCents: salesCents - expensesCents,
    orderCount,
    averageTicketCents: orderCount > 0 ? Math.round(salesCents / orderCount) : 0,
  }
}

export function rowsInRange<T extends { businessDate: BusinessDate }>(
  rows: readonly T[],
  range: DateRange,
): T[] {
  return rows.filter((row) => row.businessDate >= range.from && row.businessDate <= range.to)
}

export function sumSales(rows: readonly SalesAndCount[]): SalesAndCount {
  return rows.reduce(
    (sum, row) => ({
      salesCents: sum.salesCents + row.salesCents,
      orderCount: sum.orderCount + row.orderCount,
    }),
    { salesCents: 0, orderCount: 0 },
  )
}

export function sumAmounts(rows: readonly { amountCents: number }[]): number {
  return rows.reduce((sum, row) => sum + row.amountCents, 0)
}
