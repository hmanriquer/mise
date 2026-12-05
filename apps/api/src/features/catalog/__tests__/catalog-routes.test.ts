import { env } from "cloudflare:workers"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  CATALOG_PATH,
  type CatalogResponse,
  CHANNEL,
  catalogResponseSchema,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { SEEDED_AT_MS, seedMenu } from "../../shared/__tests__/support/seed-menu"
import { CATALOG_CACHE_CONTROL } from "../constants/catalog-cache"

const CATALOG_URL = `${API_PATH_PREFIX}${API_VERSION_PREFIX}${CATALOG_PATH}`
const ARCHIVED_VARIANT_ID = "banderilla-coreana-queso"
const ARCHIVED_AT_MS = SEEDED_AT_MS + 60_000
const STRONG_ETAG_PATTERN = /^"[0-9a-f]+"$/
const BANDERILLA_VARIANTS = 20
const SINGLE_VARIANT_PRODUCTS = 8

async function seededOwner() {
  await seedMenu()
  const owner = createOwnerClient()
  await owner.bootstrap()
  return owner
}

async function parseCatalog(response: Response): Promise<CatalogResponse> {
  return catalogResponseSchema.parse(await response.json())
}

function allVariants(catalog: CatalogResponse) {
  return catalog.products.flatMap((product) => product.variants)
}

// Straight to D1, as an archive that does not touch `updated_at` would.
async function archiveVariant(variantId: string): Promise<void> {
  await env.DB.prepare("UPDATE variant SET archived_at = ? WHERE id = ?")
    .bind(ARCHIVED_AT_MS, variantId)
    .run()
}

describe("GET /api/v1/catalog", () => {
  it("returns 401 without a session", async () => {
    await seedMenu()

    const response = await createOwnerClient().request(CATALOG_URL)

    expect(response.status).toBe(401)
  })

  it("returns the seeded menu in sort order: 3 categories, 9 products, 28 variants", async () => {
    const owner = await seededOwner()

    const catalog = await parseCatalog(await owner.request(CATALOG_URL))

    expect(catalog.categories.map((category) => category.id)).toEqual([
      "banderillas",
      "papas",
      "bebidas",
    ])
    expect(catalog.products).toHaveLength(9)
    expect(catalog.products[0]?.variants).toHaveLength(BANDERILLA_VARIANTS)
    expect(allVariants(catalog)).toHaveLength(BANDERILLA_VARIANTS + SINGLE_VARIANT_PRODUCTS)
  })

  it("prices every variant on both channels, with DiDi Food as a placeholder", async () => {
    const owner = await seededOwner()

    const catalog = await parseCatalog(await owner.request(CATALOG_URL))

    for (const variant of allVariants(catalog)) {
      expect(variant.prices[CHANNEL.counter]).toBeGreaterThan(0)
      expect(variant.prices[CHANNEL.didiFood]).toBe(variant.prices[CHANNEL.counter])
      expect(variant.placeholderPrices).toEqual([CHANNEL.didiFood])
      expect(variant.estimatedCostCents).toBeNull()
    }
  })

  it("lists a banderilla's Sabor and Relleno values in option group order", async () => {
    const owner = await seededOwner()

    const catalog = await parseCatalog(await owner.request(CATALOG_URL))
    const variant = allVariants(catalog).find(({ id }) => id === ARCHIVED_VARIANT_ID)

    expect(catalog.products[0]?.optionGroups.map((group) => group.name)).toEqual([
      "Sabor",
      "Relleno",
    ])
    expect(variant?.optionValueIds).toEqual([
      "banderilla-sabor-coreana",
      "banderilla-relleno-queso",
    ])
    expect(variant?.prices[CHANNEL.counter]).toBe(5500)
  })

  it("sends a strong ETag and asks the device to revalidate", async () => {
    const owner = await seededOwner()

    const response = await owner.request(CATALOG_URL)
    const catalog = await parseCatalog(response)

    expect(response.headers.get("etag")).toMatch(STRONG_ETAG_PATTERN)
    expect(response.headers.get("etag")).toBe(`"${catalog.version}"`)
    expect(response.headers.get("cache-control")).toBe(CATALOG_CACHE_CONTROL)
  })

  it("returns 304 with an empty body when the ETag is current", async () => {
    const owner = await seededOwner()
    const etag = (await owner.request(CATALOG_URL)).headers.get("etag") ?? ""

    const response = await owner.request(CATALOG_URL, { headers: { "if-none-match": etag } })

    expect(response.status).toBe(304)
    expect(await response.text()).toBe("")
    expect(response.headers.get("etag")).toBe(etag)
  })

  it("changes the ETag and drops the variant once it is archived", async () => {
    const owner = await seededOwner()
    const etag = (await owner.request(CATALOG_URL)).headers.get("etag") ?? ""
    await archiveVariant(ARCHIVED_VARIANT_ID)

    const response = await owner.request(CATALOG_URL, { headers: { "if-none-match": etag } })
    const catalog = await parseCatalog(response)

    expect(response.status).toBe(200)
    expect(response.headers.get("etag")).not.toBe(etag)
    expect(allVariants(catalog).map(({ id }) => id)).not.toContain(ARCHIVED_VARIANT_ID)
    expect(allVariants(catalog)).toHaveLength(BANDERILLA_VARIANTS + SINGLE_VARIANT_PRODUCTS - 1)
  })
})
