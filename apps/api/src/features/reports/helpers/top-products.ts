import { type ReportSummary, TOP_PRODUCTS_LIMIT, type TopProduct } from "@workspace/contracts"
import type { VariantLinesRow } from "../types/report-aggregates"

type Comparator = (first: TopProduct, second: TopProduct) => number

const byQuantity: Comparator = (first, second) =>
  second.quantity - first.quantity || second.salesCents - first.salesCents

const byRevenue: Comparator = (first, second) =>
  second.salesCents - first.salesCents || second.quantity - first.quantity

// Ties fall back to the variant id, so the order never depends on the SQL row order.
function topBy(products: readonly TopProduct[], comparator: Comparator): TopProduct[] {
  return [...products]
    .sort(
      (first, second) =>
        comparator(first, second) || first.variantId.localeCompare(second.variantId),
    )
    .slice(0, TOP_PRODUCTS_LIMIT)
}

// Ranked per variant, as the tablero lists them ("Banderilla · Coreana · Queso").
export function rankTopProducts(rows: readonly VariantLinesRow[]): ReportSummary["topProducts"] {
  const products = rows.map(({ variantId, productName, variantLabel, quantity, salesCents }) => ({
    variantId,
    productName,
    variantLabel,
    quantity,
    salesCents,
  }))
  return { byQuantity: topBy(products, byQuantity), byRevenue: topBy(products, byRevenue) }
}
