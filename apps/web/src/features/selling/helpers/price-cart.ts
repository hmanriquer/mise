import { type Channel, lineTotalCents, orderTotalCents } from "@workspace/contracts"
import type { ChannelCatalog, ChannelProduct, ChannelVariant } from "@/features/catalog"
import type { Cart, CartLine } from "../types/cart"
import type { PricedCart, PricedCartLine } from "../types/priced-cart"

interface SoldVariant {
  product: ChannelProduct
  variant: ChannelVariant
}

function indexVariants(catalog: ChannelCatalog): Map<string, SoldVariant> {
  const index = new Map<string, SoldVariant>()
  for (const category of catalog.categories) {
    for (const product of category.products) {
      for (const variant of product.variants) {
        index.set(variant.id, { product, variant })
      }
    }
  }
  return index
}

function toPricedLine(line: CartLine, { product, variant }: SoldVariant): PricedCartLine {
  const unitPriceCents = variant.priceCents
  return {
    lineId: line.id,
    variantId: variant.id,
    productName: product.name,
    variantLabel: variant.label,
    quantity: line.quantity,
    unitPriceCents,
    lineTotalCents: lineTotalCents({ quantity: line.quantity, unitPriceCents }),
    unitCostCents: variant.estimatedCostCents,
    note: line.note,
  }
}

// Prices the cart's lines with `catalog`, the catalog of `channel`. Totals use the same order
// math as the server, so client and server always agree.
export function priceCart(cart: Cart, catalog: ChannelCatalog, channel: Channel): PricedCart {
  const sold = indexVariants(catalog)
  const lines: PricedCartLine[] = []
  const unpricedLineIds: string[] = []
  for (const line of cart.lines) {
    const soldVariant = sold.get(line.variantId)
    if (soldVariant) {
      lines.push(toPricedLine(line, soldVariant))
    } else {
      unpricedLineIds.push(line.id)
    }
  }
  return {
    channel,
    lines,
    unpricedLineIds,
    itemCount: lines.reduce((count, line) => count + line.quantity, 0),
    totalCents: orderTotalCents(lines),
  }
}
