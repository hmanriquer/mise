import {
  type AcceptCostSuggestionsRequest,
  COST_SOURCE,
  type CostSuggestion,
} from "@workspace/contracts"

export const SELECT_ALL_STATE = {
  all: "all",
  some: "some",
  none: "none",
} as const

export type SelectAllState = (typeof SELECT_ALL_STATE)[keyof typeof SELECT_ALL_STATE]

type Selection = ReadonlySet<string>

// A cost the owner typed by hand is only replaced when they tick it themselves.
export function defaultSelection(suggestions: readonly CostSuggestion[]): Set<string> {
  return new Set(
    suggestions
      .filter((suggestion) => suggestion.costSource !== COST_SOURCE.manual)
      .map((suggestion) => suggestion.variantId),
  )
}

export function toggleSelection(selection: Selection, variantId: string): Set<string> {
  const next = new Set(selection)
  if (next.has(variantId)) {
    next.delete(variantId)
  } else {
    next.add(variantId)
  }
  return next
}

export function selectAllState(
  selection: Selection,
  suggestions: readonly CostSuggestion[],
): SelectAllState {
  const selected = suggestions.filter((suggestion) => selection.has(suggestion.variantId)).length
  if (selected === 0) {
    return SELECT_ALL_STATE.none
  }
  return selected === suggestions.length ? SELECT_ALL_STATE.all : SELECT_ALL_STATE.some
}

// The header checkbox: clears a full selection, otherwise selects every row.
export function toggleAll(
  selection: Selection,
  suggestions: readonly CostSuggestion[],
): Set<string> {
  return selectAllState(selection, suggestions) === SELECT_ALL_STATE.all
    ? new Set()
    : new Set(suggestions.map((suggestion) => suggestion.variantId))
}

export function toAcceptItems(
  suggestions: readonly CostSuggestion[],
  selection: Selection,
): AcceptCostSuggestionsRequest["items"] {
  return suggestions
    .filter((suggestion) => selection.has(suggestion.variantId))
    .map(({ variantId, version, suggestedCostCents }) => ({
      variantId,
      version,
      costCents: suggestedCostCents,
    }))
}
