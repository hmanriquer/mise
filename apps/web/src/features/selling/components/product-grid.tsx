import { formatMxn } from "@workspace/contracts"
import type { ChannelProduct } from "@/features/catalog"
import { SELL_COPY } from "../constants/copy"
import { needsPicker, startingPriceCents } from "../helpers/variant-selection"
import type { ProductTileModel } from "../types/category-tab"
import { ProductTile } from "./product-tile"

interface ProductGridProps {
  products: readonly ProductTileModel[]
  onSelect: (product: ChannelProduct) => void
}

function priceLabel(product: ChannelProduct): string {
  const price = formatMxn(startingPriceCents(product))
  return needsPicker(product) ? SELL_COPY.startingPrice(price) : price
}

export function ProductGrid({ products, onSelect }: ProductGridProps) {
  return (
    <div className="grid gap-3 p-px sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductTile
          key={product.id}
          name={product.name}
          priceLabel={priceLabel(product)}
          icon={product.icon}
          onSelect={() => onSelect(product)}
        />
      ))}
    </div>
  )
}
