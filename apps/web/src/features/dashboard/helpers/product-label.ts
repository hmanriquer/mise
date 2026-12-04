import type { TopProduct } from "@workspace/contracts"

const LABEL_SEPARATOR = " · "

// "Banderilla · Coreana · Queso", or just "Refresco" when the variant is the product itself.
export function productLabel({
  productName,
  variantLabel,
}: Pick<TopProduct, "productName" | "variantLabel">) {
  return variantLabel === productName
    ? productName
    : `${productName}${LABEL_SEPARATOR}${variantLabel}`
}
