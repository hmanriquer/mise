import { useEffect } from "react"
import { acceptsShortcut } from "../helpers/accepts-shortcut"
import { tabForShortcutKey } from "../helpers/category-tabs"
import type { CategoryTab } from "../types/category-tab"

// Number keys pick a category tab on PC, unless a modifier is held or the key belongs elsewhere.
export function useCategoryShortcuts(
  tabs: readonly CategoryTab[],
  onSelect: (tabValue: string) => void,
): void {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !acceptsShortcut(event.target)) {
        return
      }
      const tab = tabForShortcutKey(tabs, event.key)
      if (tab !== null) {
        onSelect(tab.value)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [tabs, onSelect])
}
