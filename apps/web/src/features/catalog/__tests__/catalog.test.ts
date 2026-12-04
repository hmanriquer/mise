import { CHANNEL } from "@workspace/contracts"
import { describe, expect, it, vi } from "vitest"
import { createApiClient, HTTP_STATUS } from "@/features/shared"
import { createFakeNetwork } from "@/test/fakes"
import { IF_NONE_MATCH_HEADER } from "../constants/catalog-settings"
import { createApiCatalogGateway } from "../helpers/create-api-catalog-gateway"
import { loadCatalogSnapshot } from "../helpers/load-catalog-snapshot"
import { toChannelCatalog } from "../helpers/to-channel-catalog"
import {
  CATALOG_FETCH_OUTCOME,
  type CatalogGateway,
  type CatalogSnapshot,
  type CatalogSnapshotStore,
} from "../types/catalog-snapshot"
import { buildCatalog, buildSnapshot, COUNTER_PRICE_CENTS } from "./support/catalog-fixtures"

function memoryStore(
  initial: CatalogSnapshot | null,
): CatalogSnapshotStore & { saved: CatalogSnapshot[] } {
  let current = initial
  const saved: CatalogSnapshot[] = []
  return {
    saved,
    read: async () => current,
    save: async (snapshot) => {
      current = snapshot
      saved.push(snapshot)
    },
  }
}

describe("toChannelCatalog", () => {
  it("sorts categories, products, variants and option values", () => {
    const catalog = toChannelCatalog(buildCatalog(), CHANNEL.counter)

    expect(catalog.categories.map((category) => category.name)).toEqual([
      "Banderillas",
      "Papas",
      "Bebidas",
    ])
    const [banderilla] = catalog.categories[0]?.products ?? []
    expect(banderilla?.variants.map((variant) => variant.label)).toEqual(["Salchicha", "Queso"])
    expect(banderilla?.optionGroups.map((group) => group.name)).toEqual(["Sabor", "Relleno"])
    expect(banderilla?.optionGroups[1]?.values.map((value) => value.name)).toEqual([
      "Salchicha",
      "Queso",
    ])
    expect(banderilla?.variants[0]?.priceCents).toBe(COUNTER_PRICE_CENTS)
  })

  it("drops what the channel does not sell and flags example prices", () => {
    const counter = toChannelCatalog(buildCatalog(), CHANNEL.counter)
    const didi = toChannelCatalog(buildCatalog(), CHANNEL.didiFood)

    expect(counter.hasPlaceholderPrices).toBe(false)
    expect(didi.hasPlaceholderPrices).toBe(true)
    expect(didi.categories.map((category) => category.name)).toEqual(["Banderillas", "Bebidas"])
    expect(didi.categories[1]?.products[0]?.variants[0]?.isPlaceholderPrice).toBe(false)
  })
})

describe("loadCatalogSnapshot", () => {
  const updatedGateway = (snapshot: CatalogSnapshot): CatalogGateway => ({
    fetch: vi.fn(async () => ({ outcome: CATALOG_FETCH_OUTCOME.updated, snapshot })),
  })

  it("revalidates with the stored ETag and keeps the snapshot on 304", async () => {
    const stored = buildSnapshot()
    const store = memoryStore(stored)
    const gateway: CatalogGateway = {
      fetch: vi.fn(async () => ({ outcome: CATALOG_FETCH_OUTCOME.notModified })),
    }

    const loaded = await loadCatalogSnapshot({ store, gateway, network: createFakeNetwork(true) })

    expect(gateway.fetch).toHaveBeenCalledWith(stored.etag)
    expect(loaded).toBe(stored)
    expect(store.saved).toEqual([])
  })

  it("saves a changed catalog, fetching without an ETag the first time", async () => {
    const store = memoryStore(null)
    const fresh = buildSnapshot('"v8"')
    const gateway = updatedGateway(fresh)

    const loaded = await loadCatalogSnapshot({ store, gateway, network: createFakeNetwork(true) })

    expect(gateway.fetch).toHaveBeenCalledWith(null)
    expect(loaded).toEqual(fresh)
    expect(store.saved).toEqual([fresh])
  })

  it("answers from the stored snapshot offline or when the fetch fails", async () => {
    const stored = buildSnapshot()
    const gateway = updatedGateway(buildSnapshot('"v8"'))
    const failing: CatalogGateway = { fetch: vi.fn().mockRejectedValue(new TypeError("offline")) }

    const offline = await loadCatalogSnapshot({
      store: memoryStore(stored),
      gateway,
      network: createFakeNetwork(false),
    })
    const failed = await loadCatalogSnapshot({
      store: memoryStore(stored),
      gateway: failing,
      network: createFakeNetwork(true),
    })

    expect(gateway.fetch).not.toHaveBeenCalled()
    expect(offline).toBe(stored)
    expect(failed).toBe(stored)
  })
})

describe("API catalog gateway", () => {
  function apiAnswering(response: () => Response) {
    const fetch = vi.fn(async (_request: Request) => response())
    const api = createApiClient({
      onSessionExpired: vi.fn(),
      fetch: fetch as typeof globalThis.fetch,
    })
    return { gateway: createApiCatalogGateway(api), fetch }
  }

  it("sends If-None-Match and reads 304 as not modified", async () => {
    const { gateway, fetch } = apiAnswering(
      () => new Response(null, { status: HTTP_STATUS.notModified }),
    )

    const result = await gateway.fetch('"v7"')

    expect(result).toEqual({ outcome: CATALOG_FETCH_OUTCOME.notModified })
    const request = fetch.mock.calls[0]?.[0]
    expect(request?.headers.get(IF_NONE_MATCH_HEADER)).toBe('"v7"')
    expect(new URL(request?.url ?? "").pathname).toBe("/api/v1/catalog")
  })

  it("returns the parsed catalog with its ETag", async () => {
    const catalog = buildCatalog()
    const { gateway, fetch } = apiAnswering(() =>
      Response.json(catalog, { headers: { ETag: '"v7"' } }),
    )

    const result = await gateway.fetch(null)

    expect(result).toEqual({
      outcome: CATALOG_FETCH_OUTCOME.updated,
      snapshot: { etag: '"v7"', catalog },
    })
    expect(fetch.mock.calls[0]?.[0].headers.has(IF_NONE_MATCH_HEADER)).toBe(false)
  })

  it("throws on an answer it cannot revalidate later", async () => {
    const { gateway } = apiAnswering(() => Response.json(buildCatalog()))

    await expect(gateway.fetch(null)).rejects.toThrow()
  })
})
