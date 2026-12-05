import { useState } from "react"
import { SHELL_LAYOUT, useShellLayout } from "@/features/shared"
import type { VariantPickerProps } from "./types"
import { VariantPickerDialog } from "./variant-picker-dialog"
import { VariantPickerDrawer } from "./variant-picker-drawer"

// The shell layout picks the container, not the width: a 1280 px tablet still gets the drawer.
export function VariantPicker({ product, onPick, onClose }: VariantPickerProps) {
  const layout = useShellLayout()
  // Keeps the last product on screen while the container animates closed.
  const [shownProduct, setShownProduct] = useState(product)
  if (product !== null && product !== shownProduct) {
    setShownProduct(product)
  }
  if (shownProduct === null) {
    return null
  }
  const Container = layout === SHELL_LAYOUT.tablet ? VariantPickerDrawer : VariantPickerDialog
  return (
    <Container open={product !== null} product={shownProduct} onPick={onPick} onClose={onClose} />
  )
}
