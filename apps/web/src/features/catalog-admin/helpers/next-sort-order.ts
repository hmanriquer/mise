import { NEXT_SORT_ORDER_STEP } from "../constants/catalog-admin-settings"

const FIRST_SORT_ORDER = 0
const NONE = 0

// A new category, product or option value goes after its last sibling.
export function nextSortOrder(siblings: readonly { sortOrder: number }[]): number {
  if (siblings.length === NONE) {
    return FIRST_SORT_ORDER
  }
  return Math.max(...siblings.map((sibling) => sibling.sortOrder)) + NEXT_SORT_ORDER_STEP
}
