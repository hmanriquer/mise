import type { ChannelProduct } from "@/features/catalog"
import { SELL_COPY } from "../../constants/copy"

export function pickerDescription(product: ChannelProduct): string {
  return SELL_COPY.picker.description(product.optionGroups.map((group) => group.name))
}
