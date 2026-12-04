import { COST_SOURCE, toCents } from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  describeMissingSample,
  describeRatio,
  formatSuggestionRange,
} from "../helpers/cost-suggestion-text"
import {
  defaultSelection,
  SELECT_ALL_STATE,
  selectAllState,
  toAcceptItems,
  toggleAll,
  toggleSelection,
} from "../helpers/suggestion-selection"
import {
  buildInsufficientSuggestions,
  buildSuggestion,
  MANUAL_SUGGESTION,
} from "./support/editor-fixtures"

const NEW_COST = buildSuggestion()
const SUGGESTED_COST = buildSuggestion({
  variantId: "sunset",
  currentCostCents: toCents(8.5),
  costSource: COST_SOURCE.suggested,
})
const SUGGESTIONS = [MANUAL_SUGGESTION, NEW_COST, SUGGESTED_COST]

describe("suggestion selection", () => {
  it("selects every row except the costs the owner typed by hand", () => {
    expect([...defaultSelection(SUGGESTIONS)]).toEqual(["refresco", "sunset"])
  })

  it("toggles one row and the whole table", () => {
    const selection = defaultSelection(SUGGESTIONS)

    const withManual = toggleSelection(selection, MANUAL_SUGGESTION.variantId)

    expect(selectAllState(selection, SUGGESTIONS)).toBe(SELECT_ALL_STATE.some)
    expect(selectAllState(withManual, SUGGESTIONS)).toBe(SELECT_ALL_STATE.all)
    expect(toggleAll(withManual, SUGGESTIONS).size).toBe(0)
    expect(toggleAll(new Set(), SUGGESTIONS).size).toBe(SUGGESTIONS.length)
    expect(selectAllState(new Set(), SUGGESTIONS)).toBe(SELECT_ALL_STATE.none)
  })

  it("accepts exactly the selected rows at their suggested cost and read version", () => {
    expect(toAcceptItems(SUGGESTIONS, new Set(["refresco"]))).toEqual([
      { variantId: "refresco", version: 1, costCents: toCents(7.5) },
    ])
  })
})

describe("cost suggestion text", () => {
  it("names the period in es-MX", () => {
    expect(formatSuggestionRange({ from: "2026-11-09", to: "2026-11-20" })).toBe(
      "del 9 al 20 de noviembre",
    )
    expect(formatSuggestionRange({ from: "2026-10-28", to: "2026-11-20" })).toBe(
      "del 28 de octubre al 20 de noviembre",
    )
    expect(formatSuggestionRange({ from: "2026-11-20", to: "2026-11-20" })).toBe(
      "el 20 de noviembre",
    )
  })

  it("explains the ratio per peso sold", () => {
    expect(describeRatio(0.25)).toBe(
      "Cada $1.00 vendido usó unos $0.25 de insumos (25%). El costo sugerido es el precio de Mostrador por esa proporción.",
    )
  })

  it("says what is missing for a suggestion", () => {
    const { progress } = buildInsufficientSuggestions()

    expect(describeMissingSample(progress)).toBe("Faltan 22 pedidos y 3 días.")
    expect(describeMissingSample({ ...progress, orderCount: 50, salesDays: 6 })).toBe(
      "Falta 1 día.",
    )
    expect(
      describeMissingSample({ ...progress, orderCount: 50, salesDays: 7, supplySpendCents: 0 }),
    ).toBe("Registra gastos de insumos para calcular la proporción.")
  })
})
