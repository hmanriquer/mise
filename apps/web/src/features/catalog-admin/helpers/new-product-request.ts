import {
  type CatalogEditorResponse,
  CHANNEL,
  type CreateProductRequest,
} from "@workspace/contracts"
import type { NewProductFormValues } from "../types/product-form"
import { parseMoneyInput, parseRequiredMoneyInput } from "./money-input"
import { nextSortOrder } from "./next-sort-order"

// A new product goes last in its category. Without a DiDi Food price the server keeps an
// example equal to Mostrador, as the seed does.
export function toCreateProductRequest(
  editor: CatalogEditorResponse,
  values: NewProductFormValues,
): CreateProductRequest {
  const siblings = editor.products.filter((product) => product.categoryId === values.categoryId)
  const didiFood = parseMoneyInput(values.didiFood)
  return {
    categoryId: values.categoryId,
    name: values.name.trim(),
    sortOrder: nextSortOrder(siblings),
    prices: {
      [CHANNEL.counter]: parseRequiredMoneyInput(values.counter),
      ...(didiFood === null ? {} : { [CHANNEL.didiFood]: didiFood }),
    },
  }
}
