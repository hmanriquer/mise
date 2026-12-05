import { z } from "zod"
import { channelSchema } from "../enums/channel"
import { expenseCategorySchema } from "../enums/expense-category"
import { paymentMethodSchema } from "../enums/payment-method"
import { centsSchema } from "../money/money"
import { businessDateSchema } from "../time/business-date"
import { dateRangeSchema, isCalendarDate, reportPeriodSchema } from "./report-period"

export const REPORT_SUMMARY_PATH = "/reports/summary"
// The tablero lists the five best sellers.
export const TOP_PRODUCTS_LIMIT = 5
export const MAX_PERCENT = 100

export const reportSummaryQuerySchema = z.object({
  period: reportPeriodSchema,
  date: businessDateSchema.refine(isCalendarDate),
})

export type ReportSummaryQuery = z.infer<typeof reportSummaryQuerySchema>

// Flow and margin go negative when spending or cost beats sales.
const signedCentsSchema = z.number().int()
const countSchema = z.number().int().nonnegative()
const percentSchema = z.number().min(0).max(MAX_PERCENT)

export const reportTotalsSchema = z.object({
  salesCents: centsSchema,
  expensesCents: centsSchema,
  // Cost of the lines whose cost is known; see costCoverage.
  estimatedCostCents: centsSchema,
  // Covered sales minus their cost; null when no sale has a known cost.
  estimatedMarginCents: signedCentsSchema.nullable(),
  cashFlowCents: signedCentsSchema,
  orderCount: countSchema,
  averageTicketCents: centsSchema,
})

export type ReportTotals = z.infer<typeof reportTotalsSchema>

export const kpiChangeSchema = z.object({
  // Current minus previous; null when either period has no value (a margin with no known cost).
  delta: z.number().int().nullable(),
  // Whole percent of the previous value; null when there is nothing to compare against (0 or null).
  pct: z.number().int().nullable(),
})

export type KpiChange = z.infer<typeof kpiChangeSchema>

// One change per KPI of the totals, so the web app shows them without doing any math.
export const reportChangesSchema = z.record(reportTotalsSchema.keyof(), kpiChangeSchema)

export type ReportChanges = z.infer<typeof reportChangesSchema>

const salesShareSchema = z.object({
  salesCents: centsSchema,
  orderCount: countSchema,
  sharePct: percentSchema,
})

const variantRefSchema = z.object({
  variantId: z.string().min(1),
  productName: z.string(),
  variantLabel: z.string(),
})

const topProductSchema = variantRefSchema.extend({
  quantity: countSchema,
  salesCents: centsSchema,
})

export type TopProduct = z.infer<typeof topProductSchema>

export const costCoverageSchema = z.object({
  coveredSalesCents: centsSchema,
  uncoveredSalesCents: centsSchema,
  coveredPct: percentSchema,
  // Variants sold in the period with no cost on the line nor in the catalog.
  variantsWithoutCost: z.array(variantRefSchema),
})

export type CostCoverage = z.infer<typeof costCoverageSchema>

export const reportSummarySchema = z.object({
  period: reportPeriodSchema,
  range: dateRangeSchema,
  totals: reportTotalsSchema,
  previousRange: dateRangeSchema,
  previousTotals: reportTotalsSchema,
  changes: reportChangesSchema,
  costCoverage: costCoverageSchema,
  byChannel: z.array(salesShareSchema.extend({ channel: channelSchema })),
  byPaymentMethod: z.array(salesShareSchema.extend({ paymentMethod: paymentMethodSchema })),
  expensesByCategory: z.array(
    z.object({ category: expenseCategorySchema, amountCents: centsSchema }),
  ),
  topProducts: z.object({
    byQuantity: z.array(topProductSchema).max(TOP_PRODUCTS_LIMIT),
    byRevenue: z.array(topProductSchema).max(TOP_PRODUCTS_LIMIT),
  }),
  // One entry per date of the range, zero-filled, oldest first.
  series: z.array(
    z.object({ date: businessDateSchema, salesCents: centsSchema, expensesCents: centsSchema }),
  ),
  // All-time supply and packaging spend minus the all-time estimated cost of what was sold.
  suppliesBalanceCents: signedCentsSchema,
})

export type ReportSummary = z.infer<typeof reportSummarySchema>
