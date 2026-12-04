import { env } from "cloudflare:workers"
import {
  API_PATH_PREFIX,
  API_VERSION_PREFIX,
  CATALOG_PATH,
  type CatalogResponse,
  type CatalogVariant,
  catalogResponseSchema,
  toCatalogEditPath,
} from "@workspace/contracts"
import { createOwnerClient, type OwnerClient } from "../../../shared/__tests__/support/owner-client"
import { seedMenu } from "../../../shared/__tests__/support/seed-menu"

export const BANDERILLA_ID = "banderilla"
export const SABOR_GROUP_ID = "banderilla-sabor"
export const RELLENO_GROUP_ID = "banderilla-relleno"
export const QUESO_VALUE_ID = "banderilla-relleno-queso"
export const COREANA_QUESO_ID = "banderilla-coreana-queso"
export const REFRESCO_ID = "refresco"
export const BEBIDAS_ID = "bebidas"
export const BANDERILLA_VARIANTS = 20
// Every seeded row starts at this version.
export const SEEDED_VERSION = 1

const NO_ID = ""

export function catalogUrl(path: string, id: string = NO_ID): string {
  return `${API_PATH_PREFIX}${API_VERSION_PREFIX}${toCatalogEditPath(path, id)}`
}

export const READ_CATALOG_URL = catalogUrl(CATALOG_PATH)

// A signed-in owner over the real Reina de Espadas menu.
export async function seededEditor(): Promise<OwnerClient> {
  await seedMenu()
  const owner = createOwnerClient()
  await owner.bootstrap()
  return owner
}

export async function readCatalog(owner: OwnerClient) {
  const response = await owner.request(READ_CATALOG_URL)
  const catalog: CatalogResponse = catalogResponseSchema.parse(await response.json())
  return { catalog, etag: response.headers.get("etag") }
}

export function variantsOf(catalog: CatalogResponse, productId: string): CatalogVariant[] {
  return catalog.products.find((product) => product.id === productId)?.variants ?? []
}

type VersionedTable = "category" | "product" | "variant"

export async function storedVersion(table: VersionedTable, id: string): Promise<number> {
  const row = await env.DB.prepare(`SELECT version FROM "${table}" WHERE id = ?`)
    .bind(id)
    .first<{ version: number }>()
  return row?.version ?? Number.NaN
}

export async function isArchived(table: string, id: string): Promise<boolean> {
  const row = await env.DB.prepare(`SELECT archived_at FROM "${table}" WHERE id = ?`)
    .bind(id)
    .first<{ archived_at: number | null }>()
  return row?.archived_at !== null && row?.archived_at !== undefined
}
