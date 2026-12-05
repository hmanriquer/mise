import { catalogResponseSchema } from "@workspace/contracts"
import { z } from "zod"

// The last catalog this device got, with the ETag to revalidate it.
export const catalogSnapshotSchema = z.object({
  etag: z.string().min(1),
  catalog: catalogResponseSchema,
})

export type CatalogSnapshot = z.infer<typeof catalogSnapshotSchema>

export interface CatalogSnapshotStore {
  read(): Promise<CatalogSnapshot | null>
  save(snapshot: CatalogSnapshot): Promise<void>
}

export const CATALOG_FETCH_OUTCOME = {
  updated: "updated",
  notModified: "not_modified",
} as const

export type CatalogFetchResult =
  | { outcome: typeof CATALOG_FETCH_OUTCOME.updated; snapshot: CatalogSnapshot }
  | { outcome: typeof CATALOG_FETCH_OUTCOME.notModified }

export interface CatalogGateway {
  // Sends If-None-Match when an ETag is known. Throws when there is no usable answer.
  fetch(etag: string | null): Promise<CatalogFetchResult>
}
