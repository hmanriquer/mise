import { useMemo, useState } from "react"
import type { ChannelCatalog, ChannelProduct } from "@/features/catalog"
import { SHELL_LAYOUT, useShellLayout } from "@/features/shared"
import { CategoryShortcuts } from "../components/category-shortcuts"
import { CategoryTabs, ShortcutKbd } from "../components/category-tabs"
import { ProductGrid } from "../components/product-grid"
import { VariantPicker } from "../components/variant-picker"
import { ALL_CATEGORIES_TAB } from "../constants/selling-settings"
import { buildCategoryTabs } from "../helpers/category-tabs"
import { needsPicker } from "../helpers/variant-selection"
import { useCartActions } from "../providers/cart-provider"

interface ProductBrowserSectionProps {
  catalog: ChannelCatalog
}

// Category tabs over the product grid; a tile adds its product, through the picker if it has
// options.
export function ProductBrowserSection({ catalog }: ProductBrowserSectionProps) {
  const { addVariant } = useCartActions()
  const isPc = useShellLayout() === SHELL_LAYOUT.pc
  const tabs = useMemo(() => buildCategoryTabs(catalog), [catalog])
  const [selectedTab, setSelectedTab] = useState<string>(ALL_CATEGORIES_TAB)
  const [pickerProduct, setPickerProduct] = useState<ChannelProduct | null>(null)

  const handleProductSelect = (product: ChannelProduct) => {
    if (needsPicker(product)) {
      setPickerProduct(product)
      return
    }
    const [variant] = product.variants
    if (variant) {
      addVariant(variant.id)
    }
  }
  const handlePick = (variantId: string) => {
    addVariant(variantId)
    setPickerProduct(null)
  }

  return (
    <>
      <CategoryTabs
        tabs={tabs}
        value={selectedTab}
        onValueChange={setSelectedTab}
        renderShortcut={isPc ? (key) => <ShortcutKbd shortcutKey={key} /> : undefined}
        renderPanel={(tab) => (
          <ProductGrid products={tab.products} onSelect={handleProductSelect} />
        )}
      />
      {isPc ? <CategoryShortcuts tabs={tabs} onSelect={setSelectedTab} /> : null}
      <VariantPicker
        product={pickerProduct}
        onPick={handlePick}
        onClose={() => setPickerProduct(null)}
      />
    </>
  )
}
