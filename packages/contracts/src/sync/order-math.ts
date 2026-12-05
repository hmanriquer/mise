import type { OrderItemSnapshot } from "./sync-event-schemas"

type PricedLine = Pick<OrderItemSnapshot, "quantity" | "unitPriceCents">
type CostedLine = Pick<OrderItemSnapshot, "quantity" | "unitCostCents">

export function lineTotalCents(line: PricedLine): number {
  return line.unitPriceCents * line.quantity
}

export function orderTotalCents(lines: readonly PricedLine[]): number {
  return lines.reduce((total, line) => total + lineTotalCents(line), 0)
}

// Only lines with a known cost count; null when none has one (unknown, not zero).
export function estimatedCostCents(lines: readonly CostedLine[]): number | null {
  const costed = lines.filter((line) => line.unitCostCents !== null)
  if (costed.length === 0) {
    return null
  }
  return costed.reduce((total, line) => total + (line.unitCostCents ?? 0) * line.quantity, 0)
}

export function changeCents(cashReceivedCents: number, totalCents: number): number {
  return cashReceivedCents - totalCents
}
