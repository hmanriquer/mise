import {
  type CatalogEditorResponse,
  CHANNEL,
  type CreateProductRequest,
} from "@workspace/contracts"
import { NEXT_SORT_ORDER_STEP } from "../constants/catalog-admin-settings"
import type { NewProductFormValues } from "../types/product-form"
import { parseMoneyInput, parseRequiredMoneyInput } from "./money-input"

const FIRST_SORT_ORDER = 0
const NONE = 0

// A new product goes last in its category. Without a DiDi Food price the server keeps an
// example equal to Mostrador, as the seed does.
export function toCreateProductRequest(
  editor: CatalogEditorResponse,
  values: NewProductFormValues,
): CreateProductRequest {
  const orders = editor.products
    .filter((product) => product.categoryId === values.categoryId)
    .map((product) => product.sortOrder)
  const didiFood = parseMoneyInput(values.didiFood)
  return {
    categoryId: values.categoryId,
    name: values.name.trim(),
    sortOrder:
      orders.length === NONE ? FIRST_SORT_ORDER : Math.max(...orders) + NEXT_SORT_ORDER_STEP,
    prices: {
      [CHANNEL.counter]: parseRequiredMoneyInput(values.counter),
      ...(didiFood === null ? {} : { [CHANNEL.didiFood]: didiFood }),
    },
  }
}
