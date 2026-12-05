import type { ChannelCatalog, ChannelProduct } from "@/features/catalog"
import { SELL_COPY } from "../constants/copy"
import {
  ALL_CATEGORIES_TAB,
  CATEGORY_ICONS,
  DEFAULT_PRODUCT_ICON,
  FIRST_SHORTCUT_NUMBER,
} from "../constants/selling-settings"
import type { CategoryTab, ProductTileModel } from "../types/category-tab"

function toTileModels(categoryId: string, products: ChannelProduct[]): ProductTileModel[] {
  const icon = CATEGORY_ICONS[categoryId] ?? DEFAULT_PRODUCT_ICON
  return products.map((product) => ({ ...product, icon }))
}

// "Todas" first with the whole grid, then one tab per category, each with its shortcut number.
export function buildCategoryTabs(catalog: ChannelCatalog): CategoryTab[] {
  const categoryTabs = catalog.categories.map((category) => ({
    value: category.id,
    label: category.name,
    products: toTileModels(category.id, category.products),
  }))
  const allTab = {
    value: ALL_CATEGORIES_TAB,
    label: SELL_COPY.categories.all,
    products: categoryTabs.flatMap((tab) => tab.products),
  }
  return [allTab, ...categoryTabs].map((tab, index) => ({
    ...tab,
    shortcutKey: String(index + FIRST_SHORTCUT_NUMBER),
  }))
}

export function tabForShortcutKey(tabs: readonly CategoryTab[], key: string): CategoryTab | null {
  return tabs.find((tab) => tab.shortcutKey === key) ?? null
}
