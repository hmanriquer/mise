import {
  type CatalogEditorCategory,
  type CreateCategoryRequest,
  catalogNameSchema,
} from "@workspace/contracts"
import { z } from "zod"
import { CATALOG_ADMIN_COPY } from "../constants/copy"
import { nextSortOrder } from "./next-sort-order"

type ExistingCategory = Pick<CatalogEditorCategory, "name" | "sortOrder">

const COPY = CATALOG_ADMIN_COPY.newCategoryForm
const NAME_LOCALE = "es-MX"
const MIN_NAME_LENGTH = 1

function toComparableName(name: string): string {
  return name.trim().toLocaleLowerCase(NAME_LOCALE)
}

// Two tabs with the same name in Vender could not be told apart, so a taken name is refused.
export function toNewCategoryFormSchema(categories: readonly ExistingCategory[]) {
  const taken = new Set(categories.map((category) => toComparableName(category.name)))
  return z.object({
    name: z
      .string()
      .trim()
      .min(MIN_NAME_LENGTH, COPY.nameRequired)
      .pipe(catalogNameSchema)
      .refine((name) => !taken.has(toComparableName(name)), COPY.nameTaken),
  })
}

export type NewCategoryFormValues = z.input<ReturnType<typeof toNewCategoryFormSchema>>

// A new category goes after the last one, in the editor and in Vender.
export function toCreateCategoryRequest(
  categories: readonly ExistingCategory[],
  values: NewCategoryFormValues,
): CreateCategoryRequest {
  return { name: values.name.trim(), sortOrder: nextSortOrder(categories) }
}
