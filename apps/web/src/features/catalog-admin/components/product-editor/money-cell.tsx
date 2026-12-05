import { PRICE_FIELD } from "../../constants/catalog-admin-settings"
import { withTypedDidiPrice } from "../../helpers/product-form-values"
import type { PriceField } from "../../types/product-form"
import { MoneyInput } from "../money-input"
import type { ProductFormApi } from "./use-product-form"

const NO_ERRORS = 0

interface MoneyCellProps {
  form: ProductFormApi
  variantId: string
  field: PriceField
  label: string
  id?: string
}

// One "$ 45.00" input of the price matrix, bound to the form. With an `id`, a visible label
// names it; otherwise `label` does.
export function MoneyCell({ form, variantId, field, label, id }: MoneyCellProps) {
  return (
    <form.Field name={`${field}.${variantId}`}>
      {(cell) => (
        <MoneyInput
          id={id}
          label={id === undefined ? label : undefined}
          value={cell.state.value}
          invalid={cell.state.meta.errors.length > NO_ERRORS}
          onChange={(text) => {
            cell.handleChange(text)
            if (field === PRICE_FIELD.didiFood) {
              form.setFieldValue("typedDidiPrices", (typed) => withTypedDidiPrice(typed, variantId))
            }
          }}
          onBlur={cell.handleBlur}
        />
      )}
    </form.Field>
  )
}
