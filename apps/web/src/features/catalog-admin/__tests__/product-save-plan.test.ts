import { CHANNEL, COST_SOURCE, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { PRICE_FIELD } from "../constants/catalog-admin-settings"
import { planProductSave } from "../helpers/plan-product-save"
import { cellsOf, toProductFormValues } from "../helpers/product-form-values"
import type { PriceField, ProductFormValues, VariantCells } from "../types/product-form"
import {
  buildBanderilla,
  buildEditorVariant,
  buildSimpleProduct,
  variantIdOf,
} from "./support/editor-fixtures"

const CORE_QUESO = variantIdOf("Coreana", "Queso")
const BANDERILLA_VARIANTS = 20

function withCell(
  values: ProductFormValues,
  variantId: string,
  cell: Partial<VariantCells>,
): ProductFormValues {
  const typed = (field: PriceField) => ({
    ...values[field],
    [variantId]: cell[field] ?? values[field][variantId] ?? "",
  })
  return {
    ...values,
    counter: typed(PRICE_FIELD.counter),
    didiFood: typed(PRICE_FIELD.didiFood),
    cost: typed(PRICE_FIELD.cost),
  }
}

describe("toProductFormValues", () => {
  it("fills every cell with plain pesos and leaves unknown costs empty", () => {
    const values = toProductFormValues(buildBanderilla())

    expect(values).toMatchObject({ name: "Banderilla", categoryId: "banderillas", isActive: true })
    expect(values.confirmDidiPrices).toBe(false)
    expect(cellsOf(values, CORE_QUESO)).toEqual({ counter: "55.00", didiFood: "55.00", cost: "" })
  })

  it("confirms a simple product's DiDi price on save, since its field is always shown", () => {
    expect(toProductFormValues(buildSimpleProduct()).confirmDidiPrices).toBe(true)
  })
})

describe("planProductSave", () => {
  it("saves nothing when nothing changed", () => {
    const product = buildBanderilla()

    expect(planProductSave(product, toProductFormValues(product))).toEqual({
      productChanges: null,
      variantEdits: [],
    })
  })

  it("sends only the changed counter price, with the version it was read at", () => {
    const product = buildBanderilla()

    const plan = planProductSave(
      product,
      withCell(toProductFormValues(product), CORE_QUESO, { counter: "58" }),
    )

    expect(plan.variantEdits).toEqual([
      { variantId: CORE_QUESO, version: 1, [CHANNEL.counter]: toCents(58) },
    ])
  })

  it("confirms all 20 example DiDi prices in one save once the owner reviewed them", () => {
    const product = buildBanderilla()
    const reviewed = { ...toProductFormValues(product), confirmDidiPrices: true }

    const plan = planProductSave(product, withCell(reviewed, CORE_QUESO, { didiFood: "60.00" }))

    expect(plan.variantEdits).toHaveLength(BANDERILLA_VARIANTS)
    expect(plan.variantEdits.find((edit) => edit.variantId === CORE_QUESO)).toEqual({
      variantId: CORE_QUESO,
      version: 1,
      [CHANNEL.didiFood]: toCents(60),
    })
  })

  it("sets a manual cost and clears one back to unknown", () => {
    const product = buildSimpleProduct()
    const known = planProductSave(
      product,
      withCell(toProductFormValues(product), product.id, { cost: "11.25" }),
    )
    const costed = buildSimpleProduct({
      variants: [
        buildEditorVariant({ estimatedCostCents: toCents(11), costSource: COST_SOURCE.manual }),
      ],
    })
    const cleared = planProductSave(costed, toProductFormValues(costed))

    expect(known.variantEdits[0]).toMatchObject({ costCents: toCents(11.25) })
    expect(
      planProductSave(costed, withCell(toProductFormValues(costed), product.id, { cost: " " }))
        .variantEdits[0],
    ).toMatchObject({ costCents: null })
    expect(cleared.variantEdits).toEqual([
      { variantId: product.id, version: 1, [CHANNEL.didiFood]: toCents(45) },
    ])
  })

  it("patches only the product fields that changed", () => {
    const product = buildBanderilla()

    const plan = planProductSave(product, {
      ...toProductFormValues(product),
      name: "  Banderilla coreana ",
      isActive: false,
    })

    expect(plan.productChanges).toEqual({
      version: 7,
      name: "Banderilla coreana",
      isActive: false,
    })
  })
})
