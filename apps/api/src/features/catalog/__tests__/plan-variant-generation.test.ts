import { describe, expect, it } from "vitest"
import { cartesianProduct } from "../helpers/cartesian-product"
import { planVariantGeneration } from "../helpers/plan-variant-generation"
import type { ExistingVariant, StructureGroup } from "../types/variant-generation"

const PRODUCT_NAME = "Banderilla"
const SABOR: StructureGroup = {
  values: [
    { id: "sencilla", name: "Sencilla" },
    { id: "coreana", name: "Coreana" },
  ],
}
const RELLENO: StructureGroup = {
  values: [
    { id: "salchicha", name: "Salchicha" },
    { id: "queso", name: "Queso" },
  ],
}

function existing(id: string, optionValueIds: string[], sortOrder: number): ExistingVariant {
  return { id, label: id, sortOrder, optionValueIds }
}

describe("cartesianProduct", () => {
  it("combines every item of each list, first list slowest", () => {
    expect(
      cartesianProduct<number | string>([
        [1, 2],
        ["a", "b"],
      ]),
    ).toEqual([
      [1, "a"],
      [1, "b"],
      [2, "a"],
      [2, "b"],
    ])
  })

  it("has exactly one empty combination for no lists", () => {
    expect(cartesianProduct([])).toEqual([[]])
  })
})

describe("planVariantGeneration", () => {
  it("creates one variant per combination, labelled like the seed, in row-major order", () => {
    const plan = planVariantGeneration({
      productName: PRODUCT_NAME,
      groups: [SABOR, RELLENO],
      variants: [],
    })

    expect(plan.create).toEqual([
      { label: "Sencilla · Salchicha", sortOrder: 0, optionValueIds: ["sencilla", "salchicha"] },
      { label: "Sencilla · Queso", sortOrder: 1, optionValueIds: ["sencilla", "queso"] },
      { label: "Coreana · Salchicha", sortOrder: 2, optionValueIds: ["coreana", "salchicha"] },
      { label: "Coreana · Queso", sortOrder: 3, optionValueIds: ["coreana", "queso"] },
    ])
    expect(plan.archivedIds).toEqual([])
  })

  it("keeps variants whose combination still exists, whatever order their values come in", () => {
    const kept = { ...existing("cq", ["queso", "coreana"], 3), label: "Coreana · Queso" }

    const plan = planVariantGeneration({
      productName: PRODUCT_NAME,
      groups: [SABOR, RELLENO],
      variants: [kept],
    })

    expect(plan.keptIds).toEqual(["cq"])
    expect(plan.relabel).toEqual([])
    expect(plan.create).toHaveLength(3)
  })

  it("archives variants whose combination is gone, and relabels moved ones", () => {
    const variants = [
      existing("sencilla-queso", ["sencilla", "queso"], 1),
      existing("coreana-queso", ["coreana", "queso"], 3),
    ]
    const onlyCoreana: StructureGroup = { values: [{ id: "coreana", name: "Coreana" }] }

    const plan = planVariantGeneration({
      productName: PRODUCT_NAME,
      groups: [onlyCoreana, RELLENO],
      variants,
    })

    expect(plan.archivedIds).toEqual(["sencilla-queso"])
    expect(plan.keptIds).toEqual(["coreana-queso"])
    expect(plan.relabel).toEqual([{ id: "coreana-queso", label: "Coreana · Queso", sortOrder: 1 }])
  })

  it("gives a product without option groups exactly one variant named after it", () => {
    const plan = planVariantGeneration({ productName: "Refresco", groups: [], variants: [] })

    expect(plan.create).toEqual([{ label: "Refresco", sortOrder: 0, optionValueIds: [] }])
  })

  it("ignores a group with no values yet, so the variants survive it", () => {
    const single = { ...existing("refresco", [], 0), label: "Refresco" }

    const plan = planVariantGeneration({
      productName: "Refresco",
      groups: [{ values: [] }],
      variants: [single],
    })

    expect(plan.keptIds).toEqual(["refresco"])
    expect(plan.create).toEqual([])
  })

  it("archives a duplicate of a combination that is already kept", () => {
    const variants = [existing("first", [], 0), existing("second", [], 1)]

    const plan = planVariantGeneration({ productName: "Refresco", groups: [], variants })

    expect(plan.keptIds).toEqual(["first"])
    expect(plan.archivedIds).toEqual(["second"])
  })
})
