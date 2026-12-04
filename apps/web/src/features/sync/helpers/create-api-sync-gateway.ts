import { DEVICE_ERROR, SYNC_PATH, syncResponseSchema } from "@workspace/contracts"
import type { KyInstance } from "ky"
import { HTTP_STATUS, readErrorCode } from "@/features/shared"
import { SYNC_SEND_OUTCOME, type SyncGateway, type SyncSendResult } from "../types/gateways"

const FAILED: SyncSendResult = { outcome: SYNC_SEND_OUTCOME.failed }

async function toSendResult(response: Response): Promise<SyncSendResult> {
  if (response.status === HTTP_STATUS.unauthorized) {
    return { outcome: SYNC_SEND_OUTCOME.sessionExpired }
  }
  if (response.status === HTTP_STATUS.forbidden) {
    const revoked = (await readErrorCode(response)) === DEVICE_ERROR.revoked
    return revoked ? { outcome: SYNC_SEND_OUTCOME.deviceRevoked } : FAILED
  }
  if (!response.ok) {
    return FAILED
  }
  const parsed = syncResponseSchema.safeParse(await response.json().catch(() => null))
  return parsed.success
    ? { outcome: SYNC_SEND_OUTCOME.delivered, results: parsed.data.results }
    : FAILED
}

export function createApiSyncGateway(api: KyInstance): SyncGateway {
  return {
    async send(events) {
      try {
        return await toSendResult(
          await api.post(SYNC_PATH, { json: { events }, throwHttpErrors: false }),
        )
      } catch {
        // No network, a timeout or an aborted request: the entries simply wait.
        return FAILED
      }
    },
  }
}
