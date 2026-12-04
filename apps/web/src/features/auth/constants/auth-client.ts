import { API_PATH_PREFIX, AUTH_PATH_PREFIX } from "@workspace/contracts"

// Same origin only: mise-web forwards /api/auth/* to mise-api through its Service Binding.
export const AUTH_CLIENT_BASE_PATH = `${API_PATH_PREFIX}${AUTH_PATH_PREFIX}`
