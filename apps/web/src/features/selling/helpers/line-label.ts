import type { PricedCartLine } from "../types/priced-cart"

const LABEL_SEPARATOR = " · "

// A single-variant product's variant is named like the product, so it is not repeated.
export function hasOwnVariantLabel(line: Pick<PricedCartLine, "productName" | "variantLabel">) {
  return line.variantLabel !== line.productName
}

// "Banderilla · Coreana · Queso", for screen readers and lists.
export function lineLabel(line: Pick<PricedCartLine, "productName" | "variantLabel">): string {
  return hasOwnVariantLabel(line)
    ? [line.productName, line.variantLabel].join(LABEL_SEPARATOR)
    : line.productName
}
