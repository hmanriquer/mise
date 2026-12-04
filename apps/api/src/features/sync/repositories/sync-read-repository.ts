import {
  and,
  type Database,
  device,
  eq,
  expense,
  inArray,
  order,
  orderVoid,
  variant,
  variantPrice,
} from "@workspace/db"
import { toSyncState } from "../helpers/to-sync-state"
import type { SyncState, SyncStateKeys } from "../types/sync-state"

export function createSyncReadRepository(db: Database) {
  return {
    // Every read of a sync in one round trip. The folio query over-fetches on purpose
    // (IN per column) and the exact match happens in memory, to stay within D1's bound
    // parameter limit. The whole price list is small (28 variants) and also feeds
    // the unknown-variant check.
    async loadState(keys: SyncStateKeys): Promise<SyncState> {
      const [devices, orders, folioOrders, voids, expenses, prices] = await db.batch([
        db
          .select({ id: device.id, code: device.code, revokedAt: device.revokedAt })
          .from(device)
          .where(inArray(device.id, keys.deviceIds)),
        db
          .select({ id: order.id, payloadHash: order.payloadHash, voidedAt: order.voidedAt })
          .from(order)
          .where(inArray(order.id, keys.orderIds)),
        db
          .select({
            id: order.id,
            deviceId: order.deviceId,
            businessDate: order.businessDate,
            folioSeq: order.folioSeq,
          })
          .from(order)
          .where(
            and(
              inArray(order.deviceId, keys.deviceIds),
              inArray(order.businessDate, keys.folioBusinessDates),
              inArray(order.folioSeq, keys.folioSeqs),
            ),
          ),
        db
          .select({ id: orderVoid.id, payloadHash: orderVoid.payloadHash })
          .from(orderVoid)
          .where(inArray(orderVoid.id, keys.voidIds)),
        db
          .select({ id: expense.id, payloadHash: expense.payloadHash })
          .from(expense)
          .where(inArray(expense.id, keys.expenseIds)),
        db
          .select({
            variantId: variant.id,
            channel: variantPrice.channel,
            priceCents: variantPrice.priceCents,
          })
          .from(variant)
          .leftJoin(variantPrice, eq(variantPrice.variantId, variant.id)),
      ])
      return toSyncState({ devices, orders, folioOrders, voids, expenses, prices })
    },
  }
}

export type SyncReadRepository = ReturnType<typeof createSyncReadRepository>
