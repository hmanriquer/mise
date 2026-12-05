import { Field, FieldLabel } from "@workspace/ui/components/field"
import { PRICE_FIELD } from "../../constants/catalog-admin-settings"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { PriceField } from "../../types/product-form"
import { DidiPlaceholderAlert } from "./didi-placeholder-alert"
import { MoneyCell } from "./money-cell"
import type { ProductFormApi } from "./use-product-form"

const COPY = CATALOG_ADMIN_COPY.editor.priceTabs
const ID_PREFIX = "simple-price-"
const SINGLE_PRICE = 1

const FIELDS: readonly { field: PriceField; label: string }[] = [
  { field: PRICE_FIELD.counter, label: COPY.counter },
  { field: PRICE_FIELD.didiFood, label: COPY.didi },
  { field: PRICE_FIELD.cost, label: COPY.cost },
]

interface SimplePriceFieldsProps {
  form: ProductFormApi
  variantId: string
  hasPlaceholderDidiPrice: boolean
}

// A product without options (Papas, Bebidas): three labelled fields instead of the matrix.
export function SimplePriceFields({
  form,
  variantId,
  hasPlaceholderDidiPrice,
}: SimplePriceFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      {hasPlaceholderDidiPrice ? <DidiPlaceholderAlert count={SINGLE_PRICE} /> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        {FIELDS.map(({ field, label }) => (
          <Field key={field}>
            <FieldLabel htmlFor={`${ID_PREFIX}${field}`}>{label}</FieldLabel>
            <MoneyCell
              form={form}
              variantId={variantId}
              field={field}
              label={label}
              id={`${ID_PREFIX}${field}`}
            />
          </Field>
        ))}
      </div>
    </div>
  )
}
