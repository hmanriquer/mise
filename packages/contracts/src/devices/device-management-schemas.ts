import { z } from "zod"
import {
  currentDeviceResponseSchema,
  DEVICES_PATH,
  deviceCodeSchema,
  registerDeviceRequestSchema,
} from "./device-schemas"

const PATH_SEPARATOR = "/"
const REVOKE_SEGMENT = "revoke"
const CLAIM_SEGMENT = "claim"

export const DEVICE_ID_PARAM = "id"

type DevicePath<Id extends string> = `${typeof DEVICES_PATH}${typeof PATH_SEPARATOR}${Id}`

// `/devices/{id}`. The API mounts it with `:id`; the literal type lets Hono type the param.
export function devicePath<Id extends string>(deviceId: Id): DevicePath<Id> {
  return `${DEVICES_PATH}${PATH_SEPARATOR}${deviceId}`
}

export function revokeDevicePath<Id extends string>(
  deviceId: Id,
): `${DevicePath<Id>}${typeof PATH_SEPARATOR}${typeof REVOKE_SEGMENT}` {
  return `${devicePath(deviceId)}${PATH_SEPARATOR}${REVOKE_SEGMENT}`
}

// A browser that lost its storage takes back an active device's letter and folios.
export function claimDevicePath<Id extends string>(
  deviceId: Id,
): `${DevicePath<Id>}${typeof PATH_SEPARATOR}${typeof CLAIM_SEGMENT}` {
  return `${devicePath(deviceId)}${PATH_SEPARATOR}${CLAIM_SEGMENT}`
}

const epochMsSchema = z.number().int().nonnegative()

export const deviceSummarySchema = z.object({
  id: z.string().min(1),
  code: deviceCodeSchema,
  label: z.string(),
  createdAt: epochMsSchema,
  // Last online start; NULL before the first one.
  lastSeenAt: epochMsSchema.nullable(),
  // A revoked device gets 403 on sync and must register again; its letter is free again.
  revokedAt: epochMsSchema.nullable(),
})

export type DeviceSummary = z.infer<typeof deviceSummarySchema>

export const deviceListResponseSchema = z.object({ devices: z.array(deviceSummarySchema) })

export type DeviceListResponse = z.infer<typeof deviceListResponseSchema>

export const updateDeviceRequestSchema = registerDeviceRequestSchema

export type UpdateDeviceRequest = z.infer<typeof updateDeviceRequestSchema>

// The claiming browser stores this as its own device and starts at maxFolioSeqToday + 1.
export const claimDeviceResponseSchema = currentDeviceResponseSchema.extend({
  id: z.string().min(1),
  label: z.string().min(1),
})

export type ClaimDeviceResponse = z.infer<typeof claimDeviceResponseSchema>
