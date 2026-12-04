import type { CatalogEditorProduct, CatalogOptionGroup } from "@workspace/contracts"
import { NEXT_SORT_ORDER_STEP } from "../constants/catalog-admin-settings"
import { EDIT_OUTCOME, type EditOutcome } from "../types/edit-result"
import type { NewOptionValueFormValues, ProductFormValues } from "../types/product-form"
import type { CatalogAdminGateway } from "./create-catalog-admin-gateway"
import { parseRequiredMoneyInput } from "./money-input"
import { planProductSave } from "./plan-product-save"

const NO_EDITS = 0
const FIRST_SORT_ORDER = 0

// One "Guardar cambios": the whole price matrix in one bulk request, then the product's own
// fields. Either answering 409 stops the save so the editor can reload.
export async function saveProduct(
  gateway: CatalogAdminGateway,
  product: CatalogEditorProduct,
  values: ProductFormValues,
): Promise<EditOutcome> {
  const { variantEdits, productChanges } = planProductSave(product, values)
  if (variantEdits.length > NO_EDITS) {
    const saved = await gateway.updateVariants(product.id, { variants: variantEdits })
    if (saved.outcome === EDIT_OUTCOME.conflict) {
      return saved.outcome
    }
  }
  if (productChanges !== null) {
    return (await gateway.updateProduct(product.id, productChanges)).outcome
  }
  return EDIT_OUTCOME.saved
}

function nextSortOrder(group: CatalogOptionGroup): number {
  const orders = group.values.map((value) => value.sortOrder)
  return orders.length === NO_EDITS ? FIRST_SORT_ORDER : Math.max(...orders) + NEXT_SORT_ORDER_STEP
}

// A new value only becomes sellable once its combinations exist: add it, then generate the
// missing variants at the typed counter price (DiDi Food starts as an example of it).
export async function addOptionValue(
  gateway: CatalogAdminGateway,
  product: CatalogEditorProduct,
  group: CatalogOptionGroup,
  values: NewOptionValueFormValues,
): Promise<EditOutcome> {
  const added = await gateway.createOptionValue(group.id, {
    version: product.version,
    name: values.name.trim(),
    sortOrder: nextSortOrder(group),
  })
  if (added.outcome === EDIT_OUTCOME.conflict) {
    return added.outcome
  }
  const generated = await gateway.generateVariants(product.id, {
    version: added.value.productVersion,
    prices: { counter: parseRequiredMoneyInput(values.counter) },
  })
  return generated.outcome
}
