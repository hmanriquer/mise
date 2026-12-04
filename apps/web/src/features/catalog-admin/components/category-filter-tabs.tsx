import type { CatalogEditorCategory } from "@workspace/contracts"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { ALL_CATEGORIES_TAB } from "../constants/catalog-admin-settings"
import { CATALOG_ADMIN_COPY } from "../constants/copy"

interface CategoryFilterTabsProps {
  categories: readonly Pick<CatalogEditorCategory, "id" | "name">[]
  value: string
  onValueChange: (value: string) => void
}

// Todas plus one tab per category, as in Vender.
export function CategoryFilterTabs({ categories, value, onValueChange }: CategoryFilterTabsProps) {
  return (
    <Tabs value={value} onValueChange={(next) => onValueChange(String(next))}>
      <TabsList aria-label={CATALOG_ADMIN_COPY.categoriesLabel} className="min-h-11 w-full">
        <TabsTrigger value={ALL_CATEGORIES_TAB} className="min-h-10">
          {CATALOG_ADMIN_COPY.allCategories}
        </TabsTrigger>
        {categories.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className="min-h-10">
            {category.name}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
