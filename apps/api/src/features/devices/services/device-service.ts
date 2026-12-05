import {
  AUDIT_ACTION,
  type AuditAction,
  type ClaimDeviceResponse,
  type RegisterDeviceRequest,
  toBusinessDate,
} from "@workspace/contracts"
import { buildAuditLogRow, type Clock, type IdGenerator } from "../../shared"
import { DEVICE_ENTITY_TYPE, NO_FOLIO_SEQ } from "../constants/device-settings"
import { nextFreeDeviceCode } from "../helpers/next-free-device-code"
import type { DeviceRepository } from "../repositories/device-repository"

export const DEVICE_OUTCOME = {
  registered: "registered",
  claimed: "claimed",
  codesExhausted: "codes_exhausted",
  found: "found",
  notFound: "not_found",
  revoked: "revoked",
} as const

export type RegisterDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.registered; id: string; code: string }
  | { outcome: typeof DEVICE_OUTCOME.codesExhausted }

export type CurrentDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.found; code: string; maxFolioSeqToday: number }
  | { outcome: typeof DEVICE_OUTCOME.notFound }
  | { outcome: typeof DEVICE_OUTCOME.revoked }

export type ClaimDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.claimed; device: ClaimDeviceResponse }
  | { outcome: typeof DEVICE_OUTCOME.notFound }
  | { outcome: typeof DEVICE_OUTCOME.revoked }

type DeviceServiceDependencies = {
  devices: DeviceRepository
  clock: Clock
  idGenerator: IdGenerator
}

export function createDeviceService({ devices, clock, idGenerator }: DeviceServiceDependencies) {
  function auditRow(action: AuditAction, deviceId: string, code: string, occurredAt: number) {
    return buildAuditLogRow(
      { action, entityType: DEVICE_ENTITY_TYPE, entityId: deviceId, details: { code } },
      { id: idGenerator.next(), occurredAt },
    )
  }

  return {
    async register(request: RegisterDeviceRequest): Promise<RegisterDeviceResult> {
      const code = nextFreeDeviceCode(await devices.activeCodes())
      if (code === null) {
        return { outcome: DEVICE_OUTCOME.codesExhausted }
      }
      const id = idGenerator.next()
      const now = clock.now()
      const audit = auditRow(AUDIT_ACTION.deviceRegistered, id, code, now)
      await devices.insertWithAudit({ id, code, label: request.label, createdAt: now }, audit)
      return { outcome: DEVICE_OUTCOME.registered, id, code }
    },

    // Called on every online start, so the client can reconcile its folio sequence.
    async current(deviceId: string): Promise<CurrentDeviceResult> {
      const found = await devices.findById(deviceId)
      if (!found) {
        return { outcome: DEVICE_OUTCOME.notFound }
      }
      if (found.revokedAt !== null) {
        return { outcome: DEVICE_OUTCOME.revoked }
      }
      const now = clock.now()
      const maxFolioSeq = await devices.maxFolioSeq(deviceId, toBusinessDate(now))
      await devices.markSeen(deviceId, now)
      return {
        outcome: DEVICE_OUTCOME.found,
        code: found.code,
        maxFolioSeqToday: maxFolioSeq ?? NO_FOLIO_SEQ,
      }
    },

    // A browser that lost its storage takes back this device: same letter, folios after today's.
    // The owner is warned that the device it was must no longer be in use.
    async claim(deviceId: string): Promise<ClaimDeviceResult> {
      const found = await devices.findById(deviceId)
      if (!found) {
        return { outcome: DEVICE_OUTCOME.notFound }
      }
      if (found.revokedAt !== null) {
        return { outcome: DEVICE_OUTCOME.revoked }
      }
      const now = clock.now()
      const maxFolioSeq = await devices.maxFolioSeq(deviceId, toBusinessDate(now))
      const audit = auditRow(AUDIT_ACTION.deviceReclaimed, deviceId, found.code, now)
      if (!(await devices.claimWithAudit(deviceId, now, audit))) {
        // A revoke landed between the read and the write.
        return { outcome: DEVICE_OUTCOME.revoked }
      }
      return {
        outcome: DEVICE_OUTCOME.claimed,
        device: {
          id: deviceId,
          code: found.code,
          label: found.label,
          maxFolioSeqToday: maxFolioSeq ?? NO_FOLIO_SEQ,
        },
      }
    },
  }
}

export type DeviceService = ReturnType<typeof createDeviceService>
