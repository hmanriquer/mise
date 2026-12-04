import {
  CATALOG_ERROR,
  CATEGORIES_PATH,
  CATEGORY_ARCHIVE_PATH,
  CATEGORY_PATH,
  CHANNEL,
  catalogConflictResponseSchema,
  catalogWriteResponseSchema,
  PRODUCT_ARCHIVE_PATH,
  PRODUCT_PATH,
  PRODUCTS_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import {
  BEBIDAS_ID,
  catalogUrl,
  isArchived,
  REFRESCO_ID,
  readCatalog,
  SEEDED_VERSION,
  seededEditor,
  storedVersion,
  variantsOf,
} from "./support/catalog-editor"

const NEW_PRODUCT = {
  categoryId: BEBIDAS_ID,
  name: "Horchata",
  sortOrder: 6,
  prices: { [CHANNEL.counter]: 3500 },
}

describe("catalog category edits", () => {
  it("creates a category that devices see at version 1", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(CATEGORIES_PATH), {
      method: "POST",
      body: { name: "Postres", sortOrder: 3 },
    })
    const created = catalogWriteResponseSchema.parse(await response.json())
    const { catalog } = await readCatalog(owner)

    expect(response.status).toBe(201)
    expect(created.version).toBe(SEEDED_VERSION)
    expect(catalog.categories.map((category) => category.name)).toContain("Postres")
  })

  it("renames a category and bumps its version", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(CATEGORY_PATH, BEBIDAS_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, name: "Bebidas frías" },
    })
    const { catalog } = await readCatalog(owner)

    expect(await response.json()).toEqual({ id: BEBIDAS_ID, version: SEEDED_VERSION + 1 })
    expect(catalog.categories.find((category) => category.id === BEBIDAS_ID)?.name).toBe(
      "Bebidas frías",
    )
  })

  it("archives a category, which hides its products, and never deletes it", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(CATEGORY_ARCHIVE_PATH, BEBIDAS_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })
    const { catalog } = await readCatalog(owner)

    expect(response.status).toBe(200)
    expect(await isArchived("category", BEBIDAS_ID)).toBe(true)
    expect(catalog.products.map((product) => product.id)).not.toContain(REFRESCO_ID)
  })

  it("answers 409 to the second of two saves made from the same version", async () => {
    const owner = await seededEditor()
    const url = catalogUrl(CATEGORY_PATH, BEBIDAS_ID)
    await owner.request(url, { method: "PATCH", body: { version: SEEDED_VERSION, sortOrder: 9 } })

    const second = await owner.request(url, {
      method: "PATCH",
      body: { version: SEEDED_VERSION, name: "Otra" },
    })

    expect(second.status).toBe(409)
    expect(catalogConflictResponseSchema.parse(await second.json()).staleIds).toEqual([BEBIDAS_ID])
    expect(await storedVersion("category", BEBIDAS_ID)).toBe(SEEDED_VERSION + 1)
  })

  it("answers 404 for an unknown or archived category", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(CATEGORY_ARCHIVE_PATH, BEBIDAS_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })

    const response = await owner.request(catalogUrl(CATEGORY_PATH, BEBIDAS_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION + 1, name: "Bebidas" },
    })

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ error: CATALOG_ERROR.notFound })
  })
})

describe("catalog product edits", () => {
  it("creates a product with exactly one variant and a DiDi Food placeholder price", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(PRODUCTS_PATH), {
      method: "POST",
      body: NEW_PRODUCT,
    })
    const { id } = catalogWriteResponseSchema.parse(await response.json())
    const { catalog } = await readCatalog(owner)

    expect(response.status).toBe(201)
    expect(variantsOf(catalog, id)).toEqual([
      expect.objectContaining({
        label: NEW_PRODUCT.name,
        optionValueIds: [],
        estimatedCostCents: null,
        prices: { [CHANNEL.counter]: 3500, [CHANNEL.didiFood]: 3500 },
        placeholderPrices: [CHANNEL.didiFood],
      }),
    ])
  })

  it("answers 404 when the product's category does not exist", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(PRODUCTS_PATH), {
      method: "POST",
      body: { ...NEW_PRODUCT, categoryId: "postres" },
    })

    expect(response.status).toBe(404)
  })

  it("moves a product to another category and deactivates it", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(PRODUCT_PATH, REFRESCO_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, categoryId: "papas", isActive: false },
    })
    const { catalog } = await readCatalog(owner)

    expect(await response.json()).toEqual({ id: REFRESCO_ID, version: SEEDED_VERSION + 1 })
    expect(catalog.products.map((product) => product.id)).not.toContain(REFRESCO_ID)
  })

  it("archives a product instead of deleting it", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(PRODUCT_ARCHIVE_PATH, REFRESCO_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })

    expect(response.status).toBe(200)
    expect(await isArchived("product", REFRESCO_ID)).toBe(true)
    expect(await isArchived("variant", REFRESCO_ID)).toBe(false)
  })

  it("answers 409 when archiving from a stale version", async () => {
    const owner = await seededEditor()

    const response = await owner.request(catalogUrl(PRODUCT_ARCHIVE_PATH, REFRESCO_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION + 1 },
    })

    expect(response.status).toBe(409)
    expect(await isArchived("product", REFRESCO_ID)).toBe(false)
  })
})
