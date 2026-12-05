import { and, auditLog, type Database, device, eq, isNull, max, order } from "@workspace/db"
import { type AuditLogRow, insertAuditLogAfterChange } from "../../shared"

export type DeviceRow = typeof device.$inferInsert

export function createDeviceRepository(db: Database) {
  return {
    async activeCodes(): Promise<string[]> {
      const rows = await db
        .select({ code: device.code })
        .from(device)
        .where(isNull(device.revokedAt))
      return rows.map((row) => row.code)
    },

    // One batch, so a device never exists without its audit entry.
    async insertWithAudit(row: DeviceRow, audit: AuditLogRow): Promise<void> {
      await db.batch([db.insert(device).values(row), db.insert(auditLog).values(audit)])
    },

    async findById(id: string) {
      const [row] = await db
        .select({ code: device.code, label: device.label, revokedAt: device.revokedAt })
        .from(device)
        .where(eq(device.id, id))
      return row
    },

    async maxFolioSeq(deviceId: string, businessDate: string): Promise<number | null> {
      const [row] = await db
        .select({ maxFolioSeq: max(order.folioSeq) })
        .from(order)
        .where(and(eq(order.deviceId, deviceId), eq(order.businessDate, businessDate)))
      return row?.maxFolioSeq ?? null
    },

    // Only an active device can be claimed; its audit entry lands only if it still was.
    async claimWithAudit(id: string, seenAt: number, audit: AuditLogRow): Promise<boolean> {
      const [claimed] = await db.batch([
        db
          .update(device)
          .set({ lastSeenAt: seenAt })
          .where(and(eq(device.id, id), isNull(device.revokedAt)))
          .returning({ id: device.id }),
        insertAuditLogAfterChange(db, audit),
      ])
      return claimed.length > 0
    },

    async markSeen(id: string, seenAt: number): Promise<void> {
      await db.update(device).set({ lastSeenAt: seenAt }).where(eq(device.id, id))
    },
  }
}

export type DeviceRepository = ReturnType<typeof createDeviceRepository>
