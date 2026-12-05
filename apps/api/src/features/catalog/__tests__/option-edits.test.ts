import { env } from "cloudflare:workers"
import {
  OPTION_GROUP_ARCHIVE_PATH,
  OPTION_GROUP_PATH,
  OPTION_GROUP_VALUES_PATH,
  OPTION_VALUE_ARCHIVE_PATH,
  OPTION_VALUE_PATH,
  optionWriteResponseSchema,
  PRODUCT_OPTION_GROUPS_PATH,
} from "@workspace/contracts"
import { describe, expect, it } from "vitest"
import { orderEvent } from "../../shared/__tests__/support/sync-events"
import { startSyncSession, syncResults } from "../../shared/__tests__/support/sync-session"
import {
  BANDERILLA_ID,
  BANDERILLA_VARIANTS,
  COREANA_QUESO_ID,
  catalogUrl,
  isArchived,
  QUESO_VALUE_ID,
  REFRESCO_ID,
  RELLENO_GROUP_ID,
  readCatalog,
  SABOR_GROUP_ID,
  SEEDED_VERSION,
  seededEditor,
  storedVersion,
  variantsOf,
} from "./support/catalog-editor"

const RELLENOS = 5

async function soldLabels(orderId: string): Promise<string[]> {
  const { results } = await env.DB.prepare(
    "SELECT variant_label FROM order_item WHERE order_id = ? ORDER BY line_number",
  )
    .bind(orderId)
    .all<{ variant_label: string }>()
  return results.map((row) => row.variant_label)
}

describe("catalog option edits", () => {
  it("adds an option group and a value under the product's version, bumping it each time", async () => {
    const owner = await seededEditor()

    const group = await owner.request(catalogUrl(PRODUCT_OPTION_GROUPS_PATH, REFRESCO_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION, name: "Tamaño", sortOrder: 0 },
    })
    const created = optionWriteResponseSchema.parse(await group.json())
    const value = await owner.request(catalogUrl(OPTION_GROUP_VALUES_PATH, created.id), {
      method: "POST",
      body: { version: created.productVersion, name: "Grande", sortOrder: 0 },
    })
    const { catalog } = await readCatalog(owner)
    const refresco = catalog.products.find((product) => product.id === REFRESCO_ID)

    expect(group.status).toBe(201)
    expect(value.status).toBe(201)
    expect(await storedVersion("product", REFRESCO_ID)).toBe(SEEDED_VERSION + 2)
    expect(refresco?.optionGroups.map((option) => option.name)).toEqual(["Tamaño"])
    expect(refresco?.optionGroups[0]?.values.map((option) => option.name)).toEqual(["Grande"])
  })

  it("renames and reorders a group and a value", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(OPTION_GROUP_PATH, SABOR_GROUP_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, name: "Estilo", sortOrder: 2 },
    })
    const renamed = await owner.request(catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION + 1, name: "Queso Oaxaca" },
    })
    const { catalog } = await readCatalog(owner)
    const banderilla = catalog.products.find((product) => product.id === BANDERILLA_ID)

    expect(await renamed.json()).toEqual({ id: QUESO_VALUE_ID, productVersion: SEEDED_VERSION + 2 })
    expect(banderilla?.optionGroups.map((option) => option.name)).toEqual(["Relleno", "Estilo"])
    expect(banderilla?.optionGroups[0]?.values.at(-1)?.name).toBe("Queso Oaxaca")
  })

  it("archives a value with its variants; past orders keep the variant's name", async () => {
    const { client, deviceId } = await startSyncSession()
    const sale = await orderEvent({ deviceId, folioSeq: 1 })
    await syncResults(client, [sale])

    const response = await client.request(catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })
    const { catalog } = await readCatalog(client)

    expect(response.status).toBe(200)
    expect(await isArchived("variant", COREANA_QUESO_ID)).toBe(true)
    expect(await storedVersion("variant", COREANA_QUESO_ID)).toBe(SEEDED_VERSION + 1)
    expect(variantsOf(catalog, BANDERILLA_ID)).toHaveLength(BANDERILLA_VARIANTS - 4)
    expect(await soldLabels(sale.id)).toEqual(["Coreana · Queso", "Refresco"])
  })

  it("archives a group with its values and every variant made of them", async () => {
    const owner = await seededEditor()

    await owner.request(catalogUrl(OPTION_GROUP_ARCHIVE_PATH, SABOR_GROUP_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })
    const { catalog } = await readCatalog(owner)
    const banderilla = catalog.products.find((product) => product.id === BANDERILLA_ID)

    expect(await isArchived("option_value", "banderilla-sabor-coreana")).toBe(true)
    expect(banderilla?.optionGroups.map((group) => group.id)).toEqual([RELLENO_GROUP_ID])
    expect(banderilla?.optionGroups[0]?.values).toHaveLength(RELLENOS)
    expect(variantsOf(catalog, BANDERILLA_ID)).toEqual([])
  })

  it("answers 409 to an option edit from a stale product version and changes nothing", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION, sortOrder: 0 },
    })

    const second = await owner.request(catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })

    expect(second.status).toBe(409)
    expect(await second.json()).toMatchObject({ staleIds: [BANDERILLA_ID] })
    expect(await isArchived("option_value", QUESO_VALUE_ID)).toBe(false)
  })

  it("answers 404 for an unknown or archived option", async () => {
    const owner = await seededEditor()
    await owner.request(catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID), {
      method: "POST",
      body: { version: SEEDED_VERSION },
    })

    const response = await owner.request(catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID), {
      method: "PATCH",
      body: { version: SEEDED_VERSION + 1, name: "Queso" },
    })

    expect(response.status).toBe(404)
  })
})
