import {
  CATEGORIES_PATH,
  CATEGORY_ARCHIVE_PATH,
  CATEGORY_PATH,
  CHANNEL,
  OPTION_GROUP_ARCHIVE_PATH,
  OPTION_GROUP_PATH,
  OPTION_GROUP_VALUES_PATH,
  OPTION_VALUE_ARCHIVE_PATH,
  OPTION_VALUE_PATH,
  PRODUCT_ARCHIVE_PATH,
  PRODUCT_OPTION_GROUPS_PATH,
  PRODUCT_PATH,
  PRODUCT_VARIANTS_GENERATE_PATH,
  PRODUCT_VARIANTS_PATH,
  PRODUCTS_PATH,
  VARIANT_COST_PATH,
  VARIANT_PRICES_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  BANDERILLA_ID,
  BEBIDAS_ID,
  COREANA_QUESO_ID,
  catalogUrl,
  QUESO_VALUE_ID,
  READ_CATALOG_URL,
  REFRESCO_ID,
  SABOR_GROUP_ID,
  SEEDED_VERSION,
  seededEditor,
} from "./support/catalog-editor"

const version = SEEDED_VERSION
const PRICE = 4200

// One save of every kind the catalog editor makes.
const EDITS = [
  ["create a category", "POST", catalogUrl(CATEGORIES_PATH), { name: "Postres", sortOrder: 3 }],
  ["rename a category", "PATCH", catalogUrl(CATEGORY_PATH, BEBIDAS_ID), { version, name: "B" }],
  ["archive a category", "POST", catalogUrl(CATEGORY_ARCHIVE_PATH, BEBIDAS_ID), { version }],
  [
    "create a product",
    "POST",
    catalogUrl(PRODUCTS_PATH),
    { categoryId: BEBIDAS_ID, name: "Horchata", sortOrder: 6, prices: { counter: PRICE } },
  ],
  ["reorder a product", "PATCH", catalogUrl(PRODUCT_PATH, REFRESCO_ID), { version, sortOrder: 9 }],
  ["archive a product", "POST", catalogUrl(PRODUCT_ARCHIVE_PATH, REFRESCO_ID), { version }],
  [
    "create an option group",
    "POST",
    catalogUrl(PRODUCT_OPTION_GROUPS_PATH, REFRESCO_ID),
    { version, name: "Tamaño", sortOrder: 0 },
  ],
  [
    "rename an option group",
    "PATCH",
    catalogUrl(OPTION_GROUP_PATH, SABOR_GROUP_ID),
    { version, name: "S" },
  ],
  [
    "archive an option group",
    "POST",
    catalogUrl(OPTION_GROUP_ARCHIVE_PATH, SABOR_GROUP_ID),
    { version },
  ],
  [
    "create an option value",
    "POST",
    catalogUrl(OPTION_GROUP_VALUES_PATH, SABOR_GROUP_ID),
    { version, name: "Mango", sortOrder: 4 },
  ],
  [
    "rename an option value",
    "PATCH",
    catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID),
    { version, name: "Q" },
  ],
  [
    "archive an option value",
    "POST",
    catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID),
    { version },
  ],
  [
    "generate variants",
    "POST",
    catalogUrl(PRODUCT_VARIANTS_GENERATE_PATH, REFRESCO_ID),
    { version, prices: { counter: PRICE } },
  ],
  [
    "set a variant's prices",
    "PUT",
    catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID),
    { version, [CHANNEL.counter]: PRICE },
  ],
  [
    "set a variant's cost",
    "PUT",
    catalogUrl(VARIANT_COST_PATH, COREANA_QUESO_ID),
    { version, costCents: PRICE },
  ],
  [
    "bulk edit a matrix",
    "PUT",
    catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID),
    { variants: [{ variantId: COREANA_QUESO_ID, version, [CHANNEL.didiFood]: PRICE }] },
  ],
] as const

describe("catalog ETag after an edit", () => {
  it.each(EDITS)("changes once the owner saves: %s", async (_kind, method, url, body) => {
    const owner = await seededEditor()
    const etag = (await owner.request(READ_CATALOG_URL)).headers.get("etag") ?? ""

    const saved = await owner.request(url, { method, body })
    const refreshed = await owner.request(READ_CATALOG_URL, {
      headers: { "if-none-match": etag },
    })

    expect(saved.ok).toBe(true)
    expect(refreshed.status).toBe(200)
    expect(refreshed.headers.get("etag")).not.toBe(etag)
  })

  it("changes on each of two saves in a row", async () => {
    const owner = await seededEditor()
    const url = catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID)
    await owner.request(url, { method: "PUT", body: { version, [CHANNEL.counter]: PRICE } })
    const etag = (await owner.request(READ_CATALOG_URL)).headers.get("etag")

    await owner.request(url, {
      method: "PUT",
      body: { version: version + 1, [CHANNEL.counter]: PRICE },
    })

    expect((await owner.request(READ_CATALOG_URL)).headers.get("etag")).not.toBe(etag)
  })
})
