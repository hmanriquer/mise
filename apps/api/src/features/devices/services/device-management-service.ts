import { AUDIT_ACTION, type AuditAction, type DeviceSummary } from "@workspace/contracts"
import { type AuditDetails, buildAuditLogRow, type Clock, type IdGenerator } from "../../shared"
import { DEVICE_ENTITY_TYPE } from "../constants/device-settings"
import type { DeviceManagementRepository } from "../repositories/device-management-repository"
import { DEVICE_OUTCOME } from "./device-service"

export type ManagedDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.found; device: DeviceSummary }
  | { outcome: typeof DEVICE_OUTCOME.notFound }
  | { outcome: typeof DEVICE_OUTCOME.revoked }

type DeviceManagementDependencies = {
  devices: DeviceManagementRepository
  clock: Clock
  idGenerator: IdGenerator
}

function foundOrMissing(device: DeviceSummary | undefined): ManagedDeviceResult {
  return device ? { outcome: DEVICE_OUTCOME.found, device } : { outcome: DEVICE_OUTCOME.notFound }
}

export function createDeviceManagementService({
  devices,
  clock,
  idGenerator,
}: DeviceManagementDependencies) {
  function auditRow(action: AuditAction, deviceId: string, details: AuditDetails) {
    return buildAuditLogRow(
      { action, entityType: DEVICE_ENTITY_TYPE, entityId: deviceId, details },
      { id: idGenerator.next(), occurredAt: clock.now() },
    )
  }

  return {
    list(): Promise<DeviceSummary[]> {
      return devices.list()
    },

    async rename(id: string, label: string): Promise<ManagedDeviceResult> {
      const current = await devices.find(id)
      if (!current) {
        return { outcome: DEVICE_OUTCOME.notFound }
      }
      if (current.revokedAt !== null) {
        return { outcome: DEVICE_OUTCOME.revoked }
      }
      if (current.label === label) {
        return foundOrMissing(current)
      }
      const audit = auditRow(AUDIT_ACTION.deviceUpdated, id, {
        previousLabel: current.label,
        label,
      })
      const renamed = await devices.renameWithAudit(id, label, audit)
      // Undefined only when a revoke landed between the read and the write.
      return renamed ? foundOrMissing(renamed) : { outcome: DEVICE_OUTCOME.revoked }
    },

    // Idempotent: revoking a revoked device returns it unchanged and audits nothing.
    async revoke(id: string): Promise<ManagedDeviceResult> {
      const current = await devices.find(id)
      if (!current || current.revokedAt !== null) {
        return foundOrMissing(current)
      }
      const audit = auditRow(AUDIT_ACTION.deviceRevoked, id, { code: current.code })
      const revoked = await devices.revokeWithAudit(id, clock.now(), audit)
      // Undefined only when a concurrent revoke won; return the device as it stands.
      return foundOrMissing(revoked ?? (await devices.find(id)))
    },
  }
}

export type DeviceManagementService = ReturnType<typeof createDeviceManagementService>
