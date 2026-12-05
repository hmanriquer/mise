export const EDIT_OUTCOME = {
  saved: "saved",
  // 409: another device saved first. The editor reloads the latest version.
  conflict: "conflict",
} as const

export type EditResult<Value> =
  | { outcome: typeof EDIT_OUTCOME.saved; value: Value }
  | { outcome: typeof EDIT_OUTCOME.conflict }

export type EditOutcome = (typeof EDIT_OUTCOME)[keyof typeof EDIT_OUTCOME]
