import {
  FrenchFries01Icon,
  HotdogIcon,
  SoftDrink01Icon,
  SpoonAndForkIcon,
} from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

export const CART_LINE_ID_PREFIX = "line-"
export const FIRST_LINE_NUMBER = 1

// The "Todas" tab value; category tabs use their category id.
export const ALL_CATEGORIES_TAB = "todas"
// Number keys pick tabs on PC: 1 is "Todas", then each category in order.
export const FIRST_SHORTCUT_NUMBER = 1
export const ESCAPE_KEY = "Esc"

// Tile icons by seeded category id; anything new gets the generic one.
export const CATEGORY_ICONS: Readonly<Record<string, IconSvgElement>> = {
  banderillas: HotdogIcon,
  papas: FrenchFries01Icon,
  bebidas: SoftDrink01Icon,
}
export const DEFAULT_PRODUCT_ICON = SpoonAndForkIcon
