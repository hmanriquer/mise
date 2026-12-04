import { CHANNEL, COST_SOURCE, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { parseMoneyInput, toMoneyInput } from "../helpers/money-input"
import { buildPriceGrid } from "../helpers/price-grid"
import { countPlaceholderPrices, summarizeProduct } from "../helpers/product-summary"
import { PRICE_GRID_KIND } from "../types/price-grid"
import {
  buildBanderilla,
  buildEditorVariant,
  buildSimpleProduct,
  FILLINGS,
  FLAVORS,
  variantIdOf,
} from "./support/editor-fixtures"

const CATEGORY_NAMES = new Map([["banderillas", "Banderillas"]])

describe("money input", () => {
  it("shows cents as plain pesos and NULL as empty", () => {
    expect(toMoneyInput(toCents(45.5))).toBe("45.50")
    expect(toMoneyInput(null)).toBe("")
  })

  it("reads typed pesos as integer cents and empty as unknown", () => {
    expect(parseMoneyInput(" 45.5 ")).toBe(4550)
    expect(parseMoneyInput("19")).toBe(1900)
    expect(parseMoneyInput("")).toBeNull()
  })
})

describe("summarizeProduct", () => {
  it("shows price ranges and flags example DiDi prices and unknown costs", () => {
    const summary = summarizeProduct(buildBanderilla(), CATEGORY_NAMES)

    expect(summary).toMatchObject({
      categoryName: "Banderillas",
      variantCount: 20,
      counterRange: "$15.00 – $55.00",
      didiRange: "$15.00 – $55.00",
      costRange: null,
      hasPlaceholderDidiPrices: true,
      hasUnknownCost: true,
    })
  })

  it("shows a single price without a range and drops the badges once confirmed", () => {
    const variant = buildEditorVariant({
      placeholderPrices: [],
      estimatedCostCents: toCents(11.25),
      costSource: COST_SOURCE.suggested,
    })

    const summary = summarizeProduct(buildSimpleProduct({ variants: [variant] }), CATEGORY_NAMES)

    expect(summary).toMatchObject({
      counterRange: "$45.00",
      costRange: "$11.25",
      hasPlaceholderDidiPrices: false,
      hasUnknownCost: false,
    })
  })

  it("counts every example DiDi price across products", () => {
    const confirmed = buildSimpleProduct({
      variants: [buildEditorVariant({ placeholderPrices: [] })],
    })

    expect(countPlaceholderPrices([buildBanderilla(), buildSimpleProduct(), confirmed])).toBe(21)
  })
})

describe("buildPriceGrid", () => {
  it("lays a two-group product out as flavor rows × filling columns", () => {
    const grid = buildPriceGrid(buildBanderilla())

    if (grid.kind !== PRICE_GRID_KIND.matrix) {
      throw new Error(`expected a matrix, got ${grid.kind}`)
    }
    expect(grid.corner).toBe("Sabor / Relleno")
    expect(grid.columns.map((column) => column.name)).toEqual([...FILLINGS])
    expect(grid.rows.map((row) => row.name)).toEqual([...FLAVORS])
    expect(grid.rows[3]?.cells[4]?.variantId).toBe(variantIdOf("Coreana", "Queso"))
  })

  it("leaves a cell empty where no variant has the combination", () => {
    const banderilla = buildBanderilla()
    const withoutOne = buildBanderilla({
      variants: banderilla.variants.filter(
        (variant) => variant.id !== variantIdOf("Sencilla", "Queso"),
      ),
    })

    const grid = buildPriceGrid(withoutOne)

    expect(grid.kind === PRICE_GRID_KIND.matrix && grid.rows[0]?.cells[4]?.variantId).toBeNull()
  })

  it("edits a simple product as one variant", () => {
    expect(buildPriceGrid(buildSimpleProduct())).toEqual({
      kind: PRICE_GRID_KIND.single,
      variantId: "papas-a-la-francesa",
    })
  })

  it("lists the variants of a product with one option group", () => {
    const sizes = buildSimpleProduct({
      optionGroups: [{ id: "size", name: "Tamaño", sortOrder: 0, values: [] }],
      variants: [
        buildEditorVariant({ id: "chica", label: "Chica" }),
        buildEditorVariant({ id: "grande", label: "Grande", prices: { [CHANNEL.counter]: 1 } }),
      ],
    })

    expect(buildPriceGrid(sizes)).toEqual({
      kind: PRICE_GRID_KIND.list,
      rows: [
        { variantId: "chica", label: "Chica" },
        { variantId: "grande", label: "Grande" },
      ],
    })
  })
})
