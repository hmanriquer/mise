import type { Channel } from "@workspace/contracts"

export type KnownDevice = { code: string; revoked: boolean }

export type KnownOrder = { payloadHash: string; voided: boolean }

// What the batch needs to know about stored data, loaded once and then updated as each
// event is accepted, so later events in the same batch see earlier ones.
export type SyncState = {
  devices: Map<string, KnownDevice>
  orders: Map<string, KnownOrder>
  orderIdsByFolio: Map<string, string>
  voidHashes: Map<string, string>
  expenseHashes: Map<string, string>
  // Every variant in the catalog, with its current price per channel.
  pricesByVariant: Map<string, Map<Channel, number>>
}

export type SyncStateKeys = {
  deviceIds: string[]
  orderIds: string[]
  folioBusinessDates: string[]
  folioSeqs: number[]
  voidIds: string[]
  expenseIds: string[]
}
