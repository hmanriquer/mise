// Under `${API_PATH_PREFIX}${API_VERSION_PREFIX}`.
export const CATALOG_PATH = "/catalog"

// Catalog edits (online only). `:id` is the edited row's id.
export const CATALOG_ID_PARAM = "id"
export const CATEGORIES_PATH = "/categories"
export const CATEGORY_PATH = "/categories/:id"
export const CATEGORY_ARCHIVE_PATH = "/categories/:id/archive"
export const PRODUCTS_PATH = "/products"
export const PRODUCT_PATH = "/products/:id"
export const PRODUCT_ARCHIVE_PATH = "/products/:id/archive"
export const PRODUCT_OPTION_GROUPS_PATH = "/products/:id/option-groups"
export const PRODUCT_VARIANTS_PATH = "/products/:id/variants"
export const PRODUCT_VARIANTS_GENERATE_PATH = "/products/:id/variants/generate"
export const OPTION_GROUP_PATH = "/option-groups/:id"
export const OPTION_GROUP_ARCHIVE_PATH = "/option-groups/:id/archive"
export const OPTION_GROUP_VALUES_PATH = "/option-groups/:id/values"
export const OPTION_VALUE_PATH = "/option-values/:id"
export const OPTION_VALUE_ARCHIVE_PATH = "/option-values/:id/archive"
export const VARIANT_PRICES_PATH = "/variants/:id/prices"
export const VARIANT_COST_PATH = "/variants/:id/cost"

const ID_PLACEHOLDER = `:${CATALOG_ID_PARAM}`

// Fills a path above with the edited row's id, e.g. `/variants/abc/prices`.
export function toCatalogEditPath(path: string, id: string): string {
  return path.replace(ID_PLACEHOLDER, encodeURIComponent(id))
}
