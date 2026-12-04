// The owner's editable view and the suggestions are never cached for devices: each edit must
// send the latest versions, so they are refetched on every open.
export const CATALOG_ADMIN_QUERY_KEYS = {
  editor: ["catalog-admin", "editor"],
  costSuggestions: ["catalog-admin", "cost-suggestions"],
} as const

// The category tab that shows every product.
export const ALL_CATEGORIES_TAB = "all"

// The three values each variant edits, one per editor tab.
export const PRICE_FIELD = {
  counter: "counter",
  didiFood: "didiFood",
  cost: "cost",
} as const

// A product whose variants come from exactly two option groups is edited as a grid of
// first-group rows × second-group columns (Sabor × Relleno for the Banderilla).
export const MATRIX_OPTION_GROUPS = 2

// A new option value is appended after the group's last one.
export const NEXT_SORT_ORDER_STEP = 1
