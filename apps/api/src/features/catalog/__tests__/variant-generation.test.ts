import {
  CHANNEL,
  generateVariantsResponseSchema,
  OPTION_GROUP_ARCHIVE_PATH,
  OPTION_GROUP_VALUES_PATH,
  OPTION_VALUE_PATH,
  optionWriteResponseSchema,
  PRODUCT_OPTION_GROUPS_PATH,
  PRODUCT_VARIANTS_GENERATE_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import type { OwnerClient } from "../../shared/__tests__/support/owner-client"
import {
  BANDERILLA_ID,
  BANDERILLA_VARIANTS,
  COREANA_QUESO_ID,
  catalogUrl,
  isArchived,
  QUESO_VALUE_ID,
  REFRESCO_ID,
  readCatalog,
  SABOR_GROUP_ID,
  SEEDED_VERSION,
  seededEditor,
  variantsOf,
} from "./support/catalog-editor"

const NEW_PRICES = { [CHANNEL.counter]: 4500 }
const COREANA_QUESO_PRICE = 5500
const RELLENOS = 5
const SIZES = ["Chica", "Grande"]

async function generate(owner: OwnerClient, productId: string, version: number) {
  const response = await owner.request(catalogUrl(PRODUCT_VARIANTS_GENERATE_PATH, productId), {
    method: "POST",
    body: { version, prices: NEW_PRICES },
  })
  return { response, body: await response.json() }
}

describe("POST /api/v1/products/:id/variants/generate", () => {
  it("creates the new Sabor's 5 combinations and keeps the 20 existing ones and their prices", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(OPTION_GROUP_VALUES_PATH, SABOR_GROUP_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION, name: "Mango", sortOrder: 4 },
    })

    const { response, body } = await generate(owner, BANDERILLA_ID, SEEDED_VERSION + 1)
    const result = generateVariantsResponseSchema.parse(body)
    const variants = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(response.status).toBe(200)
    expect(result.productVersion).toBe(SEEDED_VERSION + 2)
    expect(result.createdIds).toHaveLength(RELLENOS)
    expect(result.keptIds).toHaveLength(BANDERILLA_VARIANTS)
    expect(result.archivedIds).toEqual([])
    expect(variants).toHaveLength(BANDERILLA_VARIANTS + RELLENOS)
    expect(variants.find(({ id }) => id === COREANA_QUESO_ID)?.prices[CHANNEL.counter]).toBe(
      COREANA_QUESO_PRICE,
    )
    expect(variants.at(-1)).toMatchObject({
      label: "Mango · Queso",
      prices: { [CHANNEL.counter]: 4500, [CHANNEL.didiFood]: 4500 },
      placeholderPrices: [CHANNEL.didiFood],
    })
  })

  it("relabels kept variants after a value is renamed, keeping their ids and prices", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, name: "Queso Oaxaca" },
    })

    const { body } = await generate(owner, BANDERILLA_ID, SEEDED_VERSION + 1)
    const variants = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(generateVariantsResponseSchema.parse(body).createdIds).toEqual([])
    expect(variants.find(({ id }) => id === COREANA_QUESO_ID)).toMatchObject({
      label: "Coreana · Queso Oaxaca",
      prices: { [CHANNEL.counter]: COREANA_QUESO_PRICE },
    })
  })

  it("archives the combinations of an archived group and creates the remaining ones", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(OPTION_GROUP_ARCHIVE_PATH, SABOR_GROUP_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })

    const { body } = await generate(owner, BANDERILLA_ID, SEEDED_VERSION + 1)
    const variants = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(generateVariantsResponseSchema.parse(body).createdIds).toHaveLength(RELLENOS)
    expect(variants.map((variant) => variant.label)).toEqual([
      "Mini Salchicha",
      "Mini Queso",
      "Salchicha",
      "Combinada",
      "Queso",
    ])
  })

  it("rebuilds the matrix for a third group, past D1's bound parameter limit per statement", async () => {
    const owner = await seededEditor()
    const group = await owner.request(catalogUrl(PRODUCT_OPTION_GROUPS_PATH, BANDERILLA_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION, name: "Tamaño", sortOrder: 2 },
    })
    const { id: groupId } = optionWriteResponseSchema.parse(await group.json())
    for (const [sortOrder, name] of SIZES.entries()) {
      await owner.request(catalogUrl(OPTION_GROUP_VALUES_PATH, groupId), {
        method: "POST",
        body: { version: SEEDED_VERSION + 1 + sortOrder, name, sortOrder },
      })
    }

    const { body } = await generate(owner, BANDERILLA_ID, SEEDED_VERSION + 1 + SIZES.length)
    const result = generateVariantsResponseSchema.parse(body)
    const variants = variantsOf((await readCatalog(owner)).catalog, BANDERILLA_ID)

    expect(result.createdIds).toHaveLength(BANDERILLA_VARIANTS * SIZES.length)
    expect(result.archivedIds).toHaveLength(BANDERILLA_VARIANTS)
    expect(variants).toHaveLength(BANDERILLA_VARIANTS * SIZES.length)
    expect(variants[0]?.label).toBe("Sencilla · Mini Salchicha · Chica")
    expect(await isArchived("variant", COREANA_QUESO_ID)).toBe(true)
  })

  it("keeps the one variant of a product without option groups", async () => {
    const owner = await seededEditor()

    const { body } = await generate(owner, REFRESCO_ID, SEEDED_VERSION)

    expect(generateVariantsResponseSchema.parse(body)).toEqual({
      productVersion: SEEDED_VERSION + 1,
      createdIds: [],
      keptIds: [REFRESCO_ID],
      archivedIds: [],
    })
  })

  it("answers 409 from a stale product version and 404 for an unknown product", async () => {
    const owner = await seededEditor()

    const staleGeneration = await generate(owner, BANDERILLA_ID, SEEDED_VERSION + 1)
    const unknown = await generate(owner, "tacos", SEEDED_VERSION)

    expect(staleGeneration.response.status).toBe(409)
    expect(staleGeneration.body).toMatchObject({ staleIds: [BANDERILLA_ID] })
    expect(unknown.response.status).toBe(404)
  })
})
