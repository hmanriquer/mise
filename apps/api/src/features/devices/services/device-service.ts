import { AUDIT_ACTION, type RegisterDeviceRequest, toBusinessDate } from "@workspace/contracts"
import { buildAuditLogRow, type Clock, type IdGenerator } from "../../shared"
import { DEVICE_ENTITY_TYPE, NO_FOLIO_SEQ } from "../constants/device-settings"
import { nextFreeDeviceCode } from "../helpers/next-free-device-code"
import type { DeviceRepository } from "../repositories/device-repository"

export const DEVICE_OUTCOME = {
  registered: "registered",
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

type DeviceServiceDependencies = {
  devices: DeviceRepository
  clock: Clock
  idGenerator: IdGenerator
}

export function createDeviceService({ devices, clock, idGenerator }: DeviceServiceDependencies) {
  return {
    async register(request: RegisterDeviceRequest): Promise<RegisterDeviceResult> {
      const code = nextFreeDeviceCode(await devices.activeCodes())
      if (code === null) {
        return { outcome: DEVICE_OUTCOME.codesExhausted }
      }
      const id = idGenerator.next()
      const now = clock.now()
      const audit = buildAuditLogRow(
        {
          action: AUDIT_ACTION.deviceRegistered,
          entityType: DEVICE_ENTITY_TYPE,
          entityId: id,
          details: { code },
        },
        { id: idGenerator.next(), occurredAt: now },
      )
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
  }
}

export type DeviceService = ReturnType<typeof createDeviceService>
