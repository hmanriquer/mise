import { type QueryClient, queryOptions, useQuery } from "@tanstack/react-query"
import {
  type BusinessProfile,
  businessProfileSchema,
  SETTINGS_PROFILE_PATH,
} from "@workspace/contracts"
import type { KyInstance } from "ky"
import { OFFLINE_PERSISTED_QUERY, useApiClient } from "@/features/shared"
import { DEFAULT_TICKET_PROFILE } from "../constants/ticket-profile"
import type { LoadTicketProfile, TicketProfile } from "../types/ticket-profile"

// The profile changes rarely; reusing it spares a D1 read on every printed order.
const PROFILE_STALE_TIME_MS = 15 * 60_000

export const BUSINESS_PROFILE_QUERY_KEY = ["settings", "profile"] as const

export function businessProfileQueryOptions(api: KyInstance) {
  return queryOptions({
    queryKey: BUSINESS_PROFILE_QUERY_KEY,
    queryFn: async ({ signal }) =>
      businessProfileSchema.parse(await api.get(SETTINGS_PROFILE_PATH, { signal }).json()),
    staleTime: PROFILE_STALE_TIME_MS,
    // Offline the request must fail at once (and fall back), not pause until the network returns:
    // printing waits for the profile.
    networkMode: "always",
    ...OFFLINE_PERSISTED_QUERY,
  })
}

export function toTicketProfile(profile: BusinessProfile): TicketProfile {
  return {
    name: profile.name,
    tagline: profile.tagline,
    ticketHeader: profile.ticketHeader,
    ticketFooter: profile.ticketFooter,
    printCustomerTicket: profile.printCustomerTicket,
  }
}

// The business profile as GET /settings/profile serves it (Ajustes edits it).
export function useBusinessProfile() {
  return useQuery(businessProfileQueryOptions(useApiClient()))
}

// What tickets print with right now: the served profile, or the seeded one until it loads.
export function useTicketProfile(): TicketProfile {
  const { data } = useBusinessProfile()
  return data === undefined ? DEFAULT_TICKET_PROFILE : toTicketProfile(data)
}

interface TicketProfileLoaderDependencies {
  api: KyInstance
  queryClient: QueryClient
}

// The business profile from GET /settings/profile through the query cache; offline it is the last
// one this device saw, or the seeded profile when it never saw one.
export function createApiTicketProfileLoader({
  api,
  queryClient,
}: TicketProfileLoaderDependencies): LoadTicketProfile {
  const options = businessProfileQueryOptions(api)
  return async () => {
    try {
      return toTicketProfile(await queryClient.fetchQuery(options))
    } catch {
      const cached = queryClient.getQueryData(options.queryKey)
      return cached === undefined ? DEFAULT_TICKET_PROFILE : toTicketProfile(cached)
    }
  }
}
