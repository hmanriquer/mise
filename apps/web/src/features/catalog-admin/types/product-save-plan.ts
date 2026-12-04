import type { UpdateProductRequest, VariantEdit } from "@workspace/contracts"

export interface ProductSavePlan {
  // Null when the name, category and active switch are unchanged.
  productChanges: UpdateProductRequest | null
  variantEdits: VariantEdit[]
}
