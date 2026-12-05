import { CHANNEL, COST_SOURCE, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { PRICE_FIELD } from "../constants/catalog-admin-settings"
import { planProductSave } from "../helpers/plan-product-save"
import { cellsOf, toProductFormValues, withTypedDidiPrice } from "../helpers/product-form-values"
import type { PriceField, ProductFormValues, VariantCells } from "../types/product-form"
import {
  buildBanderilla,
  buildEditorVariant,
  buildSimpleProduct,
  variantIdOf,
} from "./support/editor-fixtures"

const CORE_QUESO = variantIdOf("Coreana", "Queso")
const SENCILLA_QUESO = variantIdOf("Sencilla", "Queso")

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
    expect(values.typedDidiPrices).toEqual([])
    expect(cellsOf(values, CORE_QUESO)).toEqual({ counter: "55.00", didiFood: "55.00", cost: "" })
  })

  it("starts a simple product with no DiDi Food price typed either", () => {
    expect(toProductFormValues(buildSimpleProduct()).typedDidiPrices).toEqual([])
  })
})

describe("withTypedDidiPrice", () => {
  it("remembers each typed variant once", () => {
    expect(withTypedDidiPrice(withTypedDidiPrice([], CORE_QUESO), CORE_QUESO)).toEqual([CORE_QUESO])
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

  it("confirms only the example DiDi prices the owner typed; the rest stay examples", () => {
    const product = buildBanderilla()
    const typed = { ...toProductFormValues(product), typedDidiPrices: [CORE_QUESO] }

    const plan = planProductSave(product, withCell(typed, CORE_QUESO, { didiFood: "60.00" }))

    expect(plan.variantEdits).toEqual([
      { variantId: CORE_QUESO, version: 1, [CHANNEL.didiFood]: toCents(60) },
    ])
  })

  it("confirms an example DiDi price retyped with the same amount as Mostrador", () => {
    const product = buildBanderilla()
    const typed = { ...toProductFormValues(product), typedDidiPrices: [SENCILLA_QUESO] }

    expect(planProductSave(product, typed).variantEdits).toEqual([
      { variantId: SENCILLA_QUESO, version: 1, [CHANNEL.didiFood]: toCents(40) },
    ])
  })

  it("never sends an untouched example DiDi price of a simple product", () => {
    const product = buildSimpleProduct()

    const plan = planProductSave(
      product,
      withCell(toProductFormValues(product), product.id, { counter: "48" }),
    )

    expect(plan.variantEdits).toEqual([
      { variantId: product.id, version: 1, [CHANNEL.counter]: toCents(48) },
    ])
  })

  it("sends a confirmed DiDi price only when its amount changed", () => {
    const product = buildSimpleProduct({
      variants: [buildEditorVariant({ placeholderPrices: [] })],
    })
    const typed = { ...toProductFormValues(product), typedDidiPrices: [product.id] }

    expect(planProductSave(product, typed).variantEdits).toEqual([])
    expect(
      planProductSave(product, withCell(typed, product.id, { didiFood: "50" })).variantEdits,
    ).toEqual([{ variantId: product.id, version: 1, [CHANNEL.didiFood]: toCents(50) }])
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
    expect(cleared.variantEdits).toEqual([])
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
