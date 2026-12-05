import type { ChannelProduct } from "@/features/catalog"

export type { OptionChoice } from "../../types/option-selection"

// The last group shows each value's price (Relleno); the earlier ones are one segmented row.
export const OPTION_GROUP_LAYOUT = {
  segmented: "segmented",
  priced: "priced",
} as const

export type OptionGroupLayout = (typeof OPTION_GROUP_LAYOUT)[keyof typeof OPTION_GROUP_LAYOUT]

interface PickerCallbacks {
  onPick: (variantId: string) => void
  onClose: () => void
}

export interface VariantPickerProps extends PickerCallbacks {
  // The product being chosen; null keeps the picker closed.
  product: ChannelProduct | null
}

export interface PickerContainerProps extends PickerCallbacks {
  open: boolean
  product: ChannelProduct
}
