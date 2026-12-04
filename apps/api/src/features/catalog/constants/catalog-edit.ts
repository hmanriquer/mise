// Audit entries of price and cost changes name the variant they touched.
export const VARIANT_ENTITY_TYPE = "variant"

// The seed joins a matrix variant's value names the same way: "Coreana · Queso".
export const VARIANT_LABEL_SEPARATOR = " · "

// Two saves in the same millisecond still get distinct edit times, so the ETag always moves.
export const EDIT_TIME_STEP_MS = 1

// Each save of a category, product or variant moves its optimistic version by one.
export const VERSION_STEP = 1

export const EDIT_OUTCOME = {
  saved: "saved",
  notFound: "not_found",
  stale: "stale",
} as const
