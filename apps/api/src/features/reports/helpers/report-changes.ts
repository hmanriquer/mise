import {
  type KpiChange,
  MAX_PERCENT,
  type ReportChanges,
  type ReportTotals,
} from "@workspace/contracts"

const NOTHING_TO_COMPARE: KpiChange = { delta: null, pct: null }

// The percent is taken over the size of the previous value, so a negative flow that shrinks
// reads as an improvement.
export function changeBetween(current: number | null, previous: number | null): KpiChange {
  if (current === null || previous === null) {
    return NOTHING_TO_COMPARE
  }
  const delta = current - previous
  if (previous === 0) {
    return { delta, pct: null }
  }
  return { delta, pct: Math.round((delta / Math.abs(previous)) * MAX_PERCENT) }
}

export function compareTotals(current: ReportTotals, previous: ReportTotals): ReportChanges {
  return {
    salesCents: changeBetween(current.salesCents, previous.salesCents),
    expensesCents: changeBetween(current.expensesCents, previous.expensesCents),
    estimatedCostCents: changeBetween(current.estimatedCostCents, previous.estimatedCostCents),
    estimatedMarginCents: changeBetween(
      current.estimatedMarginCents,
      previous.estimatedMarginCents,
    ),
    cashFlowCents: changeBetween(current.cashFlowCents, previous.cashFlowCents),
    orderCount: changeBetween(current.orderCount, previous.orderCount),
    averageTicketCents: changeBetween(current.averageTicketCents, previous.averageTicketCents),
  }
}
