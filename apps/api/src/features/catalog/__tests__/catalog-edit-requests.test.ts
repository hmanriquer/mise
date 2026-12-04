import {
  CATALOG_BULK_EDIT_MAX_VARIANTS,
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
import { ERROR_CODES } from "../../shared"
import { createOwnerClient } from "../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../shared/__tests__/support/seed-menu"
import {
  BANDERILLA_ID,
  BEBIDAS_ID,
  COREANA_QUESO_ID,
  catalogUrl,
  QUESO_VALUE_ID,
  SABOR_GROUP_ID,
  SEEDED_VERSION,
  seededEditor,
} from "./support/catalog-editor"

const version = SEEDED_VERSION
const edit = { variantId: COREANA_QUESO_ID, version, [CHANNEL.counter]: 4200 }

// Each edit endpoint with a body it must refuse.
const INVALID_EDITS = [
  ["POST", catalogUrl(CATEGORIES_PATH), { name: "   ", sortOrder: 0 }],
  ["PATCH", catalogUrl(CATEGORY_PATH, BEBIDAS_ID), { version }],
  ["POST", catalogUrl(CATEGORY_ARCHIVE_PATH, BEBIDAS_ID), { version: 0 }],
  ["POST", catalogUrl(PRODUCTS_PATH), { categoryId: BEBIDAS_ID, name: "Horchata", sortOrder: 0 }],
  ["PATCH", catalogUrl(PRODUCT_PATH, BANDERILLA_ID), { version, sortOrder: -1 }],
  ["POST", catalogUrl(PRODUCT_ARCHIVE_PATH, BANDERILLA_ID), {}],
  ["POST", catalogUrl(PRODUCT_OPTION_GROUPS_PATH, BANDERILLA_ID), { version, name: "Tamaño" }],
  ["PATCH", catalogUrl(OPTION_GROUP_PATH, SABOR_GROUP_ID), { version, name: "" }],
  ["POST", catalogUrl(OPTION_GROUP_ARCHIVE_PATH, SABOR_GROUP_ID), { version: "1" }],
  ["POST", catalogUrl(OPTION_GROUP_VALUES_PATH, SABOR_GROUP_ID), { version, sortOrder: 0 }],
  ["PATCH", catalogUrl(OPTION_VALUE_PATH, QUESO_VALUE_ID), { version, sortOrder: 1.5 }],
  ["POST", catalogUrl(OPTION_VALUE_ARCHIVE_PATH, QUESO_VALUE_ID), null],
  ["POST", catalogUrl(PRODUCT_VARIANTS_GENERATE_PATH, BANDERILLA_ID), { version }],
  ["PUT", catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID), { variants: [] }],
  ["PUT", catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID), { variants: [edit, edit] }],
  [
    "PUT",
    catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID),
    { variants: Array.from({ length: CATALOG_BULK_EDIT_MAX_VARIANTS + 1 }, () => edit) },
  ],
  [
    "PUT",
    catalogUrl(PRODUCT_VARIANTS_PATH, BANDERILLA_ID),
    { variants: [{ ...edit, counter: undefined }] },
  ],
  ["PUT", catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), { version }],
  ["PUT", catalogUrl(VARIANT_PRICES_PATH, COREANA_QUESO_ID), { version, [CHANNEL.didiFood]: 12.5 }],
  ["PUT", catalogUrl(VARIANT_COST_PATH, COREANA_QUESO_ID), { version }],
  ["PUT", catalogUrl(VARIANT_COST_PATH, COREANA_QUESO_ID), { version, costCents: -1 }],
] as const

describe("catalog edit requests", () => {
  it.each(INVALID_EDITS)("answers 400 to %s %s with an invalid body", async (method, url, body) => {
    const owner = await seededEditor()

    const response = await owner.request(url, { method, body })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: ERROR_CODES.invalidBody })
  })

  it.each(INVALID_EDITS)("answers 401 to %s %s without a session", async (method, url, body) => {
    await seedMenu()

    const response = await createOwnerClient().request(url, { method, body })

    expect(response.status).toBe(401)
  })
})
