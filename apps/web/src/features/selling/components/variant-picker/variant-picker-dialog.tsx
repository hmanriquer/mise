import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Kbd } from "@workspace/ui/components/kbd"
import { SELL_COPY } from "../../constants/copy"
import { ESCAPE_KEY } from "../../constants/selling-settings"
import { pickerDescription } from "./picker-description"
import type { PickerContainerProps } from "./types"
import { VariantPickerOptions } from "./variant-picker-options"

// PC: a dialog with the Esc hint.
export function VariantPickerDialog({ open, product, onPick, onClose }: PickerContainerProps) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? undefined : onClose())}>
      <DialogContent showCloseButton={false} className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{pickerDescription(product)}</DialogDescription>
        </DialogHeader>
        <DialogClose
          render={<Button variant="ghost" size="icon" className="absolute top-4 right-4" />}
        >
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
          <span className="sr-only">{SELL_COPY.picker.close}</span>
        </DialogClose>
        <VariantPickerOptions key={product.id} product={product} onPick={onPick} />
        <p className="text-xs text-muted-foreground">
          <Kbd>{ESCAPE_KEY}</Kbd> {SELL_COPY.picker.escapeHint}
        </p>
      </DialogContent>
    </Dialog>
  )
}
