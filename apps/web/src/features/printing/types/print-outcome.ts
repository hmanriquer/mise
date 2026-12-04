import type { EnumValue } from "@workspace/contracts"

// What printOrderTickets resolves to. It never rejects: "failed" means the retry toast is up.
export const PRINT_OUTCOME = {
  printed: "printed",
  failed: "failed",
} as const

export type PrintOutcome = EnumValue<typeof PRINT_OUTCOME>
