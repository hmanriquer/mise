import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import { Toaster } from "@workspace/ui/components/sonner"
import { vi } from "vitest"
import {
  ApiClientProvider,
  createApiClient,
  createDeviceStatusStores,
  DeviceStatusProvider,
} from "@/features/shared"
import { createFakeNetwork } from "@/test/fakes"
import { CatalogSection } from "../../sections/catalog-section"

const API_PREFIX = "/api/v1"

export interface FakeRequest {
  method: string
  // Relative to /api/v1, e.g. "/products/banderilla/variants".
  path: string
  body: unknown
}

export type Responder = (request: FakeRequest) => Response | Promise<Response>

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status })
}

async function toFakeRequest(request: Request): Promise<FakeRequest> {
  const text = await request.text()
  const path = new URL(request.url).pathname.replace(API_PREFIX, "")
  return { method: request.method, path, body: text === "" ? null : JSON.parse(text) }
}

interface RenderCatalogOptions {
  respond: Responder
  online?: boolean
}

// The real Catálogo against a fake API, through the real Ky client. Every request is recorded.
export function renderCatalog({ respond, online = true }: RenderCatalogOptions) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const requests: FakeRequest[] = []
  const fetch = vi.fn(async (request: Request) => {
    const fake = await toFakeRequest(request)
    requests.push(fake)
    return respond(fake)
  })
  const api = createApiClient({
    onSessionExpired: vi.fn(),
    fetch: fetch as typeof globalThis.fetch,
  })
  const rendered = render(
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider value={api}>
        <DeviceStatusProvider
          stores={createDeviceStatusStores()}
          network={createFakeNetwork(online)}
        >
          <CatalogSection />
          <Toaster />
        </DeviceStatusProvider>
      </ApiClientProvider>
    </QueryClientProvider>,
  )
  const writes = () => requests.filter((request) => request.method !== "GET")
  return { ...rendered, requests, writes, queryClient }
}
