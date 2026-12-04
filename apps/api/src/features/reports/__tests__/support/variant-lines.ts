import type { VariantLinesRow } from "../../types/report-aggregates"

const PAPAS_PRICE_CENTS = 4500

// Two Papas a la francesa at $45, no cost anywhere.
export function buildVariantLines(overrides: Partial<VariantLinesRow> = {}): VariantLinesRow {
  return {
    variantId: "papas-a-la-francesa",
    productName: "Papas a la francesa",
    variantLabel: "Papas a la francesa",
    catalogCostCents: null,
    quantity: 2,
    salesCents: 2 * PAPAS_PRICE_CENTS,
    snapshotCostCents: 0,
    quantityWithoutSnapshot: 2,
    salesWithoutSnapshotCents: 2 * PAPAS_PRICE_CENTS,
    ...overrides,
  }
}
