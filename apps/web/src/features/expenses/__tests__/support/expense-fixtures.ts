import {
  type BusinessDate,
  EXPENSE_CATEGORY,
  type Expense,
  periodRange,
  previousPeriodRange,
  REPORT_PERIOD,
  type ReportSummary,
  type ReportTotals,
} from "@workspace/contracts"

// Friday 20 November 2026, 21:50 in Mexico City: "today" in every expenses test.
export const NOW = Date.parse("2026-11-21T03:50:00.000Z")
export const TODAY = "2026-11-20"
export const WEDNESDAY = "2026-11-18"
export const SUPPLIES_BALANCE_CENTS = 164_000

// Midday in Mexico City on that business date.
function middayOn(date: BusinessDate): number {
  return Date.parse(`${date}T18:00:00.000Z`)
}

export function buildExpense(overrides: Partial<Expense> = {}): Expense {
  const spentAt = middayOn(overrides.businessDate ?? TODAY)
  return {
    id: crypto.randomUUID(),
    deviceId: "device-a",
    category: EXPENSE_CATEGORY.supplies,
    amountCents: 78_000,
    description: "Salchicha y queso para banderillas",
    supplier: "Costco",
    spentAt,
    businessDate: TODAY,
    version: 1,
    createdAt: spentAt,
    updatedAt: spentAt,
    ...overrides,
  }
}

// Part of the locked mock's week: two supplies, one packaging and one gas expense.
export function mockWeekExpenses(): Expense[] {
  return [
    buildExpense(),
    buildExpense({
      category: EXPENSE_CATEGORY.packaging,
      amountCents: 23_000,
      description: "Charolas, vasos y popotes",
      supplier: "Desechables La Económica",
    }),
    buildExpense({
      category: EXPENSE_CATEGORY.utilities,
      amountCents: 20_000,
      description: "Hielo y agua de garrafón",
      supplier: null,
    }),
    buildExpense({
      businessDate: WEDNESDAY,
      amountCents: 67_000,
      description: "Harina, aceite y Flamin' Hot",
      supplier: "Abarrotes Doña Lupe",
    }),
  ]
}

const ZERO_TOTALS: ReportTotals = {
  salesCents: 0,
  expensesCents: 0,
  estimatedCostCents: 0,
  estimatedMarginCents: null,
  cashFlowCents: 0,
  orderCount: 0,
  averageTicketCents: 0,
}

const NO_CHANGE = { delta: null, pct: null }

// Gastos reads only the all-time supplies balance from the tablero's report.
export function buildSummary(date: BusinessDate, suppliesBalanceCents: number): ReportSummary {
  const period = REPORT_PERIOD.week
  return {
    period,
    range: periodRange(period, date),
    totals: ZERO_TOTALS,
    previousRange: previousPeriodRange(period, date),
    previousTotals: ZERO_TOTALS,
    changes: {
      salesCents: NO_CHANGE,
      expensesCents: NO_CHANGE,
      estimatedCostCents: NO_CHANGE,
      estimatedMarginCents: NO_CHANGE,
      cashFlowCents: NO_CHANGE,
      orderCount: NO_CHANGE,
      averageTicketCents: NO_CHANGE,
    },
    costCoverage: {
      coveredSalesCents: 0,
      uncoveredSalesCents: 0,
      coveredPct: 0,
      variantsWithoutCost: [],
    },
    byChannel: [],
    byPaymentMethod: [],
    expensesByCategory: [],
    topProducts: { byQuantity: [], byRevenue: [] },
    series: [],
    suppliesBalanceCents,
  }
}
