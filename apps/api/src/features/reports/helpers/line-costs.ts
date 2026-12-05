import type { CostCoverage } from "@workspace/contracts"
import type { VariantLinesRow } from "../types/report-aggregates"
import { sharePct } from "./share-pct"

export type LineCosts = Omit<CostCoverage, "coveredPct"> & { estimatedCostCents: number }

type VariantCost = { coveredSalesCents: number; uncoveredSalesCents: number; costCents: number }

// A line costs its snapshot, else the variant's current catalog cost. A line with neither
// stays out of cost and margin, and its sales count as uncovered.
function costOf(row: VariantLinesRow): VariantCost {
  if (row.catalogCostCents !== null) {
    return {
      coveredSalesCents: row.salesCents,
      uncoveredSalesCents: 0,
      costCents: row.snapshotCostCents + row.catalogCostCents * row.quantityWithoutSnapshot,
    }
  }
  return {
    coveredSalesCents: row.salesCents - row.salesWithoutSnapshotCents,
    uncoveredSalesCents: row.salesWithoutSnapshotCents,
    costCents: row.snapshotCostCents,
  }
}

export function summarizeLineCosts(rows: readonly VariantLinesRow[]): LineCosts {
  const summary: LineCosts = {
    coveredSalesCents: 0,
    uncoveredSalesCents: 0,
    estimatedCostCents: 0,
    variantsWithoutCost: [],
  }
  for (const row of rows) {
    const cost = costOf(row)
    summary.coveredSalesCents += cost.coveredSalesCents
    summary.uncoveredSalesCents += cost.uncoveredSalesCents
    summary.estimatedCostCents += cost.costCents
    if (cost.uncoveredSalesCents > 0) {
      const { variantId, productName, variantLabel } = row
      summary.variantsWithoutCost.push({ variantId, productName, variantLabel })
    }
  }
  return summary
}

export function toCostCoverage(lineCosts: LineCosts): CostCoverage {
  const { coveredSalesCents, uncoveredSalesCents, variantsWithoutCost } = lineCosts
  return {
    coveredSalesCents,
    uncoveredSalesCents,
    coveredPct: sharePct(coveredSalesCents, coveredSalesCents + uncoveredSalesCents),
    variantsWithoutCost,
  }
}
