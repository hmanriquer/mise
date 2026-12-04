import { describe, expect, it } from "vitest"
import { summarizeLineCosts, toCostCoverage } from "../helpers/line-costs"
import { buildVariantLines } from "./support/variant-lines"

const SENCILLA_QUESO = {
  variantId: "banderilla-sencilla-queso",
  productName: "Banderilla",
  variantLabel: "Sencilla · Queso",
}

describe("summarizeLineCosts", () => {
  it("uses the snapshot cost of each line", () => {
    const rows = [
      buildVariantLines({
        quantity: 2,
        salesCents: 9000,
        snapshotCostCents: 3000,
        quantityWithoutSnapshot: 0,
        salesWithoutSnapshotCents: 0,
      }),
    ]

    expect(summarizeLineCosts(rows)).toEqual({
      coveredSalesCents: 9000,
      uncoveredSalesCents: 0,
      estimatedCostCents: 3000,
      variantsWithoutCost: [],
    })
  })

  it("falls back to the current catalog cost for lines without a snapshot", () => {
    const rows = [
      buildVariantLines({
        catalogCostCents: 2000,
        quantity: 3,
        salesCents: 13500,
        snapshotCostCents: 1500,
        quantityWithoutSnapshot: 2,
        salesWithoutSnapshotCents: 9000,
      }),
    ]

    expect(summarizeLineCosts(rows)).toMatchObject({
      coveredSalesCents: 13500,
      uncoveredSalesCents: 0,
      estimatedCostCents: 1500 + 2 * 2000,
    })
  })

  it("leaves lines with no cost either way out of cost and lists their variant", () => {
    const rows = [
      buildVariantLines({ ...SENCILLA_QUESO, salesCents: 4000, salesWithoutSnapshotCents: 4000 }),
      buildVariantLines({
        quantity: 3,
        salesCents: 13500,
        snapshotCostCents: 1500,
        quantityWithoutSnapshot: 2,
        salesWithoutSnapshotCents: 9000,
      }),
    ]

    expect(summarizeLineCosts(rows)).toEqual({
      coveredSalesCents: 4500,
      uncoveredSalesCents: 4000 + 9000,
      estimatedCostCents: 1500,
      variantsWithoutCost: [
        SENCILLA_QUESO,
        {
          variantId: "papas-a-la-francesa",
          productName: "Papas a la francesa",
          variantLabel: "Papas a la francesa",
        },
      ],
    })
  })

  it("is all zeros with no lines", () => {
    expect(summarizeLineCosts([])).toEqual({
      coveredSalesCents: 0,
      uncoveredSalesCents: 0,
      estimatedCostCents: 0,
      variantsWithoutCost: [],
    })
  })
})

describe("toCostCoverage", () => {
  it("reports the covered share with one decimal", () => {
    const coverage = toCostCoverage({
      coveredSalesCents: 630_000,
      uncoveredSalesCents: 245_000,
      estimatedCostCents: 252_000,
      variantsWithoutCost: [],
    })

    expect(coverage).toEqual({
      coveredSalesCents: 630_000,
      uncoveredSalesCents: 245_000,
      coveredPct: 72,
      variantsWithoutCost: [],
    })
  })

  it("is 0% with no sales", () => {
    const coverage = toCostCoverage(summarizeLineCosts([]))

    expect(coverage.coveredPct).toBe(0)
  })
})
