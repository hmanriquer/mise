import type { EnumValue, SyncEvent, SyncEventResult } from "@workspace/contracts"
import type { DeviceRecord } from "./device-state"

export const SYNC_SEND_OUTCOME = {
  delivered: "delivered",
  sessionExpired: "session_expired",
  deviceRevoked: "device_revoked",
  // No answer, a timeout or a server error: worth trying again later.
  failed: "failed",
} as const

export type SyncSendResult =
  | { outcome: typeof SYNC_SEND_OUTCOME.delivered; results: SyncEventResult[] }
  | { outcome: typeof SYNC_SEND_OUTCOME.sessionExpired }
  | { outcome: typeof SYNC_SEND_OUTCOME.deviceRevoked }
  | { outcome: typeof SYNC_SEND_OUTCOME.failed }

export interface SyncGateway {
  send(events: SyncEvent[]): Promise<SyncSendResult>
}

export const DEVICE_OUTCOME = {
  registered: "registered",
  found: "found",
  notFound: "not_found",
  revoked: "revoked",
  codesExhausted: "codes_exhausted",
  failed: "failed",
} as const

export type DeviceOutcome = EnumValue<typeof DEVICE_OUTCOME>

export type RegisterDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.registered; device: Pick<DeviceRecord, "id" | "code"> }
  | { outcome: typeof DEVICE_OUTCOME.codesExhausted }
  | { outcome: typeof DEVICE_OUTCOME.failed }

export type CurrentDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.found; maxFolioSeqToday: number }
  | { outcome: typeof DEVICE_OUTCOME.notFound }
  | { outcome: typeof DEVICE_OUTCOME.revoked }
  | { outcome: typeof DEVICE_OUTCOME.failed }

export interface DeviceGateway {
  register(label: string): Promise<RegisterDeviceResult>
  current(deviceId: string): Promise<CurrentDeviceResult>
}
