import { type ReportSummary, reportSummarySchema } from "@workspace/contracts"

// The week of the locked mock: Monday 16 to Sunday 22 November 2026, seen on Friday the 20th.
const WEEK = { from: "2026-11-16", to: "2026-11-22" }

function variant(variantId: string, productName: string, variantLabel: string) {
  return { variantId, productName, variantLabel }
}

const FLAMIN_HOT_COMBINADA = variant(
  "banderilla-flamin-hot-combinada",
  "Banderilla",
  "Flamin' Hot · Combinada",
)
const PAPAS_PREPARADAS = variant("papas-preparadas", "Papas preparadas", "Papas preparadas")
const REFRESCO = variant("refresco", "Refresco", "Refresco")

function zeroDay(date: string) {
  return { date, salesCents: 0, expensesCents: 0 }
}

// Odd cents on purpose: a client that re-did the math would round differently.
const MOCK_WEEK = {
  period: "week",
  range: WEEK,
  totals: {
    salesCents: 875_001,
    expensesCents: 272_003,
    estimatedCostCents: 252_007,
    estimatedMarginCents: 378_011,
    cashFlowCents: 602_998,
    orderCount: 68,
    averageTicketCents: 12_868,
  },
  previousRange: { from: "2026-11-09", to: "2026-11-15" },
  previousTotals: {
    salesCents: 767_500,
    expensesCents: 286_300,
    estimatedCostCents: 244_600,
    estimatedMarginCents: 346_800,
    cashFlowCents: 511_000,
    orderCount: 63,
    averageTicketCents: 12_183,
  },
  changes: {
    salesCents: { delta: 107_501, pct: 14 },
    expensesCents: { delta: -14_297, pct: -5 },
    estimatedCostCents: { delta: 7407, pct: 3 },
    estimatedMarginCents: { delta: 31_211, pct: 9 },
    cashFlowCents: { delta: 91_998, pct: 18 },
    orderCount: { delta: 5, pct: 8 },
    averageTicketCents: { delta: 685, pct: null },
  },
  costCoverage: {
    coveredSalesCents: 630_000,
    uncoveredSalesCents: 245_001,
    coveredPct: 72,
    variantsWithoutCost: [FLAMIN_HOT_COMBINADA, REFRESCO],
  },
  byChannel: [
    { channel: "counter", salesCents: 665_000, orderCount: 52, sharePct: 76 },
    { channel: "didi_food", salesCents: 210_001, orderCount: 16, sharePct: 24 },
  ],
  byPaymentMethod: [
    { paymentMethod: "cash", salesCents: 482_000, orderCount: 37, sharePct: 55.1 },
    { paymentMethod: "card_terminal", salesCents: 183_000, orderCount: 15, sharePct: 20.9 },
    { paymentMethod: "didi_food", salesCents: 210_001, orderCount: 16, sharePct: 24 },
  ],
  expensesByCategory: [
    { category: "supplies", amountCents: 182_003 },
    { category: "packaging", amountCents: 48_000 },
    { category: "utilities", amountCents: 42_000 },
    { category: "other", amountCents: 0 },
  ],
  topProducts: {
    byQuantity: [{ ...REFRESCO, quantity: 19, salesCents: 57_000 }],
    byRevenue: [
      { ...PAPAS_PREPARADAS, quantity: 16, salesCents: 96_000 },
      { ...FLAMIN_HOT_COMBINADA, quantity: 14, salesCents: 58_800 },
      { ...REFRESCO, quantity: 19, salesCents: 57_000 },
    ],
  },
  series: [
    { date: "2026-11-16", salesCents: 140_000, expensesCents: 62_000 },
    { date: "2026-11-17", salesCents: 150_000, expensesCents: 0 },
    { date: "2026-11-18", salesCents: 157_000, expensesCents: 89_000 },
    { date: "2026-11-19", salesCents: 180_000, expensesCents: 0 },
    { date: "2026-11-20", salesCents: 248_001, expensesCents: 121_003 },
    zeroDay("2026-11-21"),
    zeroDay("2026-11-22"),
  ],
  suppliesBalanceCents: 164_009,
}

// Parsed by the same contract the app parses responses with, so the fixture can't drift.
export function buildWeekSummary(overrides: Partial<ReportSummary> = {}): ReportSummary {
  return reportSummarySchema.parse({ ...MOCK_WEEK, ...overrides })
}
