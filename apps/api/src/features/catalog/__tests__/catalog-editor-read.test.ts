import {
  CATALOG_EDITOR_PATH,
  type CatalogEditorResponse,
  catalogEditorResponseSchema,
  OPTION_VALUE_ARCHIVE_PATH,
  PRODUCT_ARCHIVE_PATH,
  PRODUCT_PATH,
  PRODUCT_VARIANTS_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { createOwnerClient, type OwnerClient } from "../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import {
  BANDERILLA_ID,
  BANDERILLA_VARIANTS,
  COREANA_QUESO_ID,
  catalogUrl,
  QUESO_VALUE_ID,
  REFRESCO_ID,
  readCatalog,
  SEEDED_VERSION,
  seededEditor,
} from "./support/catalog-editor"

const EDITOR_URL = catalogUrl(CATALOG_EDITOR_PATH)
const SEEDED_PRODUCTS = 9
const BANDERILLA_FLAVORS = 4

async function readEditor(owner: OwnerClient): Promise<CatalogEditorResponse> {
  const response = await owner.request(EDITOR_URL)
  expect(response.status).toBe(200)
  return catalogEditorResponseSchema.parse(await response.json())
}

function productOf(editor: CatalogEditorResponse, productId: string) {
  return editor.products.find((product) => product.id === productId)
}

describe("GET /api/v1/catalog/editor", () => {
  it("returns 401 without a session", async () => {
    await seedMenu()

    const response = await createOwnerClient().request(EDITOR_URL)

    expect(response.status).toBe(401)
  })

  it("returns every seeded row with the version an edit must send", async () => {
    const owner = await seededEditor()

    const editor = await readEditor(owner)
    const banderilla = productOf(editor, BANDERILLA_ID)

    expect(editor.categories.every((category) => category.version === SEEDED_VERSION)).toBe(true)
    expect(editor.products).toHaveLength(SEEDED_PRODUCTS)
    expect(banderilla?.isActive).toBe(true)
    expect(banderilla?.version).toBe(SEEDED_VERSION)
    expect(banderilla?.variants).toHaveLength(BANDERILLA_VARIANTS)
    expect(banderilla?.variants.every((variant) => variant.version === SEEDED_VERSION)).toBe(true)
  })

  it("keeps an inactive product that devices no longer see", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(PRODUCT_PATH, REFRESCO_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, isActive: false },
    })
    const editor = await readEditor(owner)
    const { catalog } = await readCatalog(owner)

    expect(productOf(editor, REFRESCO_ID)).toMatchObject({
      isActive: false,
      version: SEEDED_VERSION + 1,
    })
    expect(catalog.products.map((product) => product.id)).not.toContain(REFRESCO_ID)
  })

  it("drops archived products and the variants of an archived option value", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(PRODUCT_ARCHIVE_PATH, REFRESCO_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })
    await owner.request(catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })
    const editor = await readEditor(owner)
    const banderilla = productOf(editor, BANDERILLA_ID)

    expect(productOf(editor, REFRESCO_ID)).toBeUndefined()
    expect(banderilla?.variants).toHaveLength(BANDERILLA_VARIANTS - BANDERILLA_FLAVORS)
    expect(banderilla?.variants.map((variant) => variant.id)).not.toContain(COREANA_QUESO_ID)
  })

  it("shows a variant's new version after a bulk save", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID), {
      method: "PUT",
      body: {
        variants: [{ variantId: COREANA_QUESO_ID, version: SEEDED_VERSION, counter: 5800 }],
      },
    })
    const editor = await readEditor(owner)
    const variant = productOf(editor, BANDERILLA_ID)?.variants.find(
      (candidate) => candidate.id === COREANA_QUESO_ID,
    )

    expect(variant).toMatchObject({ version: SEEDED_VERSION + 1, prices: { counter: 5800 } })
  })
})
