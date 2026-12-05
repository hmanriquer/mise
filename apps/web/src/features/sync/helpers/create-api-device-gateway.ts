import {
  CURRENT_DEVICE_PATH,
  claimDevicePath,
  claimDeviceResponseSchema,
  currentDeviceResponseSchema,
  DEVICE_ERROR,
  DEVICE_ID_QUERY_PARAM,
  DEVICES_PATH,
  deviceListResponseSchema,
  registerDeviceResponseSchema,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { HTTP_STATUS, readErrorCode } from "@/features/shared"
import {
  type ClaimDeviceResult,
  type CurrentDeviceResult,
  DEVICE_OUTCOME,
  type DeviceGateway,
  type RegisterDeviceResult,
} from "../types/gateways"

const NO_HTTP_ERRORS = { throwHttpErrors: false } as const

async function toRegisterResult(response: Response): Promise<RegisterDeviceResult> {
  if (response.status === HTTP_STATUS.conflict) {
    return { outcome: DEVICE_OUTCOME.codesExhausted }
  }
  const parsed = registerDeviceResponseSchema.safeParse(await response.json().catch(() => null))
  return response.status === HTTP_STATUS.created && parsed.success
    ? { outcome: DEVICE_OUTCOME.registered, device: parsed.data }
    : { outcome: DEVICE_OUTCOME.failed }
}

type MissingDeviceResult =
  | { outcome: typeof DEVICE_OUTCOME.notFound }
  | { outcome: typeof DEVICE_OUTCOME.revoked }
  | { outcome: typeof DEVICE_OUTCOME.failed }

// 404 and 403 device_revoked mean the same for /devices/me and a claim; null for any other answer.
async function toMissingDeviceResult(response: Response): Promise<MissingDeviceResult | null> {
  if (response.status === HTTP_STATUS.notFound) {
    return { outcome: DEVICE_OUTCOME.notFound }
  }
  if (response.status !== HTTP_STATUS.forbidden) {
    return null
  }
  const revoked = (await readErrorCode(response)) === DEVICE_ERROR.revoked
  return { outcome: revoked ? DEVICE_OUTCOME.revoked : DEVICE_OUTCOME.failed }
}

async function toCurrentResult(response: Response): Promise<CurrentDeviceResult> {
  const missing = await toMissingDeviceResult(response)
  if (missing !== null) {
    return missing
  }
  const parsed = currentDeviceResponseSchema.safeParse(await response.json().catch(() => null))
  return response.ok && parsed.success
    ? { outcome: DEVICE_OUTCOME.found, maxFolioSeqToday: parsed.data.maxFolioSeqToday }
    : { outcome: DEVICE_OUTCOME.failed }
}

async function toClaimResult(response: Response): Promise<ClaimDeviceResult> {
  const missing = await toMissingDeviceResult(response)
  if (missing !== null) {
    return missing
  }
  const parsed = claimDeviceResponseSchema.safeParse(await response.json().catch(() => null))
  return response.ok && parsed.success
    ? { outcome: DEVICE_OUTCOME.claimed, device: parsed.data }
    : { outcome: DEVICE_OUTCOME.failed }
}

export function createApiDeviceGateway(api: KyInstance): DeviceGateway {
  return {
    async register(label) {
      try {
        return await toRegisterResult(
          await api.post(DEVICES_PATH, { json: { label }, ...NO_HTTP_ERRORS }),
        )
      } catch {
        return { outcome: DEVICE_OUTCOME.failed }
      }
    },
    async current(deviceId) {
      try {
        return await toCurrentResult(
          await api.get(CURRENT_DEVICE_PATH, {
            searchParams: { [DEVICE_ID_QUERY_PARAM]: deviceId },
            ...NO_HTTP_ERRORS,
          }),
        )
      } catch {
        return { outcome: DEVICE_OUTCOME.failed }
      }
    },
    async claim(deviceId) {
      try {
        return await toClaimResult(await api.post(claimDevicePath(deviceId), NO_HTTP_ERRORS))
      } catch {
        return { outcome: DEVICE_OUTCOME.failed }
      }
    },
    async list() {
      return deviceListResponseSchema.parse(await api.get(DEVICES_PATH).json()).devices
    },
  }
}
