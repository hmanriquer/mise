import {
  CURRENT_DEVICE_PATH,
  currentDeviceResponseSchema,
  DEVICE_ERROR,
  DEVICE_ID_QUERY_PARAM,
  DEVICES_PATH,
  registerDeviceResponseSchema,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { HTTP_STATUS, readErrorCode } from "@/features/shared"
import {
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

async function toCurrentResult(response: Response): Promise<CurrentDeviceResult> {
  if (response.status === HTTP_STATUS.notFound) {
    return { outcome: DEVICE_OUTCOME.notFound }
  }
  if (response.status === HTTP_STATUS.forbidden) {
    const revoked = (await readErrorCode(response)) === DEVICE_ERROR.revoked
    return { outcome: revoked ? DEVICE_OUTCOME.revoked : DEVICE_OUTCOME.failed }
  }
  const parsed = currentDeviceResponseSchema.safeParse(await response.json().catch(() => null))
  return response.ok && parsed.success
    ? { outcome: DEVICE_OUTCOME.found, maxFolioSeqToday: parsed.data.maxFolioSeqToday }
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
  }
}
