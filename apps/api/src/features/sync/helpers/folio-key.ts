import type { OrderCreatedEvent } from "@workspace/contracts"

type FolioParts = Pick<OrderCreatedEvent, "deviceId" | "businessDate" | "folioSeq">

// One key per (device, business date, folio seq), the order table's unique folio index.
export function folioKey({ deviceId, businessDate, folioSeq }: FolioParts): string {
  return JSON.stringify([deviceId, businessDate, folioSeq])
}
