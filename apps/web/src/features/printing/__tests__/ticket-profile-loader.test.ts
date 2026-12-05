import { QueryClient } from "@tanstack/react-query"
import type { BusinessProfile } from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { createApiClient } from "@/features/shared"
import { DEFAULT_TICKET_PROFILE } from "../constants/ticket-profile"
import { createApiTicketProfileLoader } from "../queries/ticket-profile-query"

const SAVED_PROFILE: BusinessProfile = {
  name: "Reina de Espadas",
  tagline: "Sabor digno de la realeza",
  ticketHeader: "Calle Ejemplo 12",
  ticketFooter: "¡Gracias!",
  printCustomerTicket: false,
  version: 3,
  updatedAt: 0,
}

function profileResponse() {
  return new Response(JSON.stringify(SAVED_PROFILE), {
    headers: { "Content-Type": "application/json" },
  })
}

function setup(fetch: typeof globalThis.fetch) {
  const api = createApiClient({ onSessionExpired: () => undefined, fetch })
  // Stale at once, so every load goes to the network first.
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 0 } } })
  return createApiTicketProfileLoader({ api, queryClient })
}

const offline = async (): Promise<Response> => {
  throw new TypeError("Failed to fetch")
}

describe("createApiTicketProfileLoader", () => {
  it("prints with the profile the settings API serves", async () => {
    const load = setup(vi.fn(async () => profileResponse()))

    expect(await load()).toEqual({
      name: SAVED_PROFILE.name,
      tagline: SAVED_PROFILE.tagline,
      ticketHeader: SAVED_PROFILE.ticketHeader,
      ticketFooter: SAVED_PROFILE.ticketFooter,
      printCustomerTicket: false,
    })
  })

  it("keeps the last profile it saw when the network is gone", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(async () => profileResponse())
    const load = setup(fetch)
    await load()
    fetch.mockImplementation(offline)

    expect(await load()).toMatchObject({ ticketFooter: SAVED_PROFILE.ticketFooter })
  })

  it("falls back to the seeded profile offline when it never saw one", async () => {
    const load = setup(offline)

    expect(await load()).toEqual(DEFAULT_TICKET_PROFILE)
  })
})
