import { API_PATH_PREFIX, API_VERSION_PREFIX } from "@workspace/contracts"

export const API_BASE_PATH = `${API_PATH_PREFIX}${API_VERSION_PREFIX}`
export const API_TIMEOUT_MS = 10_000
// TanStack Query and the sync engine own retries, so Ky never adds its own on top.
export const API_RETRY_LIMIT = 0
export const HTTP_UNAUTHORIZED = 401

// The statuses Mise's own API answers with on purpose; anything else is a plain failure.
export const HTTP_STATUS = {
  created: 201,
  notModified: 304,
  unauthorized: HTTP_UNAUTHORIZED,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
} as const
