import { z } from "zod"
import { SHORT_TEXT_MAX_LENGTH } from "../sync/sync-constants"

export const DEVICES_PATH = "/devices"
export const CURRENT_DEVICE_PATH = "/devices/me"
export const DEVICE_ID_QUERY_PARAM = "deviceId"

const NOT_BLANK = /\S/
const DEVICE_CODE_PATTERN = /^[A-Z]$/

export const DEVICE_ERROR = {
  notFound: "device_not_found",
  // A revoked device gets 403 on every device and sync call, so it keeps its outbox.
  revoked: "device_revoked",
  codesExhausted: "device_codes_exhausted",
} as const

export const deviceCodeSchema = z.string().regex(DEVICE_CODE_PATTERN)

export const registerDeviceRequestSchema = z.object({
  label: z.string().regex(NOT_BLANK).max(SHORT_TEXT_MAX_LENGTH),
})

export type RegisterDeviceRequest = z.infer<typeof registerDeviceRequestSchema>

export const registerDeviceResponseSchema = z.object({ id: z.string(), code: deviceCodeSchema })

export type RegisterDeviceResponse = z.infer<typeof registerDeviceResponseSchema>

export const currentDeviceQuerySchema = z.object({
  [DEVICE_ID_QUERY_PARAM]: z.string().min(1).max(SHORT_TEXT_MAX_LENGTH),
})

// The client starts its next folio at max(local, maxFolioSeqToday) + 1.
export const currentDeviceResponseSchema = z.object({
  code: deviceCodeSchema,
  maxFolioSeqToday: z.number().int().nonnegative(),
})

export type CurrentDeviceResponse = z.infer<typeof currentDeviceResponseSchema>
