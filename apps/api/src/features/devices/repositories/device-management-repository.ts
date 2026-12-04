import type { DeviceSummary } from "@workspace/contracts"
import { and, asc, type Database, device, eq, isNull } from "@workspace/db"
import { type AuditLogRow, insertAuditLogAfterChange } from "../../shared"

const SUMMARY_COLUMNS = {
  id: device.id,
  code: device.code,
  label: device.label,
  createdAt: device.createdAt,
  lastSeenAt: device.lastSeenAt,
  revokedAt: device.revokedAt,
}

function activeDevice(id: string) {
  return and(eq(device.id, id), isNull(device.revokedAt))
}

// Both changes only touch an active device, and their audit entry lands only if they did.
export function createDeviceManagementRepository(db: Database) {
  return {
    list(): Promise<DeviceSummary[]> {
      return db
        .select(SUMMARY_COLUMNS)
        .from(device)
        .orderBy(asc(device.createdAt), asc(device.code))
    },

    async find(id: string): Promise<DeviceSummary | undefined> {
      const [row] = await db.select(SUMMARY_COLUMNS).from(device).where(eq(device.id, id))
      return row
    },

    async renameWithAudit(
      id: string,
      label: string,
      audit: AuditLogRow,
    ): Promise<DeviceSummary | undefined> {
      const [renamed] = await db.batch([
        db.update(device).set({ label }).where(activeDevice(id)).returning(SUMMARY_COLUMNS),
        insertAuditLogAfterChange(db, audit),
      ])
      return renamed[0]
    },

    async revokeWithAudit(
      id: string,
      revokedAt: number,
      audit: AuditLogRow,
    ): Promise<DeviceSummary | undefined> {
      const [revoked] = await db.batch([
        db.update(device).set({ revokedAt }).where(activeDevice(id)).returning(SUMMARY_COLUMNS),
        insertAuditLogAfterChange(db, audit),
      ])
      return revoked[0]
    },
  }
}

export type DeviceManagementRepository = ReturnType<typeof createDeviceManagementRepository>
