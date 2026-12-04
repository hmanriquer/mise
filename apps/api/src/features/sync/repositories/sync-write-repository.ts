import {
  and,
  auditLog,
  type Database,
  eq,
  expense,
  getTableColumns,
  inArray,
  isNull,
  order,
  orderItem,
  orderVoid,
  type SQLiteTable,
  sql,
} from "@workspace/db"
import { chunkRows } from "../helpers/chunk-rows"
import type { SyncWritePlan } from "../types/sync-rows"

function columnCount(table: SQLiteTable): number {
  return Object.keys(getTableColumns(table)).length
}

export function createSyncWriteRepository(db: Database) {
  // ON CONFLICT DO NOTHING keeps a retry that races another request from failing the batch.
  function insertAll<T extends SQLiteTable>(table: T, rows: T["$inferInsert"][]) {
    return chunkRows(rows, columnCount(table)).map((chunk) =>
      db.insert(table).values(chunk).onConflictDoNothing(),
    )
  }

  // Copies each new order_void onto its order in one statement, after the inserts, so a
  // void and its order may arrive in the same batch.
  function applyVoids(orderIds: string[]) {
    const voidOf = (column: typeof orderVoid.voidedAt | typeof orderVoid.reason) =>
      sql`(SELECT ${column} FROM ${orderVoid} WHERE ${eq(orderVoid.orderId, order.id)})`
    return db
      .update(order)
      .set({ voidedAt: voidOf(orderVoid.voidedAt), voidReason: voidOf(orderVoid.reason) })
      .where(and(inArray(order.id, orderIds), isNull(order.voidedAt)))
  }

  return {
    // Every write of a sync in one db.batch(): all of it lands, or none of it.
    async write(plan: SyncWritePlan): Promise<void> {
      const voidedOrderIds = plan.orderVoids.map((row) => row.orderId)
      const statements = [
        ...insertAll(order, plan.orders),
        ...insertAll(orderItem, plan.orderItems),
        ...insertAll(expense, plan.expenses),
        ...insertAll(orderVoid, plan.orderVoids),
        ...(voidedOrderIds.length > 0 ? [applyVoids(voidedOrderIds)] : []),
        ...insertAll(auditLog, plan.auditLogs),
      ]
      const [first, ...rest] = statements
      if (first) {
        await db.batch([first, ...rest])
      }
    },
  }
}

export type SyncWriteRepository = ReturnType<typeof createSyncWriteRepository>
