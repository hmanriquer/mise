import type { IconSvgElement } from "@hugeicons/react"
import type { ChannelProduct } from "@/features/catalog"

export interface ProductTileModel extends ChannelProduct {
  icon: IconSvgElement
}

export interface CategoryTab {
  value: string
  label: string
  products: ProductTileModel[]
  // The number key that opens this tab on PC.
  shortcutKey: string
}
