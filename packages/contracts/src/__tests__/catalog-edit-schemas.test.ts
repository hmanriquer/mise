import { describe, expect, it } from "vitest"
import {
  createCategoryRequestSchema,
  updateProductRequestSchema,
} from "../catalog/catalog-edit-schemas"
import { toCatalogEditPath, VARIANT_PRICES_PATH } from "../catalog/catalog-paths"
import {
  bulkVariantEditRequestSchema,
  updateVariantCostRequestSchema,
  variantEditSchema,
} from "../catalog/variant-edit-schemas"

const EDIT = { variantId: "banderilla-coreana-queso", version: 1 }

describe("toCatalogEditPath", () => {
  it("fills the id into the path", () => {
    expect(toCatalogEditPath(VARIANT_PRICES_PATH, "a b")).toBe("/variants/a%20b/prices")
  })
})

describe("catalog edit schemas", () => {
  it("trims names and refuses blank ones", () => {
    expect(createCategoryRequestSchema.parse({ name: " Postres ", sortOrder: 0 }).name).toBe(
      "Postres",
    )
    expect(createCategoryRequestSchema.safeParse({ name: "  ", sortOrder: 0 }).success).toBe(false)
  })

  it("refuses an update that changes nothing", () => {
    expect(updateProductRequestSchema.safeParse({ version: 1 }).success).toBe(false)
    expect(updateProductRequestSchema.safeParse({ version: 1, isActive: false }).success).toBe(true)
  })

  it("tells a cleared cost (null) from an untouched one (absent)", () => {
    expect(variantEditSchema.parse({ ...EDIT, costCents: null }).costCents).toBeNull()
    expect(variantEditSchema.safeParse(EDIT).success).toBe(false)
    expect(updateVariantCostRequestSchema.safeParse({ version: 1 }).success).toBe(false)
  })

  it("refuses the same variant twice in one bulk save", () => {
    const edit = { ...EDIT, counter: 4000 }

    expect(bulkVariantEditRequestSchema.safeParse({ variants: [edit, edit] }).success).toBe(false)
  })
})
