import { QueryClient } from "@tanstack/react-query"
import {
  persistQueryClientRestore,
  persistQueryClientSave,
} from "@tanstack/react-query-persist-client"
import { describe, expect, it } from "vitest"
import { PERSISTED_CACHE_KEY } from "../constants/query-persistence"
import { createQueryPersistOptions, OFFLINE_PERSISTED_QUERY } from "../helpers/query-persistence"
import type { PersistedCacheStorage } from "../types/persisted-cache-storage"

const SUMMARY_KEY = ["dashboard", "summary", "week", "2026-11-16"]
const SESSION_KEY = ["auth", "session"]
const SUMMARY = { salesCents: 875_000 }

function createMapStorage(): PersistedCacheStorage {
  const entries = new Map<string, string>()
  return {
    getItem: async (key) => entries.get(key),
    setItem: async (key, value) => {
      entries.set(key, value)
    },
    removeItem: async (key) => {
      entries.delete(key)
    },
  }
}

async function primeClient(queryClient: QueryClient) {
  await queryClient.fetchQuery({
    queryKey: SUMMARY_KEY,
    queryFn: async () => SUMMARY,
    ...OFFLINE_PERSISTED_QUERY,
  })
  await queryClient.fetchQuery({
    queryKey: SESSION_KEY,
    queryFn: async () => ({ token: "never-on-disk" }),
  })
}

describe("createQueryPersistOptions", () => {
  it("saves only the queries that opt in and restores them in a new client", async () => {
    const options = createQueryPersistOptions(createMapStorage())
    const online = new QueryClient()
    await primeClient(online)

    await persistQueryClientSave({ queryClient: online, ...options })
    const restored = new QueryClient()
    await persistQueryClientRestore({ queryClient: restored, ...options })

    expect(restored.getQueryData(SUMMARY_KEY)).toEqual(SUMMARY)
    expect(restored.getQueryData(SESSION_KEY)).toBeUndefined()
  })

  it("never writes a query that did not opt in", async () => {
    const storage = createMapStorage()
    const options = createQueryPersistOptions(storage)
    const queryClient = new QueryClient()
    await primeClient(queryClient)

    await persistQueryClientSave({ queryClient, ...options })
    const saved = await storage.getItem(PERSISTED_CACHE_KEY)

    expect(saved).toContain(JSON.stringify(SUMMARY_KEY))
    expect(saved).not.toContain("never-on-disk")
  })
})
