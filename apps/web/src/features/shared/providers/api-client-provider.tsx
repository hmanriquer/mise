import type { KyInstance } from "ky"
import { createContext, useContext } from "react"

const ApiClientContext = createContext<KyInstance | null>(null)

export const ApiClientProvider = ApiClientContext

export function useApiClient(): KyInstance {
  const client = useContext(ApiClientContext)
  if (client === null) {
    throw new Error("useApiClient must be used inside ApiClientProvider")
  }
  return client
}
