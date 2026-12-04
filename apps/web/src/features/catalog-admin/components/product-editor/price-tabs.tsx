import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { PRICE_FIELD } from "../../constants/catalog-admin-settings"
import { CATALOG_ADMIN_COPY } from "../../constants/copy"
import type { MultiVariantGrid } from "../../types/price-grid"
import type { PriceField } from "../../types/product-form"
import { DidiPlaceholderAlert } from "./didi-placeholder-alert"
import { MoneyCell } from "./money-cell"
import { PriceGridView } from "./price-grid-view"
import type { ProductFormApi } from "./use-product-form"

const COPY = CATALOG_ADMIN_COPY.editor.priceTabs
const NONE = 0

const TABS: readonly { field: PriceField; label: string }[] = [
  { field: PRICE_FIELD.counter, label: COPY.counter },
  { field: PRICE_FIELD.didiFood, label: COPY.didi },
  { field: PRICE_FIELD.cost, label: COPY.cost },
]

interface PriceTabsProps {
  form: ProductFormApi
  grid: MultiVariantGrid
  placeholderCount: number
}

// Mostrador / DiDi Food / Costo estimado, each a grid over every variant: one save sends all.
export function PriceTabs({ form, grid, placeholderCount }: PriceTabsProps) {
  return (
    <Tabs
      defaultValue={PRICE_FIELD.counter}
      className="gap-3"
      onValueChange={(value) => {
        if (value === PRICE_FIELD.didiFood) {
          form.setFieldValue("confirmDidiPrices", true)
        }
      }}
    >
      <TabsList className="min-h-11 w-full">
        {TABS.map((tab) => (
          <TabsTrigger key={tab.field} value={tab.field} className="min-h-10 flex-1">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((tab) => (
        <TabsContent key={tab.field} value={tab.field} className="flex flex-col gap-3">
          {tab.field === PRICE_FIELD.didiFood && placeholderCount > NONE ? (
            <DidiPlaceholderAlert count={placeholderCount} />
          ) : null}
          <PriceGridView
            grid={grid}
            tabLabel={tab.label}
            renderCell={(variantId, label) => (
              <MoneyCell form={form} variantId={variantId} field={tab.field} label={label} />
            )}
          />
        </TabsContent>
      ))}
    </Tabs>
  )
}
