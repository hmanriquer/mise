import { useCategoryShortcuts } from "../queries/use-category-shortcuts"
import type { CategoryTab } from "../types/category-tab"

interface CategoryShortcutsProps {
  tabs: readonly CategoryTab[]
  onSelect: (tabValue: string) => void
}

// Renders nothing: mounted on PC only, it listens for the category number keys.
export function CategoryShortcuts({ tabs, onSelect }: CategoryShortcutsProps) {
  useCategoryShortcuts(tabs, onSelect)
  return null
}
