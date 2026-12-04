import ky, { type KyInstance } from "ky"
import { API_BASE_PATH, API_RETRY_LIMIT, API_TIMEOUT_MS, HTTP_UNAUTHORIZED } from "../constants/api"

const SAME_ORIGIN_CREDENTIALS = "same-origin"

export interface ApiClientDependencies {
  onSessionExpired: () => void
  fetch?: typeof fetch
}

// The one Ky instance for Mise's own /api/v1 calls. Better Auth calls go through authClient.
export function createApiClient({ onSessionExpired, fetch }: ApiClientDependencies): KyInstance {
  return ky.create({
    prefix: API_BASE_PATH,
    credentials: SAME_ORIGIN_CREDENTIALS,
    timeout: API_TIMEOUT_MS,
    retry: API_RETRY_LIMIT,
    fetch,
    hooks: {
      afterResponse: [
        ({ response }) => {
          if (response.status === HTTP_UNAUTHORIZED) {
            onSessionExpired()
          }
        },
      ],
    },
  })
}
