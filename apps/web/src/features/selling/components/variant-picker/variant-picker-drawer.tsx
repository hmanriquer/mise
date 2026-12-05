import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@workspace/ui/components/drawer"
import { pickerDescription } from "./picker-description"
import type { PickerContainerProps } from "./types"
import { VariantPickerOptions } from "./variant-picker-options"

// Tablet: a bottom drawer within thumb reach.
export function VariantPickerDrawer({ open, product, onPick, onClose }: PickerContainerProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => (nextOpen ? undefined : onClose())}
      showSwipeHandle
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{product.name}</DrawerTitle>
          <DrawerDescription>{pickerDescription(product)}</DrawerDescription>
        </DrawerHeader>
        <div className="px-4 pb-6">
          <VariantPickerOptions key={product.id} product={product} onPick={onPick} />
        </div>
      </DrawerContent>
    </Drawer>
  )
}
