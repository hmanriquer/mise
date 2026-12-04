import type { Channel } from "@workspace/contracts"
import type { SyncState } from "../types/sync-state"
import { folioKey } from "./folio-key"

export type SyncStateRows = {
  devices: { id: string; code: string; revokedAt: number | null }[]
  orders: { id: string; payloadHash: string; voidedAt: number | null }[]
  folioOrders: { id: string; deviceId: string; businessDate: string; folioSeq: number }[]
  voids: { id: string; payloadHash: string }[]
  expenses: { id: string; payloadHash: string }[]
  prices: { variantId: string; channel: Channel | null; priceCents: number | null }[]
}

function pricesByVariant(rows: SyncStateRows["prices"]): SyncState["pricesByVariant"] {
  const byVariant: SyncState["pricesByVariant"] = new Map()
  for (const row of rows) {
    const prices = byVariant.get(row.variantId) ?? new Map<Channel, number>()
    if (row.channel !== null && row.priceCents !== null) {
      prices.set(row.channel, row.priceCents)
    }
    byVariant.set(row.variantId, prices)
  }
  return byVariant
}

export function toSyncState(rows: SyncStateRows): SyncState {
  return {
    devices: new Map(
      rows.devices.map((row) => [row.id, { code: row.code, revoked: row.revokedAt !== null }]),
    ),
    orders: new Map(
      rows.orders.map((row) => [
        row.id,
        { payloadHash: row.payloadHash, voided: row.voidedAt !== null },
      ]),
    ),
    orderIdsByFolio: new Map(rows.folioOrders.map((row) => [folioKey(row), row.id])),
    voidHashes: new Map(rows.voids.map((row) => [row.id, row.payloadHash])),
    expenseHashes: new Map(rows.expenses.map((row) => [row.id, row.payloadHash])),
    pricesByVariant: pricesByVariant(rows.prices),
  }
}
